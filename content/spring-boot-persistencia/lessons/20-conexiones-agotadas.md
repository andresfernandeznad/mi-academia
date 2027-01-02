---
id: conexiones-agotadas
title: "Se queda colgada: el grupo de conexiones"
minutes: 10
sources:
  - https://github.com/brettwooldridge/HikariCP#gear-configuration-knobs-baby
  - https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing
  - https://www.postgresql.org/docs/18/monitoring-stats.html#MONITORING-PG-STAT-ACTIVITY-VIEW
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «A las nueve se cuelga». Guarda un volcado de hilos y `pg_stat_activity` mientras está colgada: te los pide el diagnóstico."
  learn: "A demostrar quién tiene las conexiones, en vez de pedir más."
  workshop: true
---
## Por qué importa

La aplicación no falla: no contesta. El procesador está al 3 % y la base de datos, tranquila. De repente, todas las pantallas dan error a la vez, también las que no tienen nada que ver. Es una de las averías más frecuentes en Spring, y la primera reacción suele empeorarla.

## Idea central

**Recuerda el reparto.** HikariCP tiene 10 conexiones. Una petición toma una, la usa y la devuelve. Si están todas fuera, la siguiente espera hasta 30 segundos y después:

```
HikariPool-1 - Connection is not available, request timed out after 30000ms
  (total=10, active=10, idle=0, waiting=37)
```

Ese mensaje lo da **la víctima**, no quien lo causa. La traza apunta a una consulta inocente. La pregunta es: **¿quién tiene las diez y qué está haciendo?**

**Una cuenta rápida.** Si cada petición retiene su conexión 20 ms, diez conexiones dan para 500 peticiones por segundo. Si la retiene 2 segundos, para cinco. No importa cuánto tarda la petición, sino **cuánto tiempo tiene la conexión en la mano**.

**Míralo en la base de datos mientras está colgada:**

```sql
SELECT pid, state, wait_event_type, now() - xact_start AS dura, left(query, 60) AS ultima
FROM pg_stat_activity
WHERE datname = current_database() AND backend_type = 'client backend'
ORDER BY dura DESC NULLS LAST;
```

| Ves | Significa | Arreglo |
| --- | --- | --- |
| `active`, mucho tiempo | Una consulta lenta | Su plan y sus índices |
| `active`, `wait_event_type = Lock` | Espera a otra transacción | `pg_blocking_pids(pid)` dice a cuál |
| `idle in transaction` | Java tiene la transacción abierta y está haciendo otra cosa | Sacar esa cosa de la transacción |
| `idle`, y el grupo lleno | La tomaron y no la devuelven | Ver quién la retiene, abajo |

**Ver quién la retiene, en Java.** Un volcado de hilos dice en qué línea está parado cada uno: `jcmd <pid> Thread.print`. Diez hilos esperando una respuesta de la misma clase es la causa, con nombre y línea. Y esto avisa solo, con la traza de quien la tomó:

```properties
spring.datasource.hikari.leak-detection-threshold=5000
```

Dice «posible fuga» aunque la devuelva más tarde: 5 segundos con ella ya es para mirar.

**Qué la retiene sin que se note:**

- **Algo lento dentro de `@Transactional`:** llamar a otro sistema, generar un PDF, mandar un correo.
- **Open-in-view.** Con `spring.jpa.open-in-view=true`, que es el valor por defecto, la conexión que usó la petición puede no volver hasta que se envía la respuesta, **aunque la transacción ya haya terminado**. Sacar la llamada lenta del método transaccional no basta si sigue en la misma petición.
- **`REQUIRES_NEW`.** Pide una segunda conexión sin soltar la primera. Diez peticiones a la vez, con una cada una y esperando otra, se bloquean entre ellas hasta que vence el plazo, y entonces fallan todas.

**Ponle plazo a todo lo que espera.** Una llamada sin plazo es una avería que solo necesita que el otro tenga un mal día:

| Espera | Plazo |
| --- | --- |
| Otro sistema, conectar y leer | `spring.http.clients.connect-timeout` y `spring.http.clients.read-timeout`, o los del cliente |
| Una transacción | `@Transactional(timeout = 5)`, en segundos |
| Un bloqueo en PostgreSQL | `SET LOCAL lock_timeout = '2s'` |
| Una conexión del grupo | `spring.datasource.hikari.connection-timeout` |

La primera es la que más se olvida. La última, más corta, hace que fallen antes: no arregla la causa, pero evita media hora de pantallas congeladas.

## Error típico

Subir `maximum-pool-size` a 100. A veces aplaza el problema unos días, y luego se agotan las 100. Además, PostgreSQL admite por defecto 100 conexiones **entre todos**: con dos copias de la aplicación, la segunda ya no arranca. Con consultas rápidas, 10 suelen sobrar; HikariCP recomienda grupos pequeños.

Cuándo sí tiene sentido subirlo: cuando has medido que las conexiones se usan de verdad, no que esperan, y a la base de datos le sobra capacidad.

## Fuentes

- [HikariCP: configuración](https://github.com/brettwooldridge/HikariCP#gear-configuration-knobs-baby)
- [HikariCP: About Pool Sizing](https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing)
- [PostgreSQL: pg_stat_activity](https://www.postgresql.org/docs/18/monitoring-stats.html#MONITORING-PG-STAT-ACTIVITY-VIEW)
