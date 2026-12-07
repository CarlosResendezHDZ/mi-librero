# FindIt - Objetos perdidos y encontrados

## Descripcion del proyecto

FindIt es una Aplicacion Web Progresiva (PWA) que permite a una comunidad publicar, buscar y recuperar objetos perdidos y encontrados.

La aplicacion incluye autenticacion, gestion de publicaciones, fotografias, funcionamiento sin conexion y un proceso de reclamacion y devolucion de objetos.

## Funcionalidades principales

- Registro e inicio de sesion mediante correo y contrasena.
- Acceso con Google para visitantes, con permisos de consulta.
- Publicacion de objetos perdidos y encontrados.
- Busqueda y filtros de publicaciones.
- Consulta de detalles e imagenes.
- Gestion de publicaciones y favoritos.
- Captura de fotografias mediante la camara.
- Solicitudes de reclamacion de objetos encontrados.
- Aceptacion y coordinacion de devoluciones.
- Confirmacion de entrega por ambas personas.
- Cierre del proceso y archivado de objetos entregados.
- Almacenamiento local mediante IndexedDB.
- Consulta de informacion guardada sin internet.
- Registro de publicaciones pendientes y sincronizacion al reconectar.
- Instalacion de FindIt como aplicacion PWA.

## Tecnologias utilizadas

| Tecnologia | Funcion |
| --- | --- |
| React | Interfaz de usuario |
| Vite | Desarrollo y compilacion |
| React Router | Navegacion entre vistas |
| CSS | Estilos y diseno adaptable |
| PocketBase | API, usuarios y publicaciones |
| Firebase Authentication | Acceso con Google |
| Firebase Hosting | Publicacion de la PWA |
| Cloud Firestore | Informacion de entregas archivadas |
| IndexedDB | Almacenamiento local y operaciones pendientes |
| Workbox y vite-plugin-pwa | Cache y Service Worker |
| GitHub Actions | Automatizacion de procesos |
| Git y GitHub | Control de versiones y colaboracion |

## Estructura del proyecto

- `src/`: codigo principal de React.
- `src/findit/`: vistas y componentes de FindIt.
- `src/services/`: integracion con servicios y API.
- `src/db/`: almacenamiento y operaciones locales.
- `public/`: archivos publicos y recursos de la PWA.
- `docs/`: documentacion y planes de pruebas.
- `archivador/`: recursos del proceso de archivado.
- `.github/workflows/`: automatizaciones de GitHub Actions.
- `firebase.json`: configuracion de Firebase Hosting.
- `vite.config.js`: configuracion de Vite y PWA.

## Funcionamiento sin conexion

FindIt utiliza IndexedDB para conservar publicaciones e imagenes disponibles localmente.

Cuando no existe conexion, permite consultar informacion previamente almacenada y preparar publicaciones pendientes. Al recuperar la conexion, estas operaciones pueden sincronizarse con PocketBase.

El Service Worker permite almacenar los recursos esenciales para el funcionamiento de la PWA.

## Reclamacion y entrega de objetos

El proceso contempla la solicitud de devolucion, aceptacion, coordinacion de acuerdos y confirmacion de entrega por ambas partes.

Una vez finalizado el proceso, la informacion correspondiente puede archivarse mediante los mecanismos integrados del proyecto.

## Ejecutar localmente

Requisitos: Node.js, npm y los servicios de backend configurados.

1. Instalar dependencias: `npm ci`
2. Iniciar entorno de desarrollo: `npm run dev`
3. Compilar para produccion: `npm run build`
4. Revisar compilacion local: `npm run preview`

La configuracion de los servicios externos debe realizarse mediante los archivos y variables de entorno correspondientes. No se deben publicar credenciales privadas en el repositorio.

## Publicacion

Sitio publico de FindIt:

https://findit-85180.web.app

El despliegue de la PWA se realiza mediante Firebase Hosting.

## Trabajo colaborativo

FindIt es un proyecto desarrollado por un equipo de cinco integrantes.

La rama `develop` concentra el trabajo integrado del equipo. Las modificaciones se realizan en ramas independientes y se revisan mediante Pull Requests.

La integracion conserva el historial de commits individuales. La rama `main` se mantiene separada para la revision correspondiente.

## Documentacion

La carpeta `docs/` contiene los documentos de apoyo y planes de prueba relacionados con la aplicacion.

Las pruebas pendientes se identifican como tales; no se presentan como resultados ejecutados.

## Wireframe de FindIt

El siguiente wireframe presenta la estructura visual utilizada como referencia para el desarrollo de la aplicacion.

![Wireframe de FindIt](docs/wireframe-findit.png)
