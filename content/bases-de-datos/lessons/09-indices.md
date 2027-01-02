---
id: indices
title: "Índices: encontrar sin leerlo todo"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/indexes-intro.html
  - https://www.postgresql.org/docs/18/indexes-multicolumn.html
  - https://www.postgresql.org/docs/18/indexes-ordering.html
---
## Por qué importa

El listado de visitas tardaba 2 ms con los datos de prueba. Tres años después tarda 4 segundos. El código es el mismo: lo que ha crecido es la tabla, y la base de datos la lee entera en cada petición.

## Idea central

Sin índice, PostgreSQL recorre todas las filas. Un **índice** es una copia ordenada de algunas columnas, con la posición de cada fila. Encuentra «Nora» como tú en una agenda: sin pasar por todas las páginas.

El tipo por defecto, **B-tree**, es un árbol ordenado. Sirve para igualdad, rangos (`>=`, `<`) y para devolver filas **ya ordenadas**.

**Con varias columnas, el orden decide.** Una agenda ordenada por apellido y nombre es inútil para buscar por nombre:

```sql
CREATE INDEX ON visits (technician_id, starts_at);
```

| Consulta | ¿Le sirve? |
| --- | --- |
| `technician_id = 7` | Sí |
| `technician_id = 7 ORDER BY starts_at DESC LIMIT 20` | Sí, y evita ordenar |
| `starts_at >= '2026-10-01'` | Poco: las fechas están repartidas entre todos los técnicos |

Regla práctica: primero las columnas que comparas con `=` y después la del rango o el orden. El índice se puede recorrer al revés, así que `DESC` en una sola columna no necesita otro.

**No son gratis.** Ocupan disco y cada `INSERT`, y muchos `UPDATE`, tienen que mantenerlos. Crea un índice para una consulta que existe, no «por si acaso».

La clave primaria y `UNIQUE` crean el suyo. Una **clave foránea no**: si buscas las visitas de un técnico, o borras técnicos, el índice sobre `technician_id` lo pones tú.

## Error típico

Aplicar una función a la columna: `WHERE date(starts_at) = '2026-10-05'`. El índice guarda `starts_at`, no su día, así que no sirve. Escríbelo como rango: `starts_at >= '2026-10-05' AND starts_at < '2026-10-06'`.

Las IA suelen responder a «va lento» con un índice por cada columna del `WHERE`. Si el 70 % de las filas tienen el mismo valor, un índice no ayuda a buscar **ese** valor: sale más barato leer la tabla. Antes de crear nada, mira el plan (lección siguiente).

## Fuentes

- [PostgreSQL: Indexes, Introduction](https://www.postgresql.org/docs/18/indexes-intro.html)
- [PostgreSQL: Multicolumn Indexes](https://www.postgresql.org/docs/18/indexes-multicolumn.html)
- [PostgreSQL: Indexes and ORDER BY](https://www.postgresql.org/docs/18/indexes-ordering.html)
