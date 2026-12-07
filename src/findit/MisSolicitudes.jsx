

import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router';
import { obtenerUsuarioActual } from '../services/pocketbase.js';

import {
    obtenerMisSolicitudes,
    responderSolicitud,
    confirmarEntregaSolicitud
} from '../services/solicitudes.js';

import { pb } from '../services/pocketbase.js';
import CoordinarEntrega from './CoordinarEntrega.jsx';

export default function MisSolicitudes() {
    const [solicitudes, setSolicitudes] = useState([]);

    const [pestana, setPestana] = useState('recibidas');
    const [filtroEstado, setFiltroEstado] = useState('proceso');

    const [cargando, setCargando] = useState(true);
    const [procesando, setProcesando] = useState('');
    const [error, setError] = useState('');
    const [fotos, setFotos] = useState({});

    const urlsFotosRef = useRef({});

    useEffect(() => {
        return () => {
            Object.values(urlsFotosRef.current).forEach(url => {
                URL.revokeObjectURL(url);
            });
        };
    }, []);

    const [cargandoFoto, setCargandoFoto] = useState('');
    const [errorFoto, setErrorFoto] = useState('');
    const usuario = obtenerUsuarioActual();

    useEffect(() => {
        let activo = true;

        async function cargar() {
            try {
                const datos = await obtenerMisSolicitudes();

                if (activo) {
                    setSolicitudes(datos);
                    setError('');
                }
            } catch (err) {
                if (activo) {
                    setError('No se pudieron cargar las solicitudes.');
                    console.error(err);
                }
            } finally {
                if (activo) setCargando(false);
            }
        }

        void cargar();

        return () => {
            activo = false;
        };
    }, []);


    async function cambiarEstado(solicitud, nuevoEstado) {
        if (procesando) return;

        if (
            nuevoEstado === 'rechazada' &&
            !window.confirm('¿Seguro que quieres rechazar esta solicitud?')
        ) {
            return;
        }

        setProcesando(solicitud.id);
        setError('');

        try {
            const actualizada = await responderSolicitud(
                solicitud.id,
                nuevoEstado
            );

            setSolicitudes(actuales =>
                actuales.map(item =>
                    item.id === actualizada.id
                        ? { ...item, estado: actualizada.estado }
                        : item
                )
            );
        } catch (err) {
            console.error('Error al responder:', err);
            setError(
                err.response?.message ||
                err.message ||
                'No se pudo responder la solicitud.'
            );
        } finally {
            setProcesando('');
        }
    }


    async function confirmarMiEntrega(solicitud) {
        if (procesando) return;

        const confirmar = window.confirm(
            '¿Confirmas que el objeto ya fue entregado físicamente?'
        );

        if (!confirmar) return;

        setProcesando(solicitud.id);
        setError('');

        try {
            const actualizada = await confirmarEntregaSolicitud(
                solicitud.id
            );

            setSolicitudes(actuales =>
                actuales.map(item =>
                    item.id === actualizada.id
                        ? { ...item, ...actualizada }
                        : item
                )
            );
        } catch (err) {
            console.error('Error al confirmar entrega:', err);

            setError(
                err.response?.message ||
                err.message ||
                'No se pudo confirmar la entrega.'
            );
        } finally {
            setProcesando('');
        }
    }


    if (!usuario) {
        return (
            <section className="solicitudes-page">
                <h2>Mis solicitudes</h2>
                <p>Inicia sesión con PocketBase para consultar tus solicitudes.</p>
                <Link to="/login">Iniciar sesión</Link>
            </section>
        );
    }

    const recibidas = solicitudes.filter(
        s => s.destinatario === usuario.id
    );

    const enviadas = solicitudes.filter(
        s => s.solicitante === usuario.id
    );


    const porDireccion = pestana === 'recibidas'
        ? recibidas
        : enviadas;

    const enProceso = porDireccion.filter(
        solicitud =>
            solicitud.estado === 'pendiente' ||
            solicitud.estado === 'aceptada'
    );

    const historial = porDireccion.filter(
        solicitud => solicitud.estado === 'entregada'
    );

    const rechazadas = porDireccion.filter(
        solicitud => solicitud.estado === 'rechazada'
    );

    const visibles = filtroEstado === 'proceso'
        ? enProceso
        : filtroEstado === 'historial'
            ? historial
            : rechazadas;




    async function verEvidencia(solicitud) {
        if (!solicitud.evidencia) return;

        setCargandoFoto(solicitud.id);
        setErrorFoto('');

        try {
            // Obtener autorización temporal de PocketBase.
            const token = await pb.files.getToken();

            const url = pb.files.getURL(
                solicitud,
                solicitud.evidencia,
                { token }
            );

            // ngrok requiere una cabecera especial.
            const headers = url.includes('ngrok-free')
                ? { 'ngrok-skip-browser-warning': '1' }
                : {};

            // Descargar la imagen protegida.
            const respuesta = await fetch(url, {
                headers,
                cache: 'no-store'
            });

            if (!respuesta.ok) {
                throw new Error(
                    `No se pudo descargar la fotografía (HTTP ${respuesta.status})`
                );
            }

            const tipo = respuesta.headers.get('content-type') || '';

            if (!tipo.startsWith('image/')) {
                throw new Error(
                    'El servidor no devolvió una imagen válida.'
                );
            }

            // Convertirla en una URL local del navegador.
            const blob = await respuesta.blob();
            const fotoLocal = URL.createObjectURL(blob);

            // Liberar la fotografía anterior, si existía.
            const anterior = urlsFotosRef.current[solicitud.id];

            urlsFotosRef.current[solicitud.id] = fotoLocal;

            setFotos(actuales => ({
                ...actuales,
                [solicitud.id]: fotoLocal
            }));

            if (anterior) {
                URL.revokeObjectURL(anterior);
            }

        } catch (err) {
            console.error('Error al cargar evidencia:', err);

            setErrorFoto(
                err.message || 'No se pudo cargar la fotografía.'
            );
        } finally {
            setCargandoFoto('');
        }
    }



    return (
        <section className="solicitudes-page">
            <h2>Mis solicitudes</h2>
            <p className="solicitudes-subtitulo">
                Consulta el seguimiento de tus objetos perdidos y encontrados.
            </p>

            <div className="solicitudes-tabs">
                <button
                    type="button"
                    className={pestana === 'recibidas' ? 'activo' : ''}
                    onClick={() => setPestana('recibidas')}
                >
                    Recibidas ({recibidas.length})
                </button>

                <button
                    type="button"
                    className={pestana === 'enviadas' ? 'activo' : ''}
                    onClick={() => setPestana('enviadas')}
                >
                    Enviadas ({enviadas.length})
                </button>
            </div>


            <div className="solicitudes-tabs solicitudes-tabs-estado">
                <button
                    type="button"
                    className={filtroEstado === 'proceso' ? 'activo' : ''}
                    onClick={() => setFiltroEstado('proceso')}
                >
                    En proceso ({enProceso.length})
                </button>

                <button
                    type="button"
                    className={filtroEstado === 'historial' ? 'activo' : ''}
                    onClick={() => setFiltroEstado('historial')}
                >
                    Historial ({historial.length})
                </button>

                <button
                    type="button"
                    className={filtroEstado === 'rechazadas' ? 'activo' : ''}
                    onClick={() => setFiltroEstado('rechazadas')}
                >
                    Rechazadas ({rechazadas.length})
                </button>
            </div>


            {cargando && <p>Cargando solicitudes...</p>}

            {error && <p role="alert" className="solicitud-error">{error}</p>}

            {!cargando && !error && visibles.length === 0 && (
                <div className="solicitudes-vacio">
                    No tienes solicitudes {pestana}.
                </div>
            )}

            {!cargando && !error && visibles.map(solicitud => (
                <article className="solicitud-card" key={solicitud.id}>
                    <div className="solicitud-card-top">
                        <strong>Solicitud de recuperación</strong>
                        <span className={`estado-solicitud estado-${solicitud.estado}`}>
                            {solicitud.estado}
                        </span>
                    </div>

                    <p>{solicitud.mensaje}</p>


                    {solicitud.evidencia && (
                        <div className="solicitud-evidencia-privada">
                            {fotos[solicitud.id] && (
                                <img
                                    src={fotos[solicitud.id]}
                                    alt="Fotografía de evidencia"
                                    className="solicitud-foto-protegida"
                                />
                            )}

                            <button
                                type="button"
                                className="solicitud-ver-evidencia"
                                onClick={() => verEvidencia(solicitud)}
                                disabled={cargandoFoto === solicitud.id}
                            >
                                {cargandoFoto === solicitud.id
                                    ? 'Cargando fotografía...'
                                    : fotos[solicitud.id]
                                        ? 'Actualizar fotografía'
                                        : 'Ver fotografía de evidencia'}
                            </button>
                        </div>
                    )}


                    <small>
                        {new Date(solicitud.created).toLocaleString('es-MX')}
                    </small>
                    {errorFoto && (
                        <p className="solicitud-error" role="alert">
                            {errorFoto}
                        </p>
                    )}
                    <Link
                        to={`/objeto/${solicitud.publicacion}`}
                        className="solicitud-ver-objeto"
                    >
                        Ver publicación
                    </Link>


                    <CoordinarEntrega
                        solicitud={solicitud}
                        usuarioId={usuario?.id}
                        onActualizada={(actualizada) => {
                            setSolicitudes(actuales =>
                                actuales.map(item =>
                                    item.id === actualizada.id
                                        ? { ...item, ...actualizada }
                                        : item
                                )
                            );
                        }}
                    />


                    {solicitud.estado === 'aceptada' && (
                        <div className="confirmacion-entrega">
                            <h3>Confirmación de entrega</h3>

                            <p>
                                Solicitante: {
                                    solicitud.entrega_confirmada_solicitante
                                        ? 'Confirmada'
                                        : 'Pendiente'
                                }
                            </p>

                            <p>
                                Persona que publicó: {
                                    solicitud.entrega_confirmada_destinatario
                                        ? 'Confirmada'
                                        : 'Pendiente'
                                }
                            </p>


                            {solicitud.acuerdo_entrega_solicitante &&
                                solicitud.acuerdo_entrega_destinatario &&
                                (
                                    (
                                        solicitud.solicitante === usuario.id &&
                                        !solicitud.entrega_confirmada_solicitante
                                    ) ||
                                    (
                                        solicitud.destinatario === usuario.id &&
                                        !solicitud.entrega_confirmada_destinatario
                                    )
                                ) && (

                                    <button
                                        type="button"
                                        className="solicitud-aceptar"
                                        disabled={Boolean(procesando)}
                                        onClick={() => confirmarMiEntrega(solicitud)}
                                    >
                                        {procesando === solicitud.id
                                            ? 'Confirmando...'
                                            : 'Confirmar entrega del objeto'}
                                    </button>
                                )}
                        </div>
                    )}


                    {solicitud.estado === 'entregada' && (
                        <>
                            <div className="confirmacion-finalizada" role="status">
                                Entrega confirmada por ambas personas.
                                Objeto recuperado correctamente.
                            </div>

                            {solicitud.lugar_entrega && (
                                <div className="coordinar-detalles">
                                    <h3>Detalles de la entrega</h3>

                                    <p>
                                        <strong>Lugar:</strong>{' '}
                                        {solicitud.lugar_entrega}
                                    </p>

                                    {solicitud.fecha_hora_entrega && (
                                        <p>
                                            <strong>Fecha y hora:</strong>{' '}
                                            {new Date(solicitud.fecha_hora_entrega)
                                                .toLocaleString('es-MX', {
                                                    dateStyle: 'long',
                                                    timeStyle: 'short'
                                                })}
                                        </p>
                                    )}

                                    {solicitud.indicaciones_entrega && (
                                        <p>
                                            <strong>Indicaciones:</strong>{' '}
                                            {solicitud.indicaciones_entrega}
                                        </p>
                                    )}
                                </div>
                            )}
                        </>
                    )}


                    {pestana === 'recibidas' && solicitud.estado === 'pendiente' && (
                        <div className="solicitud-acciones">
                            <button
                                type="button"
                                className="solicitud-aceptar"
                                disabled={Boolean(procesando)}
                                onClick={() => cambiarEstado(solicitud, 'aceptada')}
                            >
                                {procesando === solicitud.id
                                    ? 'Procesando...'
                                    : 'Aceptar solicitud'}
                            </button>

                            <button
                                type="button"
                                className="solicitud-rechazar"
                                disabled={Boolean(procesando)}
                                onClick={() => cambiarEstado(solicitud, 'rechazada')}
                            >
                                Rechazar
                            </button>
                        </div>
                    )}

                </article>
            ))}
        </section>
    );
}
