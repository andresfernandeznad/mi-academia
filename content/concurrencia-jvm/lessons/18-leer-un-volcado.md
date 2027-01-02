---
id: leer-un-volcado
title: "Parada y sin interbloqueo: leer un volcado"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html
  - https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html
outside:
  open: "La guía del taller «La aplicación que se atasca», en tu ordenador."
  how: "Objetivo «Los precios no salen nunca». Guarda los tres volcados antes de tocar nada."
  learn: "A encontrar en un volcado quién retiene a los demás."
  workshop: true
---
## Por qué importa

En [Cuando todo se para](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/deadlocks) el JDK te decía al final quién bloqueaba a quién. En la mayoría de las paradas reales no dice nada: no hay interbloqueo de cerrojos. Tienes 180 hilos, 4.000 líneas y una aplicación que no contesta. La respuesta está ahí, y se encuentra en cinco minutos si sabes qué ignorar.

## Idea central

**1. Guarda tres volcados,** con diez segundos entre uno y otro:

```bash
for i in 1 2 3; do jcmd 12345 Thread.print > hilos-$i.txt; sleep 10; done
```

Uno es una foto: un hilo puede estar ahí por casualidad. Lo que está **igual en los tres** es lo que no avanza.

**2. Ignora lo que siempre está.** Los hilos del compilador y del recolector, y los de un grupo **sin trabajo**, que se reconocen porque su pila acaba en coger una tarea:

```text
"pool-3-thread-2" … waiting on condition
   java.lang.Thread.State: WAITING (parking)
    at jdk.internal.misc.Unsafe.park
    …
    at java.util.concurrent.LinkedBlockingQueue.take
    at java.util.concurrent.ThreadPoolExecutor.getTask
```

`getTask` es «espero a que me den algo». Está sano.

**3. Busca vuestro paquete y cuenta.** ¿En qué línea vuestra hay más hilos?

```bash
grep -A25 '^"' hilos-1.txt | grep 'at es.agenda' | sort | uniq -c | sort -rn | head
```

Si un hilo no sale, puede que su pila tenga más de 25 líneas: sube el número.

**4. Mira qué hay justo encima de esa línea.** Dice qué esperan:

| Encima de vuestra línea | Esperan | La siguiente pregunta |
| --- | --- | --- |
| `SocketDispatcher.read`, o el cliente HTTP (`JdkClientHttpRequest`, aunque encima ponga `CompletableFuture.get`) | A otro sistema, o a la base de datos | ¿Tiene plazo esa llamada? |
| `HikariPool.getConnection` | Una conexión del grupo | ¿Qué hilos las tienen y qué hacen? |
| `Semaphore.acquire` | Un permiso | ¿Quién no lo ha devuelto? |
| `FutureTask.get`, `CompletableFuture.join` | El resultado de otra tarea | ¿Quién tendría que hacerla? |
| `waiting to lock <0x…>` | Un cerrojo | Busca `locked <0x…>` con el mismo número |

**5. Sigue la cadena hasta quien no espera a nadie vuestro.** Los hilos de Tomcat (`http-nio-8080-exec-…`) esperan un `Future`; ¿en qué hilos se ejecuta eso?; ¿qué hacen ellos? La causa está al **final** de la cadena. Los que más se ven, al principio, son las víctimas.

Cuatro dibujos habituales:

- **Todos esperan fuera.** La cadena acaba en una llamada a otro sistema. Falta un plazo.
- **Todos esperan una conexión,** y quien las tiene está en otra cosa. Es lo de [Se queda colgada](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/conexiones-agotadas).
- **La cadena vuelve al principio.** Los que esperan y los que tendrían que hacer el trabajo son **los mismos hilos**. No falta ningún plazo: falta alguien libre. Esas tareas siguen en la cola, así que no salen en el volcado. Lo que las delata es lo que **no** ves: a nadie haciéndolas.
- **Nadie espera y todo va lento.** Están `RUNNABLE`, en vuestro código. Es cálculo: [El procesador al 100 %](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/procesador-al-maximo).

**¿Y con hilos virtuales?** `Thread.print` no los enseña. Usa `jcmd 12345 Thread.dump_to_file -format=json hilos.json`: salen agrupados por ejecutor. En Java 25 también dice qué espera cada uno: `parkBlocker` y `blockedOn`.

**Ponles nombre.** `pool-3-thread-2` no dice nada. Con `Thread.ofPlatform().name("reports-", 0).factory()`, pasado al crear el ejecutor, el volcado se lee solo.

## Error típico

Ver 150 hilos en `WAITING` y dar por hecho que ese es el problema. Lo normal es que casi todos estén así. Importa dónde esperan, no cuántos.

El arreglo que proponen las IA ante un grupo lleno es hacerlo más grande. Si la cadena vuelve al principio, con el doble de hilos hace falta el doble de gente para atascarlo. Ocurrirá igual, el día de más trabajo.

## Fuentes

- [Java SE 25: jcmd](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html)
- [Java SE 25: herramientas de diagnóstico](https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html)
