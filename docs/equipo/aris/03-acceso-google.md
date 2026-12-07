# Acceso con Google en FindIt

FindIt permite acceder mediante una cuenta de Google para explorar la aplicación como visitante.

## Funcionamiento

1. El usuario selecciona la opción Explorar con Google (visitante).
2. Firebase realiza la autenticación mediante una ventana emergente.
3. Al completar la autenticación, se cierra la sesión de PocketBase.
4. El sistema obtiene el identificador, nombre y correo electrónico del usuario.
5. El proveedor de autenticación se identifica como firebase.

## Manejo de errores

Si ocurre un error durante la autenticación, se muestra el mensaje No se pudo acceder con Google.

Si el usuario cierra voluntariamente la ventana emergente, no se muestra dicho mensaje.

## Limitaciones

El acceso mediante Google permite explorar FindIt como visitante. Para publicar objetos o solicitar su devolución, es necesario crear una cuenta con correo electrónico y contraseña.

## Archivos relacionados

- src/findit/Login.jsx
- src/services/firebaseAuth.js
