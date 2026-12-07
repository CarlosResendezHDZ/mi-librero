# Uso de la cámara en FindIt

FindIt permite utilizar la cámara del dispositivo para capturar fotografías de objetos perdidos y encontrados directamente desde el formulario de publicación.

## Proceso para capturar una fotografía

1. Acceder a la sección Publicar.
2. Presionar el botón Tomar fotografía del objeto.
3. Autorizar el acceso a la cámara cuando el navegador lo solicite.
4. Colocar el objeto frente a la cámara.
5. Presionar el botón Capturar.
6. Revisar la fotografía obtenida antes de publicar.

## Funcionamiento de la cámara

La aplicación utiliza navigator.mediaDevices.getUserMedia para acceder a la cámara del dispositivo.

El sistema solicita preferentemente la cámara trasera y una resolución de video con un ancho de 1280 píxeles.

La fotografía se procesa mediante un elemento canvas, conservando sus proporciones y reduciendo su ancho a un máximo de 960 píxeles.

La imagen se convierte al formato JPEG con un parámetro de calidad de 0.78 y se incorpora al formulario de publicación.

## Opciones disponibles

- Capturar: permite tomar la fotografía.
- Cancelar: permite cerrar la cámara sin realizar una nueva captura.
- Volver a tomar fotografía: permite reemplazar la imagen actual.
- Quitar fotografía: permite eliminar la imagen del formulario.

## Manejo de errores y permisos

Si la cámara no está disponible o no cuenta con los permisos necesarios, el sistema muestra un mensaje de error y recomienda adjuntar una fotografía desde el dispositivo.

Al cerrar la cámara, la aplicación detiene las pistas de video para liberar los recursos utilizados.

## Referencia del código

- src/findit/CamaraObjeto.jsx
- src/findit/Publicar.jsx
- Función capturar.
- API getUserMedia.
