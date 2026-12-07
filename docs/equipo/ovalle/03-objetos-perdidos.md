# Publicación de objetos perdidos en FindIt

FindIt permite a los usuarios reportar objetos que han perdido mediante un formulario de publicación.

## Proceso para reportar un objeto perdido

1. Acceder a la opción Publicar desde el menú de navegación.
2. Seleccionar la opción Perdidos.
3. Escribir el nombre del objeto.
4. Seleccionar la categoría correspondiente.
5. Agregar una descripción con las características del objeto.
6. Indicar la fecha en que se perdió.
7. Escribir el lugar donde ocurrió la pérdida.
8. Agregar una fotografía si se dispone de ella.
9. Presionar el botón Publicar objeto.

## Validación de la información

El nombre, la categoría, la fecha y el lugar son campos obligatorios. La descripción y la fotografía son opcionales.

El sistema verifica los campos requeridos antes de enviar la publicación y muestra un mensaje de error cuando falta información obligatoria.

Durante el proceso de guardado, el botón muestra el texto Publicando y permanece deshabilitado para evitar envíos repetidos.

La publicación se envía para su almacenamiento en PocketBase. Si ocurre un error durante el guardado, el sistema solicita verificar la conexión e intentarlo nuevamente.

## Ejemplo de publicación

- Tipo: Perdido.
- Nombre: Mochila azul.
- Categoría: Otros.
- Descripción: Mochila azul con cierre negro.
- Fecha: 06/12/2026.
- Lugar: Biblioteca.

## Referencia del código

- src/findit/Publicar.jsx
- Función submit.
- Estado form.
