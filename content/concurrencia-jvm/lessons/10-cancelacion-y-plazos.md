---
id: cancelacion-y-plazos
title: "Plazos, cancelación e interrupciones"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html#interrupt()
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Future.html#cancel(boolean)
---
## Por qué importa

Un servicio externo deja de contestar. No da error: simplemente, no responde. Cada petición tuya se queda esperando, se acumulan y a los pocos minutos toda tu aplicación está parada por culpa de algo que ni siquiera es tuyo.

## Idea central

**Toda espera necesita un plazo**, y cuando se cumple hay que **parar el trabajo**, no solo dejar de mirarlo.

Java no puede matar un hilo. Solo puede **pedirle** que pare: `thread.interrupt()` pone una marca. Si el hilo está dormido, esperando un permiso o en una cola, despierta con `InterruptedException`. Si está calculando, no pasa nada hasta que él mire la marca con `Thread.interrupted()`.

```java
var forecast = executor.submit(() -> weather.forTown(town));
try {
    return forecast.get(2, TimeUnit.SECONDS);
} catch (TimeoutException e) {
    forecast.cancel(true);          // interrumpe el hilo de la tarea
    return Forecast.UNKNOWN;
}
```

Mejor aún es que la biblioteca tenga su plazo: el cliente HTTP de Java, por ejemplo, admite uno para conectar y otro para la respuesta. Úsalo cuando exista.

**Cuando te interrumpen a ti.** `InterruptedException` no es un fallo: alguien ya no quiere tu resultado. Hay dos respuestas buenas:

1. **Dejarla pasar,** con `throws InterruptedException`. Es lo normal.
2. Si la firma no lo permite, como en un `Runnable`, **volver a poner la marca** y salir:

```java
catch (InterruptedException e) {
    Thread.currentThread().interrupt();
    return;
}
```

Al lanzarse la excepción, la marca se borra. Si la atrapas y sigues, quien pidió parar cree que lo has hecho.

**Recoge lo que has lanzado.** Si tu método reparte trabajo en tres tareas y se va antes de tiempo, por un fallo, un plazo o una interrupción, las tareas siguen solas. Cancélalas en un `finally`. Cancelar una que ya ha terminado no hace nada.

**Y no dejes nada a medias.** Lo que cambia datos, al final y de una vez: si te paran antes, no ha pasado nada.

**¿Desde cuándo cuenta el plazo?** Decídelo. «2 segundos desde que empieza la llamada» y «2 segundos desde que llega la petición» son promesas distintas si antes hay que esperar turno.

## Error típico

```java
} catch (InterruptedException e) {
    log.warn("interrupted");        // y el bucle continúa
}
```

Ese hilo ya no se puede parar y la aplicación tarda en cerrarse hasta que alguien la mata. Es lo que escribe casi cualquier IA para que compile.

La otra versión es `catch (Exception e)`: también atrapa `InterruptedException` sin que lo veas.

## Fuentes

- [Java SE 25: interrumpir un hilo](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html#interrupt())
- [Java SE 25: cancelar un Future](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Future.html#cancel(boolean))
