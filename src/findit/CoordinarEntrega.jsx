
import { useState } from 'react';
import {
    proponerEntrega,
    aceptarPropuestaEntrega
} from '../services/solicitudes.js';

export default function CoordinarEntrega({
    solicitud,
    usuarioId,
    onActualizada
}) {
    const [editando, setEditando] = useState(false);
    const [lugar, setLugar] = useState(solicitud.lugar_entrega || '');

    const claveFecha = `findit:fecha-entrega:${usuarioId}:${solicitud.id}`;

    const [fechaLocal, setFechaLocal] = useState(() => {
        return sessionStorage.getItem(claveFecha) || '';
    });
    const [indicaciones, setIndicaciones] = useState(
        solicitud.indicaciones_entrega || ''
    );
    const [procesando, setProcesando] = useState(false);
    const [error, setError] = useState('');

    if (solicitud.estado !== 'aceptada') return null;

    const esSolicitante = solicitud.solicitante === usuarioId;
    const esDestinatario = solicitud.destinatario === usuarioId;

    if (!esSolicitante && !esDestinatario) return null;

    const hayPropuesta = Boolean(
        solicitud.propuesta_por &&
        solicitud.lugar_entrega &&
        solicitud.fecha_hora_entrega
    );

    const acuerdoPropio = esSolicitante
        ? solicitud.acuerdo_entrega_solicitante
        : solicitud.acuerdo_entrega_destinatario;

    const ambosAceptaron =
        solicitud.acuerdo_entrega_solicitante &&
        solicitud.acuerdo_entrega_destinatario;

    const propuestaPropia = solicitud.propuesta_por === usuarioId;

    const puedeCambiar =
        !solicitud.entrega_confirmada_solicitante &&
        !solicitud.entrega_confirmada_destinatario;

    async function guardarPropuesta(evento) {
        evento.preventDefault();
        setError('');
        setProcesando(true);

        try {
            const actualizada = await proponerEntrega(solicitud.id, {
                lugar,
                fechaLocal,
                indicaciones
            });

            if (
                !actualizada.lugar_entrega ||
                !actualizada.fecha_hora_entrega ||
                !actualizada.propuesta_por
            ) {
                throw new Error(
                    'La propuesta no está completa en PocketBase. Revisa los campos del encuentro.'
                );
            }

            onActualizada(actualizada);
            setEditando(false);

            sessionStorage.removeItem(claveFecha);
            setFechaLocal('');



        } catch (err) {
            setError(
                err.response?.message ||
                err.message ||
                'No se pudo guardar la propuesta.'
            );
        } finally {
            setProcesando(false);
        }
    }

    async function aceptarPropuesta() {
        setError('');
        setProcesando(true);

        try {
            const actualizada = await aceptarPropuestaEntrega(
                solicitud.id
            );

            onActualizada(actualizada);
        } catch (err) {
            setError(
                err.response?.message ||
                err.message ||
                'No se pudo aceptar la propuesta.'
            );
        } finally {
            setProcesando(false);
        }
    }

    return (
        <section className="coordinar-entrega">
            <h3>Coordinar entrega</h3>

            {hayPropuesta && (
                <div className="coordinar-detalles">
                    <p>
                        <strong>Lugar:</strong> {solicitud.lugar_entrega}
                    </p>

                    <p>
                        <strong>Fecha y hora:</strong>{' '}
                        {new Date(solicitud.fecha_hora_entrega)
                            .toLocaleString('es-MX', {
                                dateStyle: 'long',
                                timeStyle: 'short'
                            })}
                    </p>

                    {solicitud.indicaciones_entrega && (
                        <p>
                            <strong>Indicaciones:</strong>{' '}
                            {solicitud.indicaciones_entrega}
                        </p>
                    )}

                    <p>
                        <strong>Propuesta:</strong>{' '}
                        {ambosAceptaron
                            ? 'Acordada por ambas personas'
                            : propuestaPropia
                                ? 'Esperando respuesta'
                                : 'Pendiente de tu respuesta'}
                    </p>
                </div>
            )}


            {hayPropuesta &&
                !propuestaPropia &&
                !ambosAceptaron &&
                puedeCambiar && (

                    <button
                        type="button"
                        className="coordinar-aceptar"
                        disabled={procesando}
                        onClick={aceptarPropuesta}
                    >
                        {procesando
                            ? 'Guardando...'
                            : 'Aceptar lugar y horario'}
                    </button>
                )}

            {ambosAceptaron && (
                <p className="coordinar-acordado">
                    Encuentro acordado. Cuando se realice la entrega,
                    ambas personas podrán confirmarla.
                </p>
            )}

            {puedeCambiar && hayPropuesta && !editando && (
                <button
                    type="button"
                    className="coordinar-cambiar"
                    onClick={() => setEditando(true)}
                >
                    Proponer otro lugar u horario
                </button>
            )}

            {puedeCambiar && (!hayPropuesta || editando) && (
                <form onSubmit={guardarPropuesta}>
                    <label>
                        Lugar de encuentro
                        <input
                            type="text"
                            value={lugar}
                            onChange={e => setLugar(e.target.value)}
                            placeholder="Ej. Parque municipal, frente al kiosco"
                            maxLength={150}
                            required
                        />
                    </label>

                    <label>
                        Fecha y hora de entrega
                        <input
                            type="datetime-local"
                            value={fechaLocal}

                            onChange={e => {
                                const valor = e.target.value;
                                setFechaLocal(valor);

                                if (valor) {
                                    sessionStorage.setItem(claveFecha, valor);
                                } else {
                                    sessionStorage.removeItem(claveFecha);
                                }
                            }}

                            required
                        />
                    </label>

                    <label>
                        Indicaciones adicionales
                        <textarea
                            value={indicaciones}
                            onChange={e => setIndicaciones(e.target.value)}
                            placeholder="Ej. Nos vemos junto a la entrada principal"
                            maxLength={500}
                            rows={3}
                        />
                    </label>

                    <button
                        type="submit"
                        className="coordinar-aceptar"
                        disabled={procesando}
                    >
                        {procesando
                            ? 'Guardando...'
                            : 'Enviar propuesta de encuentro'}
                    </button>

                    {editando && (
                        <button
                            type="button"
                            className="coordinar-cambiar"
                            onClick={() => setEditando(false)}
                        >
                            Cancelar cambio
                        </button>
                    )}
                </form>
            )}

            {error && (
                <p className="coordinar-error" role="alert">
                    {error}
                </p>
            )}
        </section>
    );
}
