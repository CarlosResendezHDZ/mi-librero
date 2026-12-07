# Coordinación de entregas en FindIt

FindIt permite coordinar la devolución de un objeto cuando la solicitud ha sido aceptada.

## Datos de la propuesta

- Lugar de entrega.
- Fecha y hora de entrega.
- Indicaciones adicionales.

## Funcionamiento

1. Los participantes acceden a la coordinación de entrega.
2. Se establece una propuesta con los detalles de la devolución.
3. La función proponerEntrega recibe los datos y el identificador de la solicitud.
4. El sistema identifica al usuario que realizó la propuesta.
5. Se comprueba la aceptación del acuerdo por parte del solicitante y del destinatario.
6. Cuando ambos aceptan, se considera que existe un acuerdo entre los participantes.

## Restricciones

La interfaz permite cambiar la propuesta mientras ninguno de los participantes haya confirmado la entrega.

## Archivos relacionados

- src/findit/CoordinarEntrega.jsx
- src/services/solicitudes.js
