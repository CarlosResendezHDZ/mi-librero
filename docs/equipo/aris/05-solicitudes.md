# Solicitud de devolución de objetos en FindIt

FindIt permite que los usuarios registrados soliciten la devolución de un objeto mediante una reclamación asociada a una publicación.

## Funcionamiento

1. El usuario identifica la publicación del objeto que desea recuperar.
2. Accede al formulario de solicitud de devolución.
3. Escribe un mensaje relacionado con la reclamación.
4. Puede adjuntar una fotografía como evidencia.
5. La función enviarSolicitud recibe el identificador de la publicación, el mensaje y la evidencia.
6. Cuando el envío se realiza correctamente, el formulario se cierra y sus campos se limpian.
7. El sistema muestra un mensaje de confirmación e indica que el propietario podrá revisar la solicitud.

## Manejo de errores

Si ocurre un problema durante el envío, el sistema muestra un mensaje de error.

## Restricciones

Para solicitar una devolución es necesario contar con una cuenta registrada en FindIt. Los visitantes de Google no pueden realizar esta acción.

## Archivo relacionado

- src/findit/SolicitudObjeto.jsx
