# Información de las publicaciones en FindIt

Las publicaciones contienen información que facilita la identificación y recuperación de objetos perdidos y encontrados.

## Datos de una publicación

| Campo | Descripción | Obligatorio |
| --- | --- | --- |
| Tipo | Perdido o Encontrado. | Sí |
| Nombre | Nombre del objeto, máximo 90 caracteres. | Sí |
| Categoría | Clasificación del objeto. | Sí |
| Descripción | Características del objeto, máximo 700 caracteres. | No |
| Fecha | Fecha de pérdida o hallazgo. | Sí |
| Lugar | Ubicación de la pérdida o hallazgo. | Sí |
| Imagen | Fotografía del objeto. | No |

## Categorías disponibles

- Electrónica.
- Documentos.
- Llaves.
- Accesorios.
- Ropa.
- Mascotas.
- Otros.

## Valores iniciales

El formulario establece inicialmente el tipo Perdido y una fecha basada en la fecha actual en UTC. Ambos valores pueden modificarse antes de publicar.

## Importancia de los datos

La información registrada permite buscar objetos por nombre, descripción, categoría y lugar. También permite filtrar las publicaciones por tipo y fecha.

## Referencia del código

- src/findit/Publicar.jsx
- src/findit/FindItApp.jsx
- Estado form.
- Validación de campos obligatorios.
