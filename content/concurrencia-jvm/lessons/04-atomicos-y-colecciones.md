---
id: atomicos-y-colecciones
title: "Atómicos y colecciones concurrentes"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/package-summary.html
---
## Por qué importa

Cambias `HashMap` por `ConcurrentHashMap` y das el problema por resuelto. Los contadores siguen saliendo mal, solo que ahora es más difícil de ver. La colección protege **cada llamada**, no lo que tú haces con dos seguidas.

## Idea central

**Para un solo valor, un atómico.** `AtomicInteger` y `AtomicLong` leen, cambian y escriben en un paso:

```java
private final AtomicInteger visitsToday = new AtomicInteger();
int number = visitsToday.incrementAndGet();
```

Por dentro usan *compare-and-set*: «pon 8 si todavía hay 7; si no, vuelvo a empezar». Es la misma idea que el bloqueo optimista. Si muchos hilos suman y casi nadie lee, `LongAdder` aguanta mejor.

**Para un mapa, `ConcurrentHashMap` y sus métodos compuestos.** No lances `get` y después `put`; usa la operación que lo hace todo:

| Quieres | Método |
| --- | --- |
| Sumar a un contador por clave | `merge(key, 1, Integer::sum)` |
| Crear el valor la primera vez | `computeIfAbsent(key, k -> …)` |
| Cambiarlo según el que hay | `compute(key, (k, v) -> …)` |
| Ponerlo solo si nadie lo ha hecho | `putIfAbsent(key, value)` |

```java
private final Map<String, Integer> visitsByTown = new ConcurrentHashMap<>();

void finished(Visit visit) {
    visitsByTown.merge(visit.town(), 1, Integer::sum);
}
```

La función que pasas se ejecuta una sola vez y otros hilos pueden quedar esperando a que termine: tiene que ser corta y no tocar el mismo mapa.

Recorrerlo mientras cambia no lanza un error, pero **no es una foto**: puedes ver un cambio y no otro. Lo mismo pasa con `size()`.

Otras que conviene conocer: `CopyOnWriteArrayList`, para listas que se leen mucho y cambian poco, y `BlockingQueue`, para pasar trabajo de unos hilos a otros con espera incluida.

**Dónde se acaban.** Cada método protege **una** clave de **un** mapa. Si tu regla une dos datos, como «hay hueco en el turno **y** la visita no está ya apuntada», ninguna colección la garantiza sola. Ahí vuelve el cerrojo de la lección anterior, con un `HashMap` normal dentro.

## Error típico

```java
if (!visits.containsKey(id)) visits.put(id, visit);   // comprobar y después actuar
```

Es la carrera de siempre, con un nombre que tranquiliza. Lo correcto es `putIfAbsent` y mirar qué devuelve.

Las IA mezclan mucho las dos cosas: `ConcurrentHashMap` con un `get` y un `put`, o un mapa concurrente **y** un cerrojo que solo usan algunos métodos. Lo segundo despista aún más, porque no queda claro quién protege qué.

## Fuentes

- [Java SE 25: ConcurrentHashMap](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)
- [Java SE 25: java.util.concurrent.atomic](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/package-summary.html)
