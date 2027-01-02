---
id: ultimo-de-cada-grupo
title: "CTE y ventanas: la última fila de cada grupo"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/queries-with.html
  - https://www.postgresql.org/docs/18/tutorial-window.html
  - https://www.postgresql.org/docs/18/sql-select.html
---
## Por qué importa

«¿Cuál fue la última visita de cada técnico y cómo acabó?». Parece trivial. `max(starts_at)` da la fecha, pero no el resultado de **esa** visita. Es una de las preguntas que más se repiten en una aplicación de gestión y una de las que más se resuelven mal.

## Idea central

**Una CTE** da nombre a una consulta para usarla en la siguiente. Se lee de arriba abajo, como variables intermedias:

```sql
WITH ranked AS (
  SELECT technician_id, starts_at, result,
         row_number() OVER (
           PARTITION BY technician_id
           ORDER BY starts_at DESC, id DESC
         ) AS position
  FROM visits
)
SELECT technician_id, starts_at, result
FROM ranked
WHERE position = 1;
```

**Una función de ventana** calcula algo mirando otras filas, **sin juntarlas** en una. `PARTITION BY` separa los grupos y `ORDER BY` los ordena. `row_number()` numera: la 1 es la más reciente de cada técnico.

El filtro va en la consulta de fuera, porque `WHERE` se evalúa antes que las ventanas.

Si ahora quieres también a quien no tiene visitas, parte de `technicians` y haz un `LEFT JOIN` con `ranked`, con `position = 1` en el `ON`.

PostgreSQL tiene un atajo propio, `SELECT DISTINCT ON (technician_id) … ORDER BY technician_id, starts_at DESC`. Es más corto, pero no existe en otras bases de datos.

**Desempata siempre.** Si dos visitas empiezan en el mismo instante, sin `id DESC` el resultado puede cambiar entre dos ejecuciones.

## Error típico

`SELECT technician_id, max(starts_at), max(result) … GROUP BY technician_id`. No da error, pero mezcla la fecha de una visita con el resultado de otra: cada `max` busca por su cuenta.

Las IA suelen resolverlo en Java: una consulta para los técnicos y otra por cada uno para su última visita. Con 200 técnicos son 201 viajes a la base de datos. Se llama **N+1**, y lo verás en el módulo siguiente.

## Fuentes

- [PostgreSQL: WITH Queries](https://www.postgresql.org/docs/18/queries-with.html)
- [PostgreSQL: Window Functions](https://www.postgresql.org/docs/18/tutorial-window.html)
- [PostgreSQL: SELECT](https://www.postgresql.org/docs/18/sql-select.html)
