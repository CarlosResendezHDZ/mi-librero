# Filtros de publicaciones en FindIt

FindIt cuenta con diferentes filtros que permiten reducir la cantidad de resultados y facilitar la localización de objetos perdidos y encontrados.

## Filtros disponibles

- Tipo de objeto: permite seleccionar todos los objetos, perdidos o encontrados.
- Categoría: permite buscar publicaciones relacionadas con una categoría específica.
- Fecha: permite localizar publicaciones que coincidan con la fecha seleccionada.
- Lugar: permite buscar objetos relacionados con una ubicación determinada.

Los filtros de categoría y lugar permiten coincidencias parciales sin distinguir entre mayúsculas y minúsculas.

Los diferentes filtros pueden combinarse para obtener resultados más específicos.

## Aplicación de filtros

El botón Aplicar filtros dirige al usuario a la pantalla de búsqueda con los criterios seleccionados.

El botón Limpiar filtros restablece los valores y elimina el texto introducido en la búsqueda.

## Ejemplo de uso

Un usuario puede seleccionar objetos encontrados, escribir Electrónica como categoría y Biblioteca como lugar para localizar publicaciones que cumplan con estos criterios.

## Referencia del código

- src/findit/FindItApp.jsx
- Ruta /filtros.
- Estado filters.
- Filtrado de publicaciones mediante useMemo.
