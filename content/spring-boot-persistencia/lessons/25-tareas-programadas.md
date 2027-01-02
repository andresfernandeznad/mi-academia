---
id: tareas-programadas
title: "El trabajo de cada noche"
minutes: 9
sources:
  - https://docs.spring.io/spring-framework/reference/integration/scheduling.html
  - https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «Los pedidos que nadie confirma». Prueba el método con dos hilos a la vez."
  learn: "A escribir un trabajo programado que se puede repetir, solapar y vigilar."
  workshop: true
---
## Por qué importa

Cada tarde, a las 19:00, la agenda recuerda por SMS las visitas del día siguiente. Programarlo son dos anotaciones. Que no mande dos mensajes, que alguien se entere si falla y que se pueda repetir sin miedo es lo que cuesta.

## Idea central

```java
@Component
class RemindTomorrow {

    @Scheduled(cron = "0 0 19 * * *", zone = "Atlantic/Canary")
    public void run() { … }
}
```

Y `@EnableScheduling` en una clase de configuración.

**El `cron` tiene seis campos:** segundo, minuto, hora, día, mes y día de la semana. El de Linux tiene cinco: uno copiado de ahí no sirve.

**Di la zona.** Sin `zone` se usa la del servidor, que suele ser UTC. En invierno acierta en Canarias y en verano va una hora tarde. Evita también las horas que el cambio de hora se salta o repite en tu zona.

**Otras dos formas.** `fixedDelay` cuenta desde que **termina** la anterior; `fixedRate`, desde que empezó. Para «cada minuto mira si hay algo», `fixedDelay`.

**Por defecto hay un solo hilo para todas.** Si una se queda colgada, las demás no se ejecutan. Ponle plazo a lo que esperan y, si son varias, sube `spring.task.scheduling.pool.size`.

**Hay más de una copia de la aplicación.** Cada una tiene su reloj, y las dos mandarán el recordatorio a las 19:00. «Comprobar y después marcar» no basta: las dos comprueban antes de que ninguna marque. Hace falta que **sea la base de datos quien reparta**:

- **Reclamar con un `UPDATE` condicionado.** `UPDATE … SET reminded_at = now() WHERE reminded_at IS NULL AND … RETURNING id`. La segunda espera a la primera, vuelve a mirar la condición y ya no encuentra la fila. Cada copia trabaja solo con lo que su sentencia ha devuelto.
- **Repartir por lotes,** con `FOR UPDATE SKIP LOCKED`, si cada elemento tarda. Está en [Repartir trabajo](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/repartir-trabajo).
- **Que solo entre una:** `pg_try_advisory_xact_lock(42)` da `true` a la primera y `false` a las demás mientras dure su transacción. Ojo: si la primera acaba antes de que la otra empiece, entrarán las dos. Sirve para no solaparse, no para no repetir.

La primera es la más simple y además arregla el caso siguiente.

**Tiene que poder repetirse.** Se cortará a la mitad, o alguien la lanzará a mano. Si el `where` describe lo que **falta por hacer**, repetir es seguro. Y mira hacia atrás por estado, no por fecha: «las que no se han avisado», no «las de ayer». Si una noche no se ejecuta, la siguiente lo recoge.

**Que se note si falla.** Una excepción en una tarea no la ve nadie: Spring la escribe en el log y espera a la próxima. Registra al terminar cuántas ha tratado y cuánto ha tardado. Peor que un error es una tarea que lleva tres semanas sin ejecutarse: guarda la última vez que acabó bien y alerta si es antigua.

**Cómo probarla.** No esperes a las 19:00. El método es normal: se llama desde el test, con un `Clock` fijo. Con dos hilos a la vez compruebas que no se repite. Y el `cron` se puede preguntar:

```java
var next = CronExpression.parse("0 0 19 * * *")
        .next(ZonedDateTime.of(2027, 7, 1, 0, 0, 0, 0, ZoneId.of("Atlantic/Canary")));
```

## Error típico

Escribir toda la lógica en el método anotado, con `Instant.now()` dentro. No se puede probar otro día que no sea hoy. Separa: el `Clock` llega por el constructor y el método devuelve cuántas ha tratado.

Pregunta a una IA cómo evitar que se ejecute dos veces y te propondrá una librería como ShedLock. Es buena, y a menudo basta con un `UPDATE` bien escrito. Lo que no vale es un `boolean running` en la clase: cada copia tiene el suyo.

## Fuentes

- [Spring Framework: Task Execution and Scheduling](https://docs.spring.io/spring-framework/reference/integration/scheduling.html)
- [Spring Boot: Task Execution and Scheduling](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html)
