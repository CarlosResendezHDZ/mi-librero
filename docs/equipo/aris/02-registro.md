# Registro de usuarios en FindIt

FindIt permite crear una cuenta mediante un formulario de registro para acceder a las funciones destinadas a usuarios registrados.

## Datos requeridos

- Nombre: obligatorio, con un mínimo de 2 caracteres.
- Correo electrónico: obligatorio y con formato válido.
- Contraseña: obligatoria, con un mínimo de 8 caracteres.

## Funcionamiento

1. El usuario selecciona la opción de registro.
2. Completa los datos solicitados en el formulario.
3. El sistema elimina los espacios innecesarios del nombre y del correo electrónico.
4. El correo electrónico se convierte a minúsculas.
5. PocketBase crea la cuenta en la colección usuarios mediante la función registrarUsuario.
6. Después de crear la cuenta, el sistema realiza la autenticación automáticamente.
7. Se devuelve el registro del usuario autenticado.

## Archivos relacionados

- src/findit/Login.jsx
- src/services/pocketbase.js
