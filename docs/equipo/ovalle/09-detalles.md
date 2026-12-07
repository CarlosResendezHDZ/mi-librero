# Detalles de los objetos en FindIt

La vista de detalles permite consultar de manera individual la información completa de una publicación de objetos perdidos o encontrados.

El usuario puede acceder a esta sección seleccionando la fotografía o el nombre de un objeto desde su tarjeta de publicación.

## Información mostrada

La vista de detalles presenta los siguientes datos:

- Fotografía del objeto.
- Nombre del objeto.
- Tipo de publicación: Perdido o Encontrado.
- Lugar de pérdida o hallazgo.
- Fecha registrada.
- Descripción del objeto.
- Categoría.
- Nombre del autor de la publicación.

Cuando el objeto no tiene fotografía, se muestra un icono representativo. Si no tiene descripción, aparece el mensaje Sin descripción adicional.

## Acciones disponibles

El usuario puede agregar o quitar el objeto de sus favoritos mediante el botón con forma de estrella.

La vista también incorpora el componente SolicitudObjeto, relacionado con las solicitudes sobre la publicación.

## Consulta de información

El sistema utiliza el identificador de la publicación para consultar sus detalles directamente desde PocketBase.

También conserva la publicación local como respaldo cuando los datos remotos todavía no están disponibles o se produce un error de consulta.

## Manejo de estados y errores

- Cargando: muestra un indicador mientras se consulta la información cuando no existe un respaldo local.
- Error de carga: permite reintentar la consulta cuando no existe un respaldo local.
- Objeto inexistente: muestra el mensaje No encontramos ese objeto.
- Sincronización pendiente: informa que la publicación está guardada en el dispositivo y pendiente de sincronización.

## Referencia del código

- src/findit/FindItApp.jsx
- src/findit/ImagenPublicacion.jsx
- Componente Detail.
- Hook usePublicacion.
- Componente SolicitudObjeto.
