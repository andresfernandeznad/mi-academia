---
id: hilos
title: "Hilos y condiciones de carrera"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html
  - https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html
---
## Por qué importa

En el almacén queda un router. Dos técnicos lo reservan en el mismo segundo y los dos reciben un «sí». El código es correcto si lo lees de arriba abajo: el fallo solo aparece cuando lo ejecutan dos a la vez, y por eso no lo ves en tu portátil.

## Idea central

Un **hilo** es una línea de ejecución: tiene su propia pila, con las variables locales de cada método. Los objetos, en cambio, están en el *heap*, y **los comparten todos los hilos** del proceso.

Ya trabajas con hilos aunque nunca hayas creado uno: un servidor web atiende cada petición en el suyo. Un controlador o un servicio de Spring es un solo objeto, y por él pasan todas las peticiones a la vez. Sus campos son memoria compartida.

```java
class Stock {
    private final Map<String, Integer> units = new HashMap<>();

    boolean reserve(String part) {
        int left = units.get(part);      // 1. leer
        if (left == 0) return false;     // 2. decidir
        units.put(part, left - 1);       // 3. escribir
        return true;
    }
}
```

Entre el paso 1 y el 3 puede colarse otro hilo. Con una unidad:

| Hilo A | Hilo B |
| --- | --- |
| lee 1 | |
| | lee 1 |
| escribe 0, responde `true` | |
| | escribe 0, responde `true` |

Eso es una **condición de carrera**: el resultado depende de quién llega antes. La forma es casi siempre la misma: **comprobar y después actuar**, con un hueco en medio. También `counter++`, que parece una sola cosa, son tres: leer, sumar y escribir.

Un hilo suelto se crea así:

```java
var thread = new Thread(() -> stock.reserve("router"), "morning-shift");
thread.start();   // empieza otro hilo
thread.join();    // espera a que acabe
```

Ponle nombre: es lo que verás cuando algo se quede parado. En una aplicación casi nunca los crearás así, sino con un ejecutor (lección 6).

Para proteger ese hueco hay tres caminos, y este módulo los recorre todos: **no compartir** el dato, **que no cambie**, o **que solo entre uno** en la parte delicada.

Esto es el mismo problema que viste con dos transacciones en «Bases de datos». Cambia quién pone orden: allí, PostgreSQL entre varios servidores; aquí, tú, dentro de un proceso.

## Error típico

Llamar a `run()` en lugar de `start()`. Compila y funciona, pero lo ejecuta el hilo actual: no hay nada a la vez.

Las IA suelen añadir un `HashMap` a un servicio para «guardar en caché», porque en una prueba con una petición va bien. Cuando veas un campo que cambia en un `@Service`, pregunta siempre qué pasa si entran dos.

## Fuentes

- [Java SE 25: Thread](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html)
- [Especificación de Java: hilos y bloqueos](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html)
