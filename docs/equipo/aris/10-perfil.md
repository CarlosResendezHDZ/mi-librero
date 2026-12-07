# Perfil de usuario en FindIt

El perfil de usuario permite consultar diferentes secciones de la aplicación y administrar el acceso a la sesión.

## Opciones disponibles

- Mis publicaciones: permite acceder a la sección de publicaciones.
- Mis favoritos: dirige al apartado de publicaciones favoritas.
- Modo sin conexión: muestra el estado actual de la conexión a Internet.
- Configuración: apartado identificado como próximamente.
- Cerrar sesión: disponible cuando existe un usuario autenticado.
- Iniciar sesión: permite acceder al formulario de autenticación cuando no existe una sesión activa.

## Funcionamiento

El perfil se encuentra disponible mediante la ruta /perfil.

El componente recibe la información del usuario, el estado de conexión y la función encargada de cerrar sesión.

Las opciones de inicio y cierre de sesión se muestran de acuerdo con la existencia de un usuario autenticado.

## Archivos relacionados

- src/findit/Perfil.jsx
- src/findit/FindItApp.jsx
- src/components/shell/BottomNav.jsx
