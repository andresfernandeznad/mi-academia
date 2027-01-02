---
id: encontrar-lo-lento
title: "De «va lento» a la consulta culpable"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/pgstatstatements.html
  - https://www.postgresql.org/docs/18/monitoring-stats.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Lanza «laboratorio/carga.sh», encuentra la consulta que más tiempo total consume y quita los índices que repiten trabajo."
  learn: "A pasar de una queja vaga a una consulta concreta, con medidas de antes y después."
  workshop: true
---
## Por qué importa

En la lección de `EXPLAIN` la consulta lenta ya estaba señalada. En el trabajo te dicen «la web va lenta por las mañanas» y la aplicación tiene 400 consultas. Lo primero es saber cuál mirar.

## Idea central

**`pg_stat_statements`** apunta cada consulta que se ejecuta, con los valores cambiados por `$1`, para sumar juntas las que son iguales. Es una extensión que viene con PostgreSQL: hay que cargarla al arrancar (`shared_preload_libraries`) y crearla en la base. En un servicio gestionado suele venir ya activada.

```sql
SELECT calls,
       round(total_exec_time) AS total_ms,
       round(mean_exec_time::numeric, 1) AS media_ms,
       left(query, 80) AS consulta
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

**Ordena por el total, no por la media.** Un ejemplo:

| Consulta | Veces | Media | Total |
| --- | --- | --- | --- |
| Informe de dirección | 2 | 9 s | 18 s |
| Agenda de un médico | 30.000 | 40 ms | 1.200 s |

La segunda parece rápida y ocupa al servidor sesenta veces más. Es la que hace lentas a todas las demás. La media importa cuando la queja es de una pantalla concreta.

**Miles de llamadas muy rápidas** tienen otra causa: la aplicación pide de una en una lo que podría pedir de golpe. No se arregla con un índice, sino en el código.

Las cifras se acumulan desde la última puesta a cero. Para medir un rato: `SELECT pg_stat_statements_reset();`, dejas que trabaje y consultas.

**De la sospechosa al plan.** La consulta viene con `$1`, así que no se puede ejecutar tal cual. Ponle un valor **de verdad y normal**, y lee el plan:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT … WHERE num_med = 17 AND dia >= '2026-04-01';
```

Prueba dos valores: el médico con tres citas y el que tiene 50.000 pueden tener planes distintos. Busca pasos que leen miles de filas para devolver pocas: «Rows Removed by Filter» lo dice.

**Después de arreglar, mide otra vez** con la misma carga. Apunta el antes y el después en bloques leídos (`Buffers`), que no dependen de lo ocupado que esté tu ordenador.

**Los índices que sobran** también frenan: cada `INSERT` los escribe todos. Hay dos sospechas, y ninguna es una prueba:

- **Repetido.** Si existe `(medico, dia)`, uno sobre `(medico)` sobra casi siempre. Una clave primaria o un `UNIQUE` ya son un índice.
- **Sin usar.** `idx_scan = 0` en `pg_stat_user_indexes`. Mira desde cuándo se cuenta, si hay un cierre anual que lo use y si hay réplicas, que llevan su propia cuenta. Un índice `UNIQUE` protege una regla aunque nadie lo lea. Y el que acompaña a una clave foránea se usa al borrar en la otra tabla.

**Buscar por un trozo de texto,** `ILIKE '%gar%'`, no puede usar un índice normal, que ordena por el principio. Para eso está la extensión `pg_trgm` con un índice GIN. En una tabla de mil filas no hace falta nada.

## Error típico

Optimizar lo que más llama la atención. Dos días para bajar el informe de 9 segundos a 3, y la web sigue igual de lenta.

Un agente al que le dices «va lento» añade un índice por cada `WHERE` que ve en el código. No sabe cuántas veces se ejecuta cada consulta ni qué hay en las tablas. Dale las diez primeras filas de `pg_stat_statements` y el plan, y pídele que lo razone.

## Fuentes

- [PostgreSQL: pg_stat_statements](https://www.postgresql.org/docs/18/pgstatstatements.html)
- [PostgreSQL: estadísticas de uso](https://www.postgresql.org/docs/18/monitoring-stats.html)
