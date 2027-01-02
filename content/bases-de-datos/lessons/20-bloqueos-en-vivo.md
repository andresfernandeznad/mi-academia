---
id: bloqueos-en-vivo
title: "Quién bloquea a quién"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/monitoring-stats.html#MONITORING-PG-STAT-ACTIVITY-VIEW
  - https://www.postgresql.org/docs/18/explicit-locking.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Provoca el atasco y los interbloqueos del taller, encuentra la raíz y corrige el orden de los traspasos."
  learn: "A diagnosticar una aplicación parada sin reiniciar nada."
  workshop: true
---
## Por qué importa

La aplicación no responde. El procesador de la base está al 2 %, no hay consultas pesadas y reiniciar el servidor web no ayuda. Cuando nada trabaja y todo espera, alguien tiene algo cogido.

## Idea central

**Cada conexión es una sesión,** y `pg_stat_activity` tiene una fila por cada una. Añade a quién espera:

```sql
SELECT pid, application_name, state, wait_event_type,
       pg_blocking_pids(pid) AS bloqueada_por,
       now() - xact_start AS transaccion,
       left(query, 60) AS consulta
FROM pg_stat_activity
WHERE datname = current_database()
ORDER BY xact_start;
```

Cómo se lee:

- `wait_event_type = 'Lock'`: está parada, esperando a otra.
- `bloqueada_por`: los números de sesión (`pid`) que la tienen parada.
- **Sigue la cadena** hasta una que bloquea y no está bloqueada por nadie. Esa es la raíz. Las de en medio son víctimas, aunque también bloqueen.

Un ejemplo con tres filas: la 310 está bloqueada por la 305; la 305, por la 298; y la 298, por nadie. Terminar la 305 no arregla nada.

Si ves `<insufficient privilege>`, a tu usuario le faltan los roles `pg_monitor`, para mirar, y `pg_signal_backend`, para terminar sesiones. Se piden a quien administra la base.

**La raíz suele estar `idle in transaction`:** hizo `BEGIN`, tocó filas y no ha terminado. Su columna `query` enseña lo **último** que ejecutó, que puede no ser lo que bloquea. Causas habituales: un programa que llama a otra web con la transacción abierta, alguien que dejó `psql` abierto al irse a comer, o un fallo que se saltó el `ROLLBACK`.

**Un `SELECT` también puede quedarse parado.** Leer no choca con escribir. Pero un `ALTER TABLE` necesita la tabla para él solo y espera su turno, y **los que llegan después hacen cola detrás**, también los que solo leen.

**Liberar:**

| Orden | Qué hace |
| --- | --- |
| `pg_cancel_backend(pid)` | Cancela la consulta en marcha. La conexión sigue |
| `pg_terminate_backend(pid)` | Cierra la conexión. Su transacción se deshace |

A una sesión parada en `idle in transaction` no hay consulta que cancelarle: hay que terminarla. Antes, mira qué es, `application_name` y desde cuándo, y avisa si tiene dueño: **lo que no había confirmado se pierde**. Y apunta los datos antes de tocar, o no sabrás por qué pasó.

**Para que no se repita,** hay límites que se ponen por usuario o por sesión:

- `lock_timeout`: cuánto espera un bloqueo antes de rendirse;
- `statement_timeout`: cuánto puede durar una orden;
- `idle_in_transaction_session_timeout`: cuánto puede estar una transacción abierta sin hacer nada.

**Un interbloqueo se ve en el registro,** no en vivo: PostgreSQL lo rompe solo en un segundo, cancelando a una de las dos.

```text
ERROR:  deadlock detected
DETAIL:  Process 412 waits for ShareLock on transaction 9001; blocked by process 415.
         Process 415 waits for ShareLock on transaction 9000; blocked by process 412.
         Process 412: UPDATE sala SET libres = libres - 1 WHERE id = 7
         Process 415: UPDATE sala SET libres = libres - 1 WHERE id = 3
CONTEXT: while updating tuple (0,7) in relation "sala"
```

Las órdenes que enseña son las **segundas** de cada transacción, las que se cruzaron. Busca la primera en el código: cada una cogió antes la fila que la otra pide. El arreglo es que las dos cojan **todas sus filas en el mismo orden**, como en la lección de repartir trabajo. Da igual cuál, mientras sea siempre el mismo.

Repetir la transacción cancelada es una red, no un arreglo: sigue haciendo falta, pero si ocurre a diario hay un orden que corregir.

## Error típico

Reiniciar la base de datos. Funciona, porque cierra todas las sesiones. Y borra las pruebas, tira el trabajo de todo el mundo y deja la causa intacta.

Las IA sugieren terminar «todas las sesiones bloqueadas». Son las víctimas: vuelven a intentarlo y se bloquean otra vez. Pregunta siempre por la que bloquea y no espera a nadie.

## Fuentes

- [PostgreSQL: actividad del servidor](https://www.postgresql.org/docs/18/monitoring-stats.html#MONITORING-PG-STAT-ACTIVITY-VIEW)
- [PostgreSQL: bloqueos](https://www.postgresql.org/docs/18/explicit-locking.html)
