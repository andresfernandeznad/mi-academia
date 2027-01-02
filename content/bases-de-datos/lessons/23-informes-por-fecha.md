---
id: informes-por-fecha
title: "Informes por día y por mes"
minutes: 8
sources:
  - https://www.postgresql.org/docs/18/functions-datetime.html
  - https://www.postgresql.org/docs/18/functions-srf.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Escribe los tests del informe anual, con resultados calculados a mano, antes que la consulta."
  learn: "A hacer informes que cuadran en los bordes del mes y en los meses vacíos."
  workshop: true
---
## Por qué importa

«En el informe de octubre sale una consulta que hice ya en noviembre, media hora después de medianoche». El dato está guardado y la suma es correcta. Lo que está mal es qué se entiende por octubre.

## Idea central

**¿De qué día es un instante?** Depende del sitio. Las 23:30 UTC del 31 de octubre son las 00:30 del 1 de noviembre en Madrid. Si el servidor trabaja en UTC, `date_trunc('month', momento)` la cuenta en octubre. Di siempre de qué zona son los días:

```sql
date_trunc('month', momento AT TIME ZONE 'Europe/Madrid')
```

`AT TIME ZONE` hace dos cosas opuestas según lo que reciba:

- con un `timestamptz`, da la hora que marca el reloj de ese sitio, sin zona;
- con un `timestamp` sin zona, lo toma como hora de ese sitio y da el instante.

La segunda sirve para **los límites del filtro**:

```sql
WHERE momento >= timestamp '2026-10-01' AT TIME ZONE 'Europe/Madrid'
  AND momento <  timestamp '2026-11-01' AT TIME ZONE 'Europe/Madrid'
```

Así la columna queda sola y puede usar su índice. Con `date_trunc(…, momento) = …`, no. Usa el nombre de la ciudad y no `+01`: el horario de verano lo cambia.

**Los días sin nada no salen.** `GROUP BY` solo crea grupos donde hay filas. Si el informe debe enseñar un cero, hay que fabricar el calendario y unirlo:

```sql
WITH dias AS (
  SELECT dia::date FROM generate_series('2026-10-01'::date, '2026-10-31', interval '1 day') AS dia
)
SELECT d.dia, count(c.num) AS citas, coalesce(sum(c.precio), 0) AS total
FROM dias d
LEFT JOIN cit c ON (c.momento AT TIME ZONE 'Europe/Madrid')::date = d.dia
               AND c.est <> 9
GROUP BY d.dia
ORDER BY d.dia;
```

Tres detalles que fallan a menudo:

- `count(c.num)` cuenta citas. `count(*)` contaría 1 en un día vacío.
- `sum` de nada es `NULL`, no 0: de ahí `coalesce`.
- El filtro de las citas va **en el `ON`**. En el `WHERE` quitaría los días vacíos, porque allí `c.est` es nulo.

Para sumar solo algunas filas del grupo: `count(c.num) FILTER (WHERE c.est = 3)`.

**Acumulados y comparaciones** se hacen con funciones de ventana **sobre** el resultado agrupado:

```sql
sum(total) OVER (ORDER BY dia)        -- lo que va sumado hasta ese día
total - lag(total) OVER (ORDER BY dia) -- diferencia con el día anterior
```

Se pueden escribir en la misma consulta, `sum(sum(precio)) OVER (…)`, pero una `WITH` con lo agrupado y otra con la ventana se lee mejor.

**Porcentajes.** Dividir entre cero es un error que tumba el informe entero. `nullif` lo convierte en nulo: `100.0 * faltas / nullif(citas, 0)`. Y `100.0`, con decimales: dos enteros se dividen sin decimales.

**Para comprobarlo,** pocas filas y elegidas con mala idea: una a las 00:30 del día 1, hora de Madrid, que en UTC todavía es el mes anterior, una en un mes vacío, una anulada con un importe enorme. Calcula el resultado en papel **antes** de ejecutar.

## Error típico

Comparar contra otra consulta tuya. Si las dos tienen la zona mal, coinciden. El resultado esperado sale de contar a mano.

Las IA usan `to_char(momento, 'YYYY-MM')` o `EXTRACT(MONTH …)` sobre la columna tal cual: funciona en todos tus tests, hechos a mediodía y a mitad de mes. Y suelen olvidarse de los meses vacíos, porque con los datos de ejemplo no hay ninguno.

## Fuentes

- [PostgreSQL: fechas y horas](https://www.postgresql.org/docs/18/functions-datetime.html)
- [PostgreSQL: generate_series](https://www.postgresql.org/docs/18/functions-srf.html)
