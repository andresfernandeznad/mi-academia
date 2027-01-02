---
id: modelar-tablas
title: "Del problema a las tablas"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/ddl-basics.html
  - https://www.postgresql.org/docs/18/ddl-constraints.html
  - https://www.postgresql.org/docs/18/ddl-identity-columns.html
---
## Por qué importa

El operador apunta las visitas de sus técnicos en una hoja: nombre, teléfono, dirección y fecha, en cada fila. Nora cambia de móvil y hay que corregir 300 filas. En 12 se olvidan. ¿Cuál es ahora su teléfono? La hoja ya no lo sabe.

## Idea central

Modelar es decidir **qué cosas existen y dónde se escribe cada dato una sola vez**. Tres pasos:

**1. Busca las cosas** que tienen vida propia: técnico, visita. Cada una es una tabla. Un dato va en la tabla de aquello que describe: el teléfono es del técnico, no de la visita.

**2. Identifica cada fila** con una **clave primaria**, única y que no cambia. Un nombre o un teléfono cambian, así que se usa un identificador sin significado. Hay dos opciones habituales:

| Clave | A favor | En contra |
| --- | --- | --- |
| `bigint GENERATED ALWAYS AS IDENTITY` | Pequeña y ordenada | Se adivina: tras la 41 va la 42 |
| `uuid` | No se adivina; la puede generar el cliente | 16 bytes en lugar de 8 |

**3. Une las cosas** según cuántas hay a cada lado:

- **Uno a muchos:** un técnico hace muchas visitas. La columna va en el lado «muchos»: `visits.technician_id`. Es una **clave foránea**.
- **Muchos a muchos:** una visita usa varias piezas y una pieza va a muchas visitas. Hace falta una tabla en medio, `visit_parts`, con las dos claves y lo que describe la unión, como la cantidad.

Lo que **ocurre** varias veces también es una tabla. Si guardas solo `last_call_at`, pierdes las llamadas anteriores. Una fila por llamada conserva la historia.

## Error típico

Meter una lista en una columna: `parts = 'router,cable,roseta'`. No puedes contar routers sin trocear texto, ni impedir que alguien escriba «ruter».

Las IA suelen repetir datos «para evitar un JOIN», como `technician_name` en cada visita. Copiar un dato a veces es correcto: el precio de una factura debe quedarse como era ese día. La pregunta es: si el original cambia, ¿la copia debe cambiar? Si la respuesta es sí, no lo copies.

## Fuentes

- [PostgreSQL: Table Basics](https://www.postgresql.org/docs/18/ddl-basics.html)
- [PostgreSQL: Constraints](https://www.postgresql.org/docs/18/ddl-constraints.html)
- [PostgreSQL: Identity Columns](https://www.postgresql.org/docs/18/ddl-identity-columns.html)
