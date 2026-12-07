# Aceptación de solicitudes en FindIt

FindIt permite al destinatario de una solicitud responder a una reclamación de devolución de un objeto.

## Funcionamiento

1. El destinatario consulta las solicitudes recibidas.
2. Revisa la reclamación correspondiente.
3. Selecciona la opción de aceptar o rechazar la solicitud.
4. El sistema comprueba que el usuario sea el destinatario.
5. Se verifica que la solicitud permanezca en estado pendiente.
6. PocketBase actualiza el estado en la colección solicitudes.
7. Si la solicitud es aceptada, se puede continuar con la coordinación de la entrega.

## Validaciones

- Solamente el destinatario puede responder la solicitud.
- No se puede responder nuevamente una solicitud que ya fue atendida.
- Los estados de respuesta permitidos son aceptada y rechazada.

## Archivos relacionados

- src/findit/MisSolicitudes.jsx
- src/findit/CoordinarEntrega.jsx
- src/services/solicitudes.js
