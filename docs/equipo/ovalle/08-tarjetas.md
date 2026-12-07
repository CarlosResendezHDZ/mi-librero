# Tarjetas de publicaciones en FindIt

Las tarjetas de publicaciones presentan de manera resumida la información de los objetos perdidos y encontrados, facilitando su identificación durante la búsqueda.

## Información mostrada

Cada tarjeta presenta los siguientes elementos:

- Fotografía del objeto.
- Nombre del objeto.
- Tipo de publicación: Perdido o Encontrado.
- Lugar de pérdida o hallazgo.
- Fecha de la publicación registrada en el formulario.
- Botón para agregar o quitar de favoritos.

## Visualización de fotografías

El componente ImagenPublicacion permite mostrar la fotografía asociada al objeto.

Cuando no existe una imagen disponible, la tarjeta muestra un icono representativo en su lugar.

Las imágenes obtenidas mediante ngrok pueden almacenarse en caché para facilitar su consulta posterior, incluso sin conexión, cuando la imagen ya se encuentra almacenada.

## Interacción con las tarjetas

El usuario puede presionar la fotografía o el nombre del objeto para acceder a la vista de detalles de la publicación.

También puede utilizar el botón con forma de estrella para agregar o quitar una publicación de sus favoritos.

## Estado de sincronización

Cuando una publicación tiene un estado de sincronización pendiente, la tarjeta muestra un aviso indicando que se publicará automáticamente cuando regrese la conexión a Internet.

## Referencia del código

- src/findit/FindItApp.jsx
- src/findit/ImagenPublicacion.jsx
- Componente ItemCard.
- Función toggleFav.
