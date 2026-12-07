# Inicio de sesión en FindIt

FindIt permite que los usuarios registrados accedan mediante su correo electrónico y contraseña.

## Funcionamiento

1. El usuario proporciona su correo electrónico y contraseña.
2. El sistema elimina los espacios innecesarios del correo y lo convierte a minúsculas.
3. PocketBase autentica las credenciales mediante la colección usuarios.
4. Si la autenticación es correcta, se obtiene el registro del usuario.
5. El sistema permite comprobar si la sesión permanece válida.

## Consideraciones

Los usuarios registrados pueden publicar objetos y solicitar su devolución. El acceso mediante Google está destinado a visitantes.

## Archivos relacionados

- src/findit/Login.jsx
- src/services/pocketbase.js
