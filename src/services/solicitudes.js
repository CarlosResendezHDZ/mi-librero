
import {
    pb,
    obtenerUsuarioActual
} from './pocketbase.js';

// Enviar una solicitud para reclamar o reportar un objeto.
export async function enviarSolicitud({
    publicacionId,
    mensaje,
    evidencia
}) {
    const usuario = obtenerUsuarioActual();

    if (!usuario) {
        throw new Error(
            'Debes iniciar sesión con PocketBase para enviar solicitudes.'
        );
    }

    const texto = mensaje?.trim() || '';

    if (texto.length < 10) {
        throw new Error(
            'Escribe un mensaje de al menos 10 caracteres.'
        );
    }

    // Verificar que la sesión siga siendo válida.
    try {
        await pb.collection('usuarios').authRefresh();
    } catch {
        throw new Error(
            'Tu sesión de PocketBase expiró. Inicia sesión nuevamente.'
        );
    }

    // Consultar el objeto directamente desde PocketBase.
    const publicacion = await pb
        .collection('publicaciones')
        .getOne(publicacionId);

    if (!publicacion.usuario) {
        throw new Error(
            'Esta publicación no tiene un propietario vinculado.'
        );
    }

    if (publicacion.usuario === usuario.id) {
        throw new Error(
            'No puedes enviar una solicitud a tu propia publicación.'
        );
    }

    // Crear la solicitud.

    const datos = {
        publicacion: publicacion.id,
        solicitante: usuario.id,
        destinatario: publicacion.usuario,
        mensaje: texto,
        estado: 'pendiente'
    };

    // Adjuntar la fotografía de evidencia si existe.
    if (evidencia) {
        const respuesta = await fetch(evidencia);
        const blob = await respuesta.blob();

        const extensiones = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp'
        };

        const extension = extensiones[blob.type];

        if (!extension) {
            throw new Error('Formato de fotografía no compatible.');
        }

        if (blob.size > 3 * 1024 * 1024) {
            throw new Error('La fotografía supera los 3 MB.');
        }

        datos.evidencia = new File(
            [blob],
            `evidencia-${Date.now()}.${extension}`,
            { type: blob.type }
        );
    }

    return await pb.collection('solicitudes').create(datos);

}

// Solicitudes enviadas o recibidas por el usuario actual.
export async function obtenerMisSolicitudes() {
    const usuario = obtenerUsuarioActual();

    if (!usuario) return [];

    await pb.collection('usuarios').authRefresh();

    return await pb.collection('solicitudes').getFullList({
        filter: pb.filter(
            'solicitante = {:id} || destinatario = {:id}',
            { id: usuario.id }
        ),
        sort: '-created'
    });
}


export async function responderSolicitud(solicitudId, nuevoEstado) {
    if (!['aceptada', 'rechazada'].includes(nuevoEstado)) {
        throw new Error('Estado no permitido.');
    }

    const usuario = obtenerUsuarioActual();

    if (!usuario) {
        throw new Error('Debes iniciar sesión.');
    }

    // Comprobar que la sesión sigue activa.
    await pb.collection('usuarios').authRefresh();

    // Consultar la solicitud original.
    const solicitud = await pb
        .collection('solicitudes')
        .getOne(solicitudId);

    // Solo el destinatario puede responder.
    if (solicitud.destinatario !== usuario.id) {
        throw new Error('No puedes responder esta solicitud.');
    }

    if (solicitud.estado !== 'pendiente') {
        throw new Error('Esta solicitud ya fue respondida.');
    }

    // Actualizar únicamente el estado.
    return await pb
        .collection('solicitudes')
        .update(solicitudId, {
            estado: nuevoEstado
        });
}


export async function confirmarEntregaSolicitud(solicitudId) {
    const usuario = obtenerUsuarioActual();

    if (!usuario) {
        throw new Error('Debes iniciar sesión.');
    }

    await pb.collection('usuarios').authRefresh();

    const solicitud = await pb
        .collection('solicitudes')
        .getOne(solicitudId);

    if (solicitud.estado !== 'aceptada') {
        throw new Error('La solicitud debe estar aceptada.');
    }

    let campo;

    if (solicitud.solicitante === usuario.id) {
        campo = 'entrega_confirmada_solicitante';
    } else if (solicitud.destinatario === usuario.id) {
        campo = 'entrega_confirmada_destinatario';
    } else {
        throw new Error('No puedes confirmar esta entrega.');
    }

    if (solicitud[campo]) {
        throw new Error('Ya confirmaste tu parte de la entrega.');
    }

    return await pb
        .collection('solicitudes')
        .update(solicitudId, {
            [campo]: true
        });
}

export async function proponerEntrega(solicitudId, datos) {
    const usuario = obtenerUsuarioActual();

    if (!usuario) {
        throw new Error('Debes iniciar sesión.');
    }

    await pb.collection('usuarios').authRefresh();

    const lugar = datos.lugar.trim();
    const indicaciones = datos.indicaciones.trim();
    const fecha = new Date(datos.fechaLocal);

    if (lugar.length < 5 || lugar.length > 150) {
        throw new Error('Escribe un lugar válido.');
    }

    if (Number.isNaN(fecha.getTime()) || fecha <= new Date()) {
        throw new Error('Selecciona una fecha y hora futuras.');
    }

    if (indicaciones.length > 500) {
        throw new Error('Las indicaciones son demasiado largas.');
    }


    await pb.collection('solicitudes').update(solicitudId, {
        lugar_entrega: lugar,
        fecha_hora_entrega: fecha.toISOString(),
        indicaciones_entrega: indicaciones
    });

    // Leer nuevamente los datos realmente guardados.
    return await pb.collection('solicitudes').getOne(solicitudId);

}

export async function aceptarPropuestaEntrega(solicitudId) {
    const usuario = obtenerUsuarioActual();

    if (!usuario) {
        throw new Error('Debes iniciar sesión.');
    }

    await pb.collection('usuarios').authRefresh();

    const solicitud = await pb
        .collection('solicitudes')
        .getOne(solicitudId);

    if (solicitud.estado !== 'aceptada') {
        throw new Error('La solicitud no está en coordinación.');
    }

    let campo;

    if (solicitud.solicitante === usuario.id) {
        campo = 'acuerdo_entrega_solicitante';
    } else if (solicitud.destinatario === usuario.id) {
        campo = 'acuerdo_entrega_destinatario';
    } else {
        throw new Error('No participas en esta solicitud.');
    }

    if (solicitud.propuesta_por === usuario.id) {
        throw new Error('No puedes aceptar tu propia propuesta.');
    }

    return await pb.collection('solicitudes').update(solicitudId, {
        [campo]: true
    });
}
