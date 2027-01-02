---
id: synchronized-y-locks
title: "Que solo entre uno"
minutes: 9
sources:
  - https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.1
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html
---
## Por qué importa

Para reservar una pieza hay que leer, decidir y escribir sin que nadie se cuele. Un bloqueo lo consigue. Mal puesto, no protege nada o deja a todo el mundo esperando a un servicio de internet.

## Idea central

Todo objeto de Java tiene un cerrojo interno. `synchronized (objeto)` lo coge al entrar y lo suelta al salir, también si hay una excepción. Mientras, los demás que quieran **ese mismo** cerrojo esperan.

```java
class Stock {
    private final Object lock = new Object();
    private final Map<String, Integer> units = new HashMap<>();
    private final List<Reservation> reservations = new ArrayList<>();

    boolean reserve(String part, String visit) {
        synchronized (lock) {
            int left = units.getOrDefault(part, 0);
            if (left == 0) return false;
            units.put(part, left - 1);
            reservations.add(new Reservation(part, visit));
            return true;
        }
    }
}
```

Dos reglas hacen casi todo el trabajo:

1. **Un cerrojo protege unos datos, y siempre el mismo.** Todo método que toque `units` o `reservations` usa `lock`, también los que solo leen.
2. **Protege la regla, no la línea.** Aquí la regla es «unidades y reservas cuadran». Con un cerrojo para cada campo habría un instante en que no cuadran.

`synchronized` en la firma del método usa `this`. Un objeto privado evita que otro código bloquee el tuyo sin querer.

**Dentro, lo mínimo.** Mientras un hilo tiene el cerrojo, los demás están parados. Nada de red, ficheros ni código que no controlas. Si hace falta un dato externo, pídelo **antes** de entrar. A cambio, dentro hay que volver a comprobar lo que haya podido cambiar mientras tanto.

`ReentrantLock` hace lo mismo con más opciones: intentarlo con un plazo (`tryLock`), poder interrumpir la espera o atender por orden de llegada. Obliga a soltarlo a mano:

```java
lock.lock();
try { … } finally { lock.unlock(); }
```

Usa `synchronized` mientras no necesites una de esas opciones. Los dos son *reentrantes*: un hilo que ya tiene el cerrojo puede volver a pedirlo.

## Error típico

Coger un cerrojo distinto cada vez: `synchronized (new Object())` o `synchronized (part)` con un texto que llega en la petición. Dos textos iguales pueden ser objetos distintos, y entonces entran los dos.

Ante un fallo de concurrencia, una IA suele poner `synchronized` en todos los métodos. Cada uno queda protegido y el conjunto no: `if (stock.left(p) > 0) stock.take(p)` sigue teniendo un hueco entre las dos llamadas. Lo atómico tiene que ser **la operación entera**, ofrecida como un solo método.

## Fuentes

- [Especificación de Java: sincronización](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.1)
- [Java SE 25: ReentrantLock](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html)
