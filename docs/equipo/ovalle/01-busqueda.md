# Funcionamiento de la búsqueda en FindIt

La función de búsqueda de FindIt permite localizar publicaciones de objetos perdidos y encontrados mediante palabras clave.

El usuario puede acceder a la búsqueda desde la pantalla de inicio o desde la opción Buscar del menú de navegación inferior.

El sistema realiza las búsquedas utilizando los siguientes datos:

- Nombre del objeto.
- Descripción del objeto.
- Lugar donde se perdió o encontró.
- Categoría del objeto.

Los resultados se actualizan conforme el usuario escribe, sin distinguir entre letras mayúsculas y minúsculas.

También es posible seleccionar entre todos los objetos, objetos perdidos y objetos encontrados.

La aplicación muestra la cantidad de resultados obtenidos. Cuando no existen coincidencias, informa al usuario y recomienda utilizar otros términos o cambiar los filtros.

## Ejemplo de uso

Si un usuario perdió una mochila en la biblioteca, puede escribir "mochila" o "biblioteca" en la barra de búsqueda para localizar publicaciones relacionadas.

## Referencia del código

- src/findit/FindItApp.jsx
- Componente SearchBar.
- Función de filtrado de publicaciones mediante useMemo.
