# Confirmación de entrega en FindIt

FindIt permite que el solicitante y el destinatario confirmen individualmente la entrega de un objeto.

## Funcionamiento

1. La solicitud debe encontrarse en estado aceptada.
2. El sistema identifica al usuario que realiza la confirmación.
3. Si es el solicitante, se actualiza el campo entrega_confirmada_solicitante.
4. Si es el destinatario, se actualiza el campo entrega_confirmada_destinatario.
5. PocketBase registra la confirmación correspondiente en la colección solicitudes.
6. Cada participante registra su propia confirmación de entrega.

## Validaciones

- La solicitud debe estar aceptada.
- Solamente el solicitante y el destinatario pueden confirmar la entrega.
- Un participante no puede confirmar su parte más de una vez.
- Cada confirmación se registra de manera independiente.

## Archivos relacionados

- src/services/solicitudes.js
- src/findit/CoordinarEntrega.jsx
