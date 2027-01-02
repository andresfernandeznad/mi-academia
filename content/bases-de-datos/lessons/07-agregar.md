---
id: agregar
title: "Agrupar y contar sin mentir"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/tutorial-agg.html
  - https://www.postgresql.org/docs/18/functions-aggregate.html
  - https://www.postgresql.org/docs/18/sql-expressions.html
---
## Por qué importa

Dirección decide a quién contratar con una tabla: visitas y duración media por pueblo. Si la consulta cuenta una fila de más o trata un dato ausente como cero, la decisión sale mal y nadie ve un error.

## Idea central

`GROUP BY` reúne las filas que comparten un valor y devuelve **una por grupo**. Las demás columnas tienen que pasar por una función que las resuma:

```sql
SELECT town,
       count(*)                                    AS visits,
       count(ends_at)                              AS finished,
       count(*) FILTER (WHERE result = 'NOT_HOME') AS not_home,
       avg(ends_at - starts_at)                    AS average
FROM visits
WHERE starts_at >= '2026-10-01' AND starts_at < '2026-11-01'
GROUP BY town
HAVING count(*) >= 10
ORDER BY visits DESC, town;
```

- `count(*)` cuenta **filas**. `count(columna)` cuenta las que **no son nulas**.
- `avg`, `sum` y `min` ignoran los nulos. Una visita sin terminar no cuenta como duración cero, y eso suele ser lo que quieres.
- `FILTER` aplica una condición a una sola cuenta.
- `WHERE` filtra filas **antes** de agrupar y `HAVING`, grupos **después**.

**¿Media o mediana?** Nueve visitas de 20 minutos y una de 10 horas dan 78 minutos de media. No describe ninguna. La mediana, 20, sí:

```sql
percentile_cont(0.5) WITHIN GROUP (ORDER BY minutes)
```

Una resta de fechas da un `interval`. Para tener minutos: `extract(epoch FROM ends_at - starts_at) / 60`.

## Error típico

Contar después de un `LEFT JOIN` con `count(*)`. Un técnico sin visitas tiene una fila, con nulos, y sale con **1** en lugar de 0. Cuenta una columna de la derecha que nunca sea nula: `count(v.id)`.

Las IA fallan mucho al juntar dos tablas «hijas» a la vez. Si una visita tiene 3 piezas y 2 llamadas, salen 6 filas, y `sum(part_price)` da el doble. Resume cada tabla por separado y junta los resúmenes. Para detectarlo, prueba con datos que puedas calcular a mano.

## Fuentes

- [PostgreSQL: Aggregate Functions (tutorial)](https://www.postgresql.org/docs/18/tutorial-agg.html)
- [PostgreSQL: Aggregate Functions](https://www.postgresql.org/docs/18/functions-aggregate.html)
- [PostgreSQL: Value Expressions](https://www.postgresql.org/docs/18/sql-expressions.html)
