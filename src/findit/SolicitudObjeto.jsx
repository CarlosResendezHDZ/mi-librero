
import { useState } from 'react';
import { Link } from 'react-router';
import { obtenerUsuarioActual } from '../services/pocketbase.js';
import { enviarSolicitud } from '../services/solicitudes.js';
import CamaraObjeto from './CamaraObjeto.jsx';

export default function SolicitudObjeto({ publicacion }) {
  const [abierto, setAbierto] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [evidencia, setEvidencia] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  const usuario = obtenerUsuarioActual();

  const esPropia = usuario?.id === publicacion.usuario;
  const esLocal =
    publicacion.estadoSync === 'pendiente' ||
    publicacion.id?.startsWith('local-');

  if (esPropia || esLocal) return null;

  const esEncontrado = publicacion.tipo === 'Encontrado';
  const titulo = esEncontrado
    ? 'Es mío, solicitar devolución'
    : 'Yo lo encontré';

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando) return;

    setError('');

    if (!navigator.onLine) {
      setError('Necesitas conexión para enviar la solicitud.');
      return;
    }

    setEnviando(true);

    try {
      await enviarSolicitud({
        publicacionId: publicacion.id,
        mensaje,
        evidencia
      });

      setEnviado(true);
      setAbierto(false);
      setMensaje('');
      setEvidencia('');
    } catch (err) {
      setError(err.message || 'No se pudo enviar la solicitud.');
    } finally {
      setEnviando(false);
    }
  }

  function seleccionarImagen(evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';

    if (!archivo) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) {
      setError('Selecciona una imagen JPG, PNG o WEBP.');
      return;
    }

    if (archivo.size > 3 * 1024 * 1024) {
      setError('La fotografía supera los 3 MB.');
      return;
    }

    const lector = new FileReader();

    lector.onload = () => {
      setEvidencia(String(lector.result));
      setError('');
    };

    lector.onerror = () => {
      setError('No se pudo leer la fotografía.');
    };

    lector.readAsDataURL(archivo);
  }

  if (enviado) {
    return (
      <div className="solicitud-exito" role="status">
        Solicitud enviada correctamente.
        El propietario podrá revisar tu mensaje.
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="solicitud-panel">
        <p>Para solicitar una devolución necesitas una cuenta registrada en FindIt. El acceso con Google es solo para visitantes.</p>
        <Link to="/login">Iniciar sesión</Link>
      </div>
    );
  }

  return (
    <div className="solicitud-panel">
      {!abierto ? (
        <button
          type="button"
          className="solicitud-boton"
          onClick={() => setAbierto(true)}
        >
          {titulo}
        </button>
      ) : (
        <form onSubmit={enviar} className="solicitud-form">
          <h3>{titulo}</h3>

          <p>
            {esEncontrado
              ? 'Explica por qué crees que el objeto es tuyo.'
              : 'Cuéntale al propietario dónde y cómo encontraste su objeto.'}
          </p>

          <textarea
            value={mensaje}
            onChange={e => setMensaje(e.target.value)}
            placeholder="Escribe los detalles de tu solicitud..."
            minLength={10}
            maxLength={1000}
            rows={4}
            required
          />

          <div className="solicitud-evidencia">
            <h4>Fotografía de referencia (opcional)</h4>

            <p>
              {esEncontrado
                ? 'Adjunta una fotografía anterior del objeto para ayudar a demostrar que te pertenece.'
                : 'Adjunta una fotografía del objeto que encontraste.'}
            </p>

            {evidencia && (
              <div className="solicitud-foto-preview">
                <img
                  src={evidencia}
                  alt="Fotografía de referencia"
                />
              </div>
            )}

            <CamaraObjeto
              fotoActual={Boolean(evidencia)}
              onCapture={imagen => {
                setEvidencia(imagen);
                setError('');
              }}
              onRemove={() => {
                setEvidencia('');
                setError('');
              }}
            />

            <label className="solicitud-galeria">
              Seleccionar fotografía de galería
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={seleccionarImagen}
              />
            </label>

            <p className="solicitud-privacidad">
              Esta evidencia no se mostrará en la publicación pública.
            </p>
          </div>

          {error && (
            <p className="solicitud-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="solicitud-boton"
            disabled={enviando}
          >
            {enviando ? 'Enviando...' : 'Enviar solicitud'}
          </button>

          <button
            type="button"
            className="solicitud-cancelar"
            onClick={() => {
              setAbierto(false);
              setError('');
            }}
            disabled={enviando}
          >
            Cancelar
          </button>
        </form>
      )}
    </div>
  );
}
