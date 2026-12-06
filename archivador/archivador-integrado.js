
require("dotenv").config();

const crypto = require("node:crypto");
const { db } = require("./firebaseAdmin");
const { FieldValue } = require("firebase-admin/firestore");
const cloudinary = require("cloudinary").v2;

// ===================================
// CONFIGURACION
// ===================================

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

const simularFecha = process.argv.includes("--simular-fecha");
const guardar = process.argv.includes("--guardar") && !simularFecha;

const ahora = simularFecha
  ? Date.parse("2026-12-07T12:00:00.000Z")
  : Date.now();

const LIMITE_ARCHIVO = 10 * 1024 * 1024;

// ===================================
// FUNCIONES AUXILIARES
// ===================================

function obtenerFecha(valor) {
  const texto = String(valor || "").trim();

  // Fechas UTC de PocketBase
  const normalizada = texto.replace(" ", "T");

  if (!/(Z|[+-]\d{2}:\d{2})$/i.test(normalizada)) {
    return NaN;
  }

  return Date.parse(normalizada);
}

function obtenerCodigo(error) {
  return (
    error?.http_code ||
    error?.error?.http_code ||
    error?.statusCode ||
    error?.status ||
    null
  );
}

function obtenerMensaje(error) {
  return (
    error?.error?.message ||
    error?.message ||
    "Error desconocido"
  );
}

function calcularSHA256(buffer) {
  return crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex");
}

async function descargarBuffer(url, nombre) {
  const respuesta = await fetch(url, {
    signal: AbortSignal.timeout(30000)
  });

  if (!respuesta.ok) {
    throw new Error(
      `${nombre}: descarga fallida HTTP ${respuesta.status}`
    );
  }

  const longitud = Number(
    respuesta.headers.get("content-length")
  );

  if (longitud > LIMITE_ARCHIVO) {
    throw new Error(`${nombre}: archivo demasiado grande`);
  }

  const datos = Buffer.from(
    await respuesta.arrayBuffer()
  );

  if (
    datos.length === 0 ||
    datos.length > LIMITE_ARCHIVO
  ) {
    throw new Error(`${nombre}: tamano no permitido`);
  }

  return datos;
}

// ===================================
// VERIFICAR COPIA DE CLOUDINARY
// ===================================


async function verificarContenidoCloudinary(
  publicId,
  archivo,
  bufferOriginal,
  tipo
) {
  if (archivo.type !== "authenticated") {
    throw new Error(`${tipo}: respaldo no protegido`);
  }

  if (!archivo.format) {
    throw new Error(`${tipo}: formato desconocido`);
  }

  if (archivo.bytes !== bufferOriginal.length) {
    throw new Error(`${tipo}: tamaño diferente`);
  }

  console.log(`${tipo}: GENERANDO URL FIRMADA`);

  const urlFirmada = cloudinary.url(publicId, {
    secure: true,
    resource_type: "image",
    type: "authenticated",
    sign_url: true,
    version: archivo.version,
    format: archivo.format
  });

  const respuesta = await fetch(urlFirmada, {
    signal: AbortSignal.timeout(30000)
  });

  if (!respuesta.ok) {
    const detalle =
      respuesta.headers.get("x-cld-error") ||
      "Cloudinary no proporciono detalle";

    throw new Error(
      `${tipo}: HTTP ${respuesta.status} - ${detalle}`
    );
  }

  const copia = Buffer.from(
    await respuesta.arrayBuffer()
  );

  if (
    copia.length === 0 ||
    copia.length > LIMITE_ARCHIVO
  ) {
    throw new Error(`${tipo}: tamaño de copia invalido`);
  }

  const originalSHA256 = calcularSHA256(bufferOriginal);
  const copiaSHA256 = calcularSHA256(copia);

  if (originalSHA256 !== copiaSHA256) {
    throw new Error(
      `${tipo}: el contenido del respaldo es diferente`
    );
  }

  console.log(`${tipo}: CONTENIDO VERIFICADO`);
  console.log(`${tipo}: PROTECCION CONFIRMADA`);

  return publicId;
}


// ===================================
// RESPALDAR IMAGEN
// ===================================

async function respaldarImagen(
  pb,
  registro,
  nombre,
  tipo,
  solicitudId,
  token
) {
  if (!nombre) {
    throw new Error(`Falta imagen: ${tipo}`);
  }

  console.log(`PROCESANDO IMAGEN: ${tipo}`);

  // Descargar original desde PocketBase
  const url = pb.files.getURL(
    registro,
    nombre,
    { token }
  );

  const buffer = await descargarBuffer(
    url,
    `PocketBase ${tipo}`
  );

  console.log(`${tipo}: ORIGINAL DESCARGADO`);

  const publicId =
    `findit/respaldos/${solicitudId}_${tipo}`;

  let existente = null;

  // Buscar respaldo en Cloudinary
  try {
    existente = await cloudinary.api.resource(
      publicId,
      {
        resource_type: "image",
        type: "authenticated"
      }
    );

  } catch (error) {
    const codigo = obtenerCodigo(error);

    if (Number(codigo) !== 404) {
      throw new Error(
        `${tipo}: error consultando Cloudinary ` +
        `(${codigo || "sin codigo"}): ` +
        obtenerMensaje(error)
      );
    }
  }

  // CASO 1: EL RESPALDO YA EXISTE
  if (existente) {
    console.log(`${tipo}: RESPALDO EXISTENTE`);

    return await verificarContenidoCloudinary(
      publicId,
      existente,
      buffer,
      tipo
    );
  }

  // CASO 2: CREAR RESPALDO NUEVO
  console.log(`${tipo}: SUBIENDO NUEVO RESPALDO`);

  const resultado = await new Promise(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "findit/respaldos",
          public_id: `${solicitudId}_${tipo}`,
          resource_type: "image",
          type: "authenticated",
          overwrite: false,
          unique_filename: false
        },
        (error, archivo) => {
          if (error) {
            reject(error);
          } else if (!archivo) {
            reject(
              new Error("Cloudinary no devolvio archivo")
            );
          } else {
            resolve(archivo);
          }
        }
      );

      stream.on("error", reject);
      stream.end(buffer);
    }
  );

  if (resultado.public_id !== publicId) {
    throw new Error(
      `${tipo}: identificador de respaldo inesperado`
    );
  }

  // Verificar el archivo recien subido
  await verificarContenidoCloudinary(
    publicId,
    resultado,
    buffer,
    tipo
  );

  console.log(`${tipo}: RESPALDO CREADO Y VALIDADO`);

  return publicId;
}

// ===================================
// PROCESO PRINCIPAL
// ===================================

async function main() {
  const { default: PocketBase } =
    await import("pocketbase");

  const pb = new PocketBase(
    process.env.POCKETBASE_URL
  );

  // Autenticacion de servidor
  await pb.collection("_superusers").authWithPassword(
    process.env.POCKETBASE_SUPERUSER_EMAIL,
    process.env.POCKETBASE_SUPERUSER_PASSWORD
  );

  console.log("POCKETBASE: CONECTADO");
  console.log(
    guardar ? "MODO: GUARDAR" : "MODO: SIMULACION"
  );

  const solicitudes = await pb
    .collection("solicitudes")
    .getFullList({
      filter: 'estado = "entregada" && finalizada = true'
    });

  let aptas = 0;
  let archivadas = 0;
  let errores = 0;

  for (const s of solicitudes) {
    console.log("----------------------------");
    console.log("REVISANDO SOLICITUD:", s.id);

    try {
      // Validar confirmaciones
      const confirmacionesCompletas =
        s.entrega_confirmada_solicitante === true &&
        s.entrega_confirmada_destinatario === true &&
        s.acuerdo_entrega_solicitante === true &&
        s.acuerdo_entrega_destinatario === true;

      if (!confirmacionesCompletas) {
        console.log("OMITIDA: faltan confirmaciones");
        continue;
      }

      // Validar fecha
      const fecha = obtenerFecha(
        s.fecha_hora_entrega
      );

      if (!Number.isFinite(fecha)) {
        console.log("OMITIDA: fecha invalida");
        continue;
      }

      if (fecha > ahora) {
        console.log("OMITIDA: entrega futura");
        continue;
      }

      // Consultar publicacion
      const p = await pb
        .collection("publicaciones")
        .getOne(s.publicacion);

      if (p.finalizada !== true) {
        console.log("OMITIDA: publicacion activa");
        continue;
      }

      // Referencia unica de Firestore
      const ref = db
        .collection("entregas_archivadas")
        .doc(s.id);

      // Evitar duplicados
      if ((await ref.get()).exists) {
        console.log("OMITIDA: ya archivada");
        continue;
      }

      aptas++;

      // Modo simulacion
      if (!guardar) {
        console.log("APTA PARA ARCHIVAR:", s.id);
        continue;
      }

      console.log("INICIANDO ARCHIVADO:", s.id);

      // Token de archivos protegidos
      const token = await pb.files.getToken();

      // Respaldar imagen de publicacion
      const imagenId = await respaldarImagen(
        pb,
        p,
        p.imagen,
        "publicacion",
        s.id,
        token
      );

      // Respaldar evidencia de entrega
      const evidenciaId = await respaldarImagen(
        pb,
        s,
        s.evidencia,
        "evidencia",
        s.id,
        token
      );

      console.log("IMAGENES: RESPALDOS VERIFICADOS");

      // Crear documento de historial
      const historial = {
        solicitudId: s.id,
        publicacionId: p.id,

        publicacion: {
          nombre: p.nombre || "",
          tipo: p.tipo || "",
          categoria: p.categoria || "",
          descripcion: p.descripcion || "",
          fecha: p.fecha || null,
          lugar: p.lugar || "",
          autor: p.autor || "",
          usuarioId: p.usuario || "",
          finalizada: true
        },

        entrega: {
          estado: s.estado,
          solicitanteId: s.solicitante,
          destinatarioId: s.destinatario,
          mensaje: s.mensaje || "",
          lugar: s.lugar_entrega || "",
          fechaHora: s.fecha_hora_entrega,
          indicaciones: s.indicaciones_entrega || "",
          propuestaPor: s.propuesta_por || "",
          acuerdoSolicitante:
            s.acuerdo_entrega_solicitante,
          acuerdoDestinatario:
            s.acuerdo_entrega_destinatario,
          confirmacionSolicitante:
            s.entrega_confirmada_solicitante,
          confirmacionDestinatario:
            s.entrega_confirmada_destinatario,
          finalizada: s.finalizada,
          creadaEn: s.created || null,
          actualizadaEn: s.updated || null
        },

        archivos: {
          imagenPublicacion: imagenId,
          evidenciaEntrega: evidenciaId,
          tipoAcceso: "authenticated"
        },

        archivadoEn: FieldValue.serverTimestamp()
      };

      // Guardar historial en Firestore
      console.log("FIRESTORE: GUARDANDO HISTORIAL");

      await ref.create(historial);

      // Verificar escritura
      const documento = await ref.get();

      if (!documento.exists) {
        throw new Error(
          "Firestore no confirmo el archivado"
        );
      }

      if (
        documento.data()?.solicitudId !== s.id
      ) {
        throw new Error(
          "El historial guardado no coincide"
        );
      }

      archivadas++;

      console.log(
        "ARCHIVADA CORRECTAMENTE:",
        s.id
      );

    } catch (error) {
      errores++;

      console.error(
        "ERROR EN SOLICITUD:",
        s.id
      );

      console.error(
        "CODIGO:",
        obtenerCodigo(error) || "No disponible"
      );

      console.error(
        "DETALLE:",
        obtenerMensaje(error)
      );
    }
  }

  // Resultado final
  console.log("============================");
  console.log("RESULTADO FINAL");
  console.log("SOLICITUDES APTAS:", aptas);
  console.log("ARCHIVADAS:", archivadas);
  console.log("ERRORES:", errores);
  console.log("PocketBase no fue modificado");
  console.log("============================");

  if (errores > 0) {
    process.exitCode = 1;
  }
}

// ===================================
// EJECUCION
// ===================================

main().catch((error) => {
  console.error(
    "ERROR GENERAL:",
    obtenerMensaje(error)
  );

  process.exitCode = 1;
});
