# Fotografías de los objetos en FindIt

Las fotografías permiten identificar visualmente los objetos perdidos y encontrados. Su utilización facilita el reconocimiento de características como el color, la forma y el estado del objeto.

## Formas de agregar una fotografía

FindIt ofrece dos alternativas para incorporar una imagen a una publicación:

- Seleccionar una fotografía almacenada en el dispositivo.
- Capturar una fotografía directamente mediante la cámara.

Agregar una fotografía es opcional, por lo que también es posible publicar un objeto sin imagen.

## Carga de imágenes

El formulario permite seleccionar archivos de imagen desde el dispositivo.

Las imágenes seleccionadas no deben superar los 1.2 MB. Si el archivo supera este límite, el sistema muestra un mensaje de error.

La imagen seleccionada se procesa mediante FileReader y se muestra como una vista previa dentro del formulario.

## Administración de la fotografía

El usuario puede realizar las siguientes acciones antes de publicar:

- Visualizar la fotografía seleccionada.
- Volver a tomar una fotografía.
- Quitar la fotografía agregada.
- Seleccionar otra imagen desde el dispositivo.

## Importancia de las imágenes

Se recomienda utilizar fotografías claras, con buena iluminación y que permitan distinguir las características principales del objeto.

También es recomendable evitar imágenes que contengan información personal o datos confidenciales.

## Referencia del código

- src/findit/Publicar.jsx
- src/findit/CamaraObjeto.jsx
- Función photo.
- Estado form.imagen.
- Funciones onCapture y onRemove.
