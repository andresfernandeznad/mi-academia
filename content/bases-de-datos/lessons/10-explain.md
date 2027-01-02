---
id: explain
title: "EXPLAIN: ver cómo busca"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/using-explain.html
  - https://www.postgresql.org/docs/18/sql-explain.html
  - https://www.postgresql.org/docs/18/planner-stats.html
---
## Por qué importa

Has creado un índice y la consulta sigue lenta. ¿No lo usa? ¿Lo usa y no basta? Sin ver el plan solo puedes probar cosas al azar. Con el plan, la respuesta suele estar en dos líneas.

## Idea central

El **planificador** compara varias formas de resolver tu consulta y elige la que estima más barata. `EXPLAIN` enseña la elegida. `EXPLAIN (ANALYZE, BUFFERS)` además **la ejecuta** y dice lo que ha pasado. Este es un plan real, recortado, de una tabla de 200.000 filas:

```text
Limit (actual time=0.082..0.606 rows=20.00 loops=1)
  Buffers: shared hit=144 read=23
  -> Index Scan Backward using t2 on tickets
       Index Cond: (town = 'Villanueva')
       Filter: (status <> 'CLOSED')
       Rows Removed by Filter: 2780
```

Se lee **de dentro hacia fuera**: las líneas con más sangría se ejecutan antes. Fíjate en cuatro cosas:

1. **Cómo llega a las filas.** `Seq Scan` lee la tabla entera; `Index Scan` usa un índice y va a la tabla; `Index Only Scan` responde con el índice. `Seq Scan` no es malo en una tabla pequeña o si necesitas casi todas las filas.
2. **`Index Cond` o `Filter`.** Lo primero es lo que el índice se ahorra. Lo segundo se lee y se tira: aquí, 2.780 filas para quedarse con 20.
3. **`Buffers`.** Bloques de 8 kB leídos: 167. Compara esto antes que los milisegundos, que cambian según la máquina y lo que ya esté en memoria.
4. **Filas estimadas frente a reales.** Cada nodo trae las dos. Si difieren mucho, el planificador elige a ciegas. Sus datos salen de las estadísticas que recoge `ANALYZE`; normalmente se actualizan solas, pero tras una carga grande conviene lanzarlo a mano.

Aquí la consulta ya venía señalada. Cómo se encuentra cuál mirar cuando solo te dicen «va lento» está en «De «va lento» a la consulta culpable».

## Error típico

Medir con 50 filas de prueba. PostgreSQL leerá la tabla entera, porque cabe en un bloque, y creerás que el índice no funciona. Prueba con un volumen parecido al real.

`ANALYZE` ejecuta la orden de verdad. `EXPLAIN ANALYZE DELETE …` **borra**. Hazlo dentro de `BEGIN` y `ROLLBACK`.

Si das un plan a una IA, dale el texto completo y el `CREATE TABLE`. Sin eso propone índices razonables para una tabla inventada. Después, comprueba tú los bloques antes y después.

## Fuentes

- [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/18/using-explain.html)
- [PostgreSQL: EXPLAIN](https://www.postgresql.org/docs/18/sql-explain.html)
- [PostgreSQL: Statistics Used by the Planner](https://www.postgresql.org/docs/18/planner-stats.html)
