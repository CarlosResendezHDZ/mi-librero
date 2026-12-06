
import { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';

export default function CamaraObjeto({ onCapture, fotoActual, onRemove }) {
    const videoRef = useRef(null);
    const [abierta, setAbierta] = useState(false);
    const [preparando, setPreparando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!abierta) return;

        let cancelado = false;
        let stream;

        async function iniciar() {
            setPreparando(true);

            try {
                if (!navigator.mediaDevices?.getUserMedia) {
                    throw new Error('Cámara no disponible');
                }

                stream = await navigator.mediaDevices.getUserMedia({
                    audio: false,
                    video: {
                        facingMode: { ideal: 'environment' },
                        width: { ideal: 1280 }
                    }
                });

                if (cancelado) {
                    stream.getTracks().forEach(t => t.stop());
                    return;
                }

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }
            } catch (err) {
                console.error('Error de cámara:', err);

                if (!cancelado) {
                    setError(
                        'No se pudo abrir la cámara. Revisa los permisos o adjunta una fotografía.'
                    );
                    setAbierta(false);
                }
            } finally {
                if (!cancelado) setPreparando(false);
            }
        }

        void iniciar();

        return () => {
            cancelado = true;
            stream?.getTracks().forEach(track => track.stop());
        };
    }, [abierta]);

    function capturar() {
        const video = videoRef.current;

        if (!video?.videoWidth) {
            setError('La cámara todavía no está lista.');
            return;
        }

        const canvas = document.createElement('canvas');
        const escala = Math.min(1, 960 / video.videoWidth);

        canvas.width = Math.round(video.videoWidth * escala);
        canvas.height = Math.round(video.videoHeight * escala);

        const contexto = canvas.getContext('2d');

        if (!contexto) {
            setError('No se pudo procesar la fotografía.');
            return;
        }

        contexto.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imagen = canvas.toDataURL('image/jpeg', 0.78);

        onCapture(imagen);
        setAbierta(false);
        setError('');
    }

    return (
        <div className="camera-block">
            {!abierta && (
                <button
                    type="button"
                    className="camera-retake-btn"
                    onClick={() => {
                        setError('');
                        setAbierta(true);
                    }}
                >

                    {fotoActual ? 'Volver a tomar fotografía' : 'Tomar fotografía del objeto'}
                </button>
            )}




            {!abierta && fotoActual && (
                <button
                    type="button"
                    className="camera-remove-btn"
                    onClick={onRemove}
                >
                    Quitar fotografía
                </button>
            )}




            {abierta && (
                <div className="camera-panel">
                    <video
                        ref={videoRef}
                        className="camera-preview"
                        autoPlay
                        playsInline
                        muted
                    />

                    <div className="camera-controls">
                        <button
                            type="button"
                            className="primary"
                            onClick={capturar}
                            disabled={preparando}
                        >
                            <Camera size={18} />
                            {preparando ? 'Iniciando...' : 'Capturar'}
                        </button>

                        <button
                            type="button"
                            className="secondary"
                            onClick={() => setAbierta(false)}
                        >

                            Cancelar
                        </button>
                    </div>
                </div>
            )}

            {error && <p className="error-text" role="alert">{error}</p>}
        </div>
    );
}
