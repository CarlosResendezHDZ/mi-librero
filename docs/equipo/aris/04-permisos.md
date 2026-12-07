# Permisos de usuarios en FindIt

FindIt diferencia los permisos de los usuarios según su método de autenticación.

## Usuarios registrados

Los usuarios con una cuenta registrada mediante PocketBase pueden:

- Explorar las publicaciones.
- Publicar objetos.
- Solicitar la devolución de objetos.
- Acceder a la sección Mis solicitudes.

## Usuarios visitantes

Los usuarios autenticados mediante Google y Firebase pueden explorar FindIt, pero necesitan una cuenta registrada para publicar objetos o solicitar su devolución.

## Control de acceso

El sistema utiliza la propiedad authProvider para identificar el proveedor de autenticación.

Para acceder a determinadas funciones restringidas, se comprueba que el proveedor no sea Firebase y que exista un usuario válido en PocketBase.

Cuando no se cumplen estas condiciones, el sistema solicita iniciar sesión.

## Archivos relacionados

- src/findit/FindItApp.jsx
- src/findit/Login.jsx
- src/findit/SolicitudObjeto.jsx
- src/services/pocketbase.js
