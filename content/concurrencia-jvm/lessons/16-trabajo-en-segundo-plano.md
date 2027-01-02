---
id: trabajo-en-segundo-plano
title: "Trabajo en segundo plano con Spring"
minutes: 10
sources:
  - https://docs.spring.io/spring-framework/reference/integration/scheduling.html
  - https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html
outside:
  open: "La guía del taller «La aplicación que se atasca», en tu ordenador."
  how: "Objetivos «El panel que no se mueve», «El fichero de los lunes» y «Avisos que se pierden sin dejar rastro»."
  learn: "A mandar trabajo a segundo plano con un tope, con fallos visibles y con un final ordenado."
  workshop: true
---
## Por qué importa

Al cerrar una visita se genera un parte en PDF. Tarda tres segundos y el técnico no tiene por qué esperarlos. Mandarlo «a segundo plano» es una anotación. Saber cuántos caben, qué pasa si falla uno y qué se pierde al apagar es el trabajo de verdad.

## Idea central

```java
@Async
public void writeReport(UUID visitId) { … }
```

Con `@EnableAsync` en la configuración, quien llama sigue de inmediato y otro hilo hace el trabajo. Es un proxy, como `@Transactional`: **llamado desde la misma clase, no hace nada especial** y se ejecuta ahí mismo.

**Quién lo ejecuta.** Spring Boot crea un ejecutor con 8 hilos y una cola **sin límite**. Sin límite quiere decir que nunca dice que no: si entran 50 partes por segundo y salen 10, la cola crece hasta acabar con la memoria. Ponle un tope:

```properties
spring.task.execution.pool.core-size=4
spring.task.execution.pool.max-size=4
spring.task.execution.pool.queue-capacity=500
```

Un detalle que confunde a casi todo el mundo: el ejecutor pasa de `core-size` a `max-size` **solo cuando la cola está llena**. Con la cola sin límite, `max-size` no se usa nunca.

**Cuando no cabe uno más,** la llamada lanza `TaskRejectedException`. Decide qué significa: un `503` para quien lo pidió, o hacerlo más despacio en el mismo hilo. Y cuidado con las operaciones de muchos: si rechaza en el elemento 300 de 1.000, ya has hecho 299. Si tiene que ser todo o nada, **comprueba antes que caben todos**.

**Qué se guarda en la cola.** Cada tarea pendiente retiene sus parámetros. Mil tareas con un identificador no ocupan nada; mil con un PDF de 2 MB son 2 GB. Pasa lo mínimo para hacer el trabajo, y lo pesado se calcula dentro.

**Qué pasa si falla:**

| El método devuelve | La excepción |
| --- | --- |
| `void` | Sale en el log, sin más datos que la traza |
| `Future` o `CompletableFuture` | Se queda dentro. **Si nadie lo mira, no sale en ningún sitio** |

En los dos casos, quien lo pidió ya se ha ido. Atrápala dentro del método, apunta **de qué visita era** y deja un estado que se pueda consultar: pendiente, hecho o fallido.

**Trabajo que se repite.** En Spring, `@Scheduled`, que se ve en [El trabajo de cada noche](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/tareas-programadas). En código más antiguo verás un `ScheduledExecutorService`. Se parecen y se distinguen en algo importante:

| | Si una vuelta lanza una excepción |
| --- | --- |
| `@Scheduled` | La apunta en el log y sigue con la siguiente |
| `scheduleAtFixedRate` del JDK | **No hay más vueltas**, y no lo dice |

En los dos, dentro de una vuelta que recorre muchos elementos, decide si el fallo de uno debe parar a los demás. Casi nunca.

**Al apagar,** Spring Boot deja de aceptar trabajo y espera a lo pendiente un máximo de 30 segundos (`spring.lifecycle.timeout-per-shutdown-phase`). Esa espera la hace el ejecutor de siempre: si cambias de ejecutor, compruébalo otra vez. Lo que no quepa en ese plazo **se pierde**, porque la cola está en memoria. También se pierde todo si el proceso muere de golpe. Lo que no se puede perder se apunta antes en la base de datos.

**¿Cuándo no usar `@Async`?** Cuando quien llama necesita el resultado, o cuando solo querías que la petición fuera más rápida y el trabajo es lento por otra cosa.

## Error típico

Poner `@Async` para que «no moleste» y no volver a pensar en ello. Meses después nadie sabe cuántos partes no se hicieron. Antes de mandar algo a segundo plano, contesta: ¿cuántos caben?, ¿cómo me entero si falla?, ¿qué pasa si se reinicia ahora?

Las IA suelen devolver un `CompletableFuture` «por si acaso» que nadie mira. Es peor que `void`: el error ya ni siquiera sale en el log.

## Fuentes

- [Spring Framework: Task Execution and Scheduling](https://docs.spring.io/spring-framework/reference/integration/scheduling.html)
- [Spring Boot: Task Execution and Scheduling](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html)
- [Java SE 25: ScheduledExecutorService](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html)
