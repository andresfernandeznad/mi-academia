---
id: visibilidad
title: "Lo que un hilo ve de otro"
minutes: 8
sources:
  - https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.4.5
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility
---
## Por qué importa

Un proceso revisa el stock en bucle hasta que otro hilo pone `running = false`. En tu ordenador se para siempre. En el servidor, a veces, no se para nunca, aunque la variable ya vale `false`. No se ha colado nadie: es que **ese hilo no ve el cambio**.

## Idea central

Leer y escribir en memoria es lento comparado con calcular, así que el procesador guarda copias y el compilador reordena lo que puede. Java promete que **un hilo solo** no lo notará. Entre hilos distintos no promete nada, salvo que lo pidas.

```java
class StockWatcher implements Runnable {
    private boolean running = true;           // falta algo

    public void run() { while (running) { check(); } }
    void stop() { running = false; }
}
```

Si `check()` es sencillo, el compilador puede leer `running` una vez y no volver a mirarlo. Está permitido.

Lo que se pide es una relación **«ocurre antes que»** (*happens-before*): si A ocurre antes que B, el hilo de B ve todo lo que hizo el de A hasta ese momento. Estas son las que vas a usar:

| Lo que hace un hilo | Lo ve otro que después |
| --- | --- |
| Escribe en un campo `volatile` | Lee ese campo |
| Sale de un `synchronized` | Entra en un `synchronized` del **mismo** objeto |
| Llama a `thread.start()` | Es el hilo que empieza |
| Termina | Vuelve de su `join()` |
| Guarda en una colección concurrente | Lee ese elemento de ella |
| Entrega una tarea a un ejecutor | La ejecuta |
| Termina una tarea | Vuelve de `future.get()` |

En el ejemplo basta con `private volatile boolean running`. Además, `volatile` arrastra: lo que se escribió antes de tocarlo también se ve.

**`volatile` da visibilidad, no exclusión.** Con `volatile int counter`, dos hilos pueden leer 7 y escribir 8 los dos. Sirve cuando uno escribe un valor que no depende del anterior: una señal de parada o una referencia a una configuración nueva.

Un `final` tiene una garantía propia: cuando el constructor ha terminado, cualquier hilo que reciba el objeto ve sus campos `final` bien puestos. Es una de las razones por las que los `record` se comparten sin problemas.

## Error típico

Proteger la escritura y no la lectura: `synchronized` en `add()` y nada en `total()`. Quien lee no tiene relación con quien escribe y puede ver un valor viejo, o una colección a medio cambiar.

Otra trampa es «arreglarlo» con un `println` o un `Thread.sleep`. A veces desaparece el síntoma, porque cambia lo que el compilador optimiza, pero nadie garantiza que siga así. Una IA que solo ejecuta la prueba una vez lo dará por bueno. Pídele **qué relación de la tabla** lo asegura.

## Fuentes

- [Especificación de Java: happens-before](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.4.5)
- [java.util.concurrent: consistencia de la memoria](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility)
