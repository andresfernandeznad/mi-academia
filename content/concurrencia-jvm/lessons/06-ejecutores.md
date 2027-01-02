---
id: ejecutores
title: "Ejecutores: quién hace el trabajo"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html
---
## Por qué importa

Cada noche se generan 3.000 partes de trabajo en PDF. Uno detrás de otro tardan una hora; con 3.000 hilos calculando a la vez, el servidor se ahoga. Un ejecutor separa **qué** hay que hacer de **cuántos** lo hacen.

## Idea central

Le das tareas y él las reparte entre sus hilos:

```java
int cores = Runtime.getRuntime().availableProcessors();
try (var executor = Executors.newFixedThreadPool(cores)) {
    for (var visit : visits) executor.submit(() -> reports.write(visit));
}   // close(): no admite más y espera a que terminen
```

**¿Cuántos hilos?** Depende de qué hace la tarea:

- **Calcular** (generar un PDF, comprimir): tantos como procesadores. Más hilos no calculan más rápido, solo se turnan.
- **Esperar** (una API, la base de datos): el hilo está parado casi todo el tiempo, así que caben muchos más. Es el terreno de los hilos virtuales (lección 8).

**La cola.** Si todos están ocupados, la tarea espera en una cola. En `newFixedThreadPool` **no tiene límite**: si llega más trabajo del que sale, crece hasta agotar la memoria, y mientras tanto cada tarea espera más. Para poner un límite, construye tú el `ThreadPoolExecutor`:

```java
new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100),
    new ThreadPoolExecutor.CallerRunsPolicy());
```

Con la cola llena, `CallerRunsPolicy` hace que la tarea la ejecute quien la envía. Así, el que produce se frena solo. Otra opción es rechazarla y decirlo. En Spring esto se configura con propiedades: [Trabajo en segundo plano con Spring](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/trabajo-en-segundo-plano).

**Cerrar.** Hay tres maneras:

| Método | Lo que está en marcha | Lo que espera en la cola |
| --- | --- | --- |
| `shutdown()` | Sigue, y no esperas | También se hará |
| `close()` | Espera a que termine | Espera a que se haga |
| `shutdownNow()` | Le **pide** parar, con una interrupción | No se hará: te lo devuelve |

El ejecutor suele vivir lo mismo que la aplicación. Crear uno por petición y no cerrarlo deja hilos para siempre.

## Error típico

Perder los fallos. Con `submit`, una excepción no sale en el log: se queda guardada en el `Future`. Si nadie llama a `get()`, faltan 40 partes y nadie sabe por qué. En el ejemplo de arriba pasa eso: guarda los `Future` y míralos todos.

Las IA recomiendan `newCachedThreadPool` «porque se ajusta solo». Se ajusta creando un hilo por cada tarea que no encuentra uno libre, sin límite: en un pico, miles.

## Fuentes

- [Java SE 25: ExecutorService](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html)
- [Java SE 25: ThreadPoolExecutor](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)
