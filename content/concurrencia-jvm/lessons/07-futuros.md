---
id: futuros
title: "Esperar resultados: Future y CompletableFuture"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Future.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CompletableFuture.html
---
## Por qué importa

La ficha de una visita junta tres datos: el cliente, las piezas y el tiempo que hará. Cada uno tarda 300 ms. Pedidos en fila, son 900; a la vez, unos 300. Hay que saber pedirlos así y qué hacer cuando uno falla.

## Idea central

Un `Future` es un resultado que todavía no está. **Primero se lanzan todos y después se espera:**

```java
var client = executor.submit(() -> clients.find(id));
var parts = executor.submit(() -> stock.forVisit(id));
return new VisitCard(client.get(), parts.get());
```

Si llamas a `get()` justo después de cada `submit`, vuelves a tenerlos en fila.

`get()` bloquea el hilo y puede salir de tres maneras malas:

| Excepción | Qué significa |
| --- | --- |
| `ExecutionException` | La tarea falló. Su error está en `getCause()` |
| `TimeoutException` | Pasó el plazo de `get(2, SECONDS)`. **La tarea sigue en marcha** |
| `InterruptedException` | Te han pedido que pares a ti, no a la tarea |

Un plazo no cancela nada: eso se hace con `future.cancel(true)`, que interrumpe el hilo de la tarea (lección 10). Si uno falla y ya no quieres los demás, también te toca cancelarlos.

**`CompletableFuture`** encadena pasos sin bloquear un hilo mientras espera:

```java
CompletableFuture.supplyAsync(() -> clients.find(id), executor)
    .thenCombine(CompletableFuture.supplyAsync(() -> stock.forVisit(id), executor), VisitCard::new)
    .exceptionally(error -> VisitCard.unavailable(id));
```

Te lo encontrarás en muchas bibliotecas, y en Angular ya conoces la idea con las promesas. Cómo se leen las cadenas largas está en [Leer CompletableFuture](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/leer-completablefuture). Tiene dos sorpresas: sin el segundo parámetro usa un grupo de hilos **común a toda la aplicación**, y `cancel(true)` **no interrumpe** la tarea: solo marca el resultado como cancelado.

**¿Cuál uso?** Con hilos virtuales, bloquear es barato, y el código de siempre, con `submit` y `get`, se lee y se depura mejor. Reserva `CompletableFuture` para cuando una biblioteca te lo dé o necesites combinar eventos de verdad.

Java trabaja en algo mejor para «lanza varias y, si una falla, para las demás»: la *concurrencia estructurada*, `StructuredTaskScope`. En Java 25 sigue en pruebas y hay que activarla, así que en producción aún no.

## Error típico

`parallelStream()` para llamar a una API. Parece gratis: usa ese mismo grupo común, pensado para calcular, con tantos hilos como procesadores. Unas pocas llamadas lentas dejan esperando a cualquier otra parte que lo use. Es de las primeras ideas que da una IA cuando le pides «más rápido».

También es habitual atrapar `ExecutionException` y devolver una lista vacía. Quien la recibe no distingue «no hay piezas» de «no lo sabemos».

## Fuentes

- [Java SE 25: Future](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Future.html)
- [Java SE 25: CompletableFuture](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
