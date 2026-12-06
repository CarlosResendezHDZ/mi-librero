
import { API } from '../config/api';
import { getJSON, ErrorHttp } from '../services/http';

import { dbLocal } from '../db/local.js';


/**
 * Convierte un registro de PocketBase
 * al modelo utilizado por FindIt.
 */
export function aPublicacion(registro) {
  const imagen = registro.imagen && registro.collectionId
    ? `${API.base}/api/files/${encodeURIComponent(registro.collectionId)}/${encodeURIComponent(registro.id)}/${encodeURIComponent(registro.imagen)}`
    : '';

  return {
    id: registro.id,
    nombre: registro.nombre || 'Sin nombre',
    tipo: registro.tipo || '',
    categoria: registro.categoria || '',
    descripcion: registro.descripcion || '',
    fecha: registro.fecha?.slice(0, 10) || '',
    lugar: registro.lugar || '',
    autor: registro.autor || '',
    usuario: registro.usuario || '',
    finalizada: registro.finalizada === true,
    imagen,

  };
}

/**
 * Consulta la lista de publicaciones.
 */

export async function listarPublicaciones({ signal } = {}) {

  const parametros = new URLSearchParams({
    page: '1',
    perPage: '30',
    sort: '-created',
    filter: 'finalizada = false'
  });

  const url = `${API.base}${API.lista}?${parametros.toString()}`;

  let respuesta;

  try {
    // 1. Obtener las publicaciones desde PocketBase.
    respuesta = await getJSON(url, { signal });
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') {
      throw error;
    }

    // 2. Si falla la API, buscar los datos en IndexedDB.
    const db = await dbLocal;
    const guardadas = await db.getAll('publicaciones');

    if (guardadas.length > 0) {
      console.info('FindIt: publicaciones recuperadas de IndexedDB');

      return guardadas.filter(
        (publicacion) => publicacion.finalizada !== true
      );

    }

    throw error;
  }

  
  const publicaciones = (respuesta.items || [])
    .map(aPublicacion)
    .filter((publicacion) => !publicacion.finalizada);


  // 3. Guardar una copia actualizada en IndexedDB.
  try {
    const db = await dbLocal;
    const tx = db.transaction('publicaciones', 'readwrite');

    tx.store.clear();

    for (const publicacion of publicaciones) {
      tx.store.put(publicacion);
    }

    await tx.done;

    console.info(
      `FindIt: ${publicaciones.length} publicaciones guardadas en IndexedDB`
    );
  } catch (error) {
    console.warn('No se pudo actualizar IndexedDB:', error);
  }

  return publicaciones;
}


/**
 * Consulta una publicación por su ID.
 */

export async function obtenerPublicacion(id, { signal } = {}) {
  if (!id) return null;

  try {
    const url = `${API.base}${API.detalle(id)}`;
    const registro = await getJSON(url, { signal });
    const publicacion = aPublicacion(registro);

    // Guardar también la publicación consultada individualmente.
    try {
      const db = await dbLocal;
      await db.put('publicaciones', publicacion);
    } catch (error) {
      console.warn('No se pudo guardar el detalle en IndexedDB:', error);
    }

    return publicacion;
  } catch (error) {
    if (signal?.aborted || error?.name === 'AbortError') {
      throw error;
    }

    if (error instanceof ErrorHttp && error.status === 404) {
      return null;
    }

    // Sin conexión: recuperar el objeto guardado.
    const db = await dbLocal;
    const guardada = await db.get('publicaciones', id);

    if (guardada) {
      console.info('FindIt: detalle recuperado de IndexedDB');
      return guardada;
    }

    throw error;
  }
}
