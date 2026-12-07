# Finalización de publicaciones en FindIt

FindIt permite distinguir las publicaciones activas de aquellas que han finalizado su proceso de devolución.

## Funcionamiento

1. El sistema identifica las solicitudes que tienen el estado entregada.
2. Las publicaciones cuentan con una propiedad llamada finalizada.
3. La consulta a PocketBase utiliza el filtro finalizada = false.
4. Las publicaciones marcadas como finalizadas se excluyen del listado de publicaciones activas.
5. Si falla la consulta a la API, el sistema puede recuperar publicaciones almacenadas en IndexedDB.
6. Los registros locales marcados como finalizados también se excluyen del listado.

## Consideraciones

Este mecanismo evita mostrar publicaciones identificadas como finalizadas dentro del listado de objetos activos.

## Archivos relacionados

- src/findit/MisSolicitudes.jsx
- src/repositories/publicacionesRepository.js
- src/services/solicitudes.js
