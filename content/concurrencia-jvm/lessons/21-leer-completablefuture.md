---
id: leer-completablefuture
title: "Leer CompletableFuture en código ajeno"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CompletableFuture.html
outside:
  open: "La guía del taller «La aplicación que se atasca», en tu ordenador."
  how: "Objetivo «Un precio aunque falte uno». Puedes resolverlo con o sin `CompletableFuture`."
  learn: "A seguir una cadena ajena, sus errores y sus plazos."
  workshop: true
---
## Por qué importa

Con hilos virtuales, tú escribirás pocos. Pero el código de los últimos diez años está lleno: cadenas de `thenApply`, `thenCompose` y `exceptionally` en las que cuesta saber qué hilo hace qué y dónde acaba un error. Te tocará leerlas, y corregirlas.

## Idea central

**Lo que verás, traducido:**

| Método | En una frase |
| --- | --- |
| `supplyAsync(tarea, ejecutor)` | Lanza esto en otro hilo |
| `thenApply(f)` | Cuando esté, transforma el resultado |
| `thenCompose(f)` | Lo mismo, si `f` devuelve otro `CompletableFuture` |
| `thenCombine(otro, f)` | Cuando estén los dos, júntalos |
| `allOf(a, b, c)` | Cuando estén todos. **No trae los resultados:** pídelos después uno a uno |
| `exceptionally(f)` | Si algo de antes falló, usa esto en su lugar |
| `handle(f)` | Con el resultado o con el error, lo que haya |
| `whenComplete(f)` | Mira el final sin cambiarlo. Para el log |

El patrón más común, pedir varias cosas a la vez:

```java
var all = technicians.stream()
        .map(t -> CompletableFuture.supplyAsync(() -> agenda.of(t), executor))
        .toList();
return all.stream().map(CompletableFuture::join).toList();
```

Las dos tuberías son a propósito. En una sola, cada elemento se lanzaría y se esperaría antes de pasar al siguiente: en fila.

**Los errores viajan envueltos.** `join()` lanza `CompletionException` y `get()`, `ExecutionException`. El tuyo está en `getCause()`. En `exceptionally` llega unas veces envuelto y otras no, según los pasos que haya en medio. No preguntes por el tuyo sin desenvolverlo antes:

```java
.exceptionally(error -> {
    var cause = error instanceof CompletionException ? error.getCause() : error;
    …
})
```

**Un fallo se salta todos los pasos** hasta el primer `exceptionally` o `handle`. Por eso importa **dónde** está: al final, cubre la cadena entera; en medio, solo lo de antes.

**Los plazos:**

| | Si no llega a tiempo |
| --- | --- |
| `orTimeout(2, SECONDS)` | Termina con un `TimeoutException` |
| `completeOnTimeout(valor, 2, SECONDS)` | Termina con ese valor |

Ninguno **para la tarea**: sigue ocupando su hilo y su permiso. Y `cancel(true)` tampoco la interrumpe. Si esperas a otro sistema, el plazo de verdad está en el cliente HTTP. Para poder interrumpir, lo que te sirve es el `Future` de `executor.submit`, con `cancel(true)`.

**Un plazo para todo, no uno por cada uno.** Tres esperas de 2 segundos en fila son 6. Calcula la hora límite una vez y da a cada espera lo que **quede**.

**¿En qué hilo?** `supplyAsync` sin ejecutor usa el grupo común, con más o menos tantos hilos como procesadores: sirve para calcular, no para esperar. Un `thenApply` se ejecuta en el hilo que completó el paso anterior, o en el tuyo si ya estaba. Así que nada lento ahí, y nada que dependa de un `ThreadLocal`.

**¿Lo cambio?** Si funciona y tiene tests, no. Si hay que tocarlo, con Java 21 o posterior suele quedar más claro con un ejecutor de hilos virtuales, `submit` y `get`. Cambia una cadena entera cada vez, con un test de cada final: bien, con error y fuera de plazo.

## Error típico

Poner `.exceptionally(error -> null)` para que «no rompa». El `null` viaja por la cadena y revienta tres clases más allá, sin rastro de la causa. O no revienta, y la pantalla enseña una agenda vacía a quien tiene ocho visitas.

Las IA encadenan muy bien y prueban muy poco: casi siempre falta el ejecutor en `supplyAsync` y el plazo. Es lo primero que se mira al revisar.

## Fuentes

- [Java SE 25: CompletableFuture](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
