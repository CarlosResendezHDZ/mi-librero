
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { obtenerUsuarioActual } from '../services/pocketbase.js';
import { obtenerMisSolicitudes } from '../services/solicitudes.js';

export default function ResumenSolicitudes() {
  const usuario = obtenerUsuarioActual();
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    if (!usuario?.id) {
      setCargando(false);
      return;
    }

    obtenerMisSolicitudes()
      .then(datos => {
        if (activo) {
          setSolicitudes(datos);
          setError('');
        }
      })
      .catch(() => {
        if (activo) {
          setError('No se pudo actualizar el seguimiento.');
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [usuario?.id]);

  const recibidas = solicitudes.filter(
    s => s.destinatario === usuario?.id
  );

  const enviadas = solicitudes.filter(
    s => s.solicitante === usuario?.id
  );

  return (
    <section className="inicio-solicitudes">
      <div className="inicio-solicitudes-header">
        <div>
          <h2>Mis solicitudes</h2>
          <p>
            Sigue tus reportes y solicitudes de recuperación.
          </p>
        </div>

        <Link to="/solicitudes" className="inicio-solicitudes-link">
          Ver todas
        </Link>
      </div>

      {!usuario ? (
        <p>Inicia sesión para consultar tus solicitudes.</p>
      ) : cargando ? (
        <p>Consultando solicitudes...</p>
      ) : error ? (
        <p role="status">{error}</p>
      ) : (
        <>
          <div className="inicio-solicitudes-contadores">
            <Link to="/solicitudes">
              <strong>{recibidas.length}</strong>
              <span>Recibidas</span>
            </Link>

            <Link to="/solicitudes">
              <strong>{enviadas.length}</strong>
              <span>Enviadas</span>
            </Link>
          </div>

          {solicitudes.length === 0 ? (
            <p>Todavía no tienes solicitudes.</p>
          ) : (
            <div className="inicio-solicitudes-lista">
              {solicitudes.slice(0, 2).map(s => (
                <div className="inicio-solicitud-item" key={s.id}>
                  <div>
                    <strong>
                      {s.solicitante === usuario.id
                        ? 'Solicitud enviada'
                        : 'Solicitud recibida'}
                    </strong>

                    <p>{s.mensaje}</p>
                  </div>

                  <span className={`resumen-solicitud-estado estado-${s.estado}`}>
                    {s.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
