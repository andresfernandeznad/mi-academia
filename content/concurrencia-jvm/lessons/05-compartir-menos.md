---
id: compartir-menos
title: "Compartir menos"
minutes: 7
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/List.html#unmodifiable
  - https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.5
  - https://docs.oracle.com/en/java/javase/25/core/thread-local-variables.html
---
## Por qué importa

El cerrojo más seguro es el que no necesitas. Casi todos los fallos de concurrencia en una aplicación web desaparecen si el dato no se comparte o no cambia, y ese código se lee igual que siempre.

## Idea central

**1. No compartir.** Una variable local solo la ve su hilo. Un servicio de Spring sin campos que cambien puede atender mil peticiones a la vez sin nada especial:

```java
@Service
class RoutePlanner {
    private final VisitRepository visits;      // no cambia: bien

    List<Visit> plan(LocalDate day) {
        var pending = new ArrayList<Visit>();  // de este hilo: bien
        …
        return pending;
    }
}
```

El peligro es mover `pending` a un campo «para no pasarla por parámetro»: las visitas de dos personas acabarían en la misma lista.

**2. Que no cambie.** Un `record` cuyos componentes tampoco cambian se reparte sin miedo. Para actualizar, creas otro y cambias la referencia de una vez:

```java
private volatile Prices prices = Prices.empty();

void refresh() { prices = load(); }            // quien lee ve el viejo o el nuevo, entero
```

Cuidado con las colecciones: `record Shift(List<Visit> visits)` no es inmutable si alguien conserva la lista. Cópiala al entrar con `List.copyOf(visits)`.

**3. Devolver copias.** Si guardas algo que cambia, no lo saques fuera:

| Devuelves | Qué recibe quien llama |
| --- | --- |
| `return units;` | Tu mapa: puede cambiarlo sin tu cerrojo |
| `return Collections.unmodifiableMap(units);` | Una ventana: no puede cambiarlo, pero lo ve cambiar mientras lo recorre |
| `return Map.copyOf(units);` (con el cerrojo) | Una foto de ese momento |

**4. Un dueño.** Otra salida es que solo un hilo toque los datos y los demás le pasen mensajes por una cola.

**`ThreadLocal`** guarda un valor por hilo. Lo usan por dentro las transacciones de Spring: por eso una tarea lanzada en otro hilo **no** está en tu transacción. Para pasar datos de la petición, un parámetro es más claro. Java 25 añade `ScopedValue`, que no se puede cambiar y se olvida solo al terminar.

## Error típico

Compartir un objeto que parece inocente. `SimpleDateFormat` guarda estado al usarlo: en un campo `static`, dos hilos se mezclan las fechas sin ningún error. `DateTimeFormatter` no cambia y se puede compartir. Antes de poner algo en un campo, busca en su documentación *thread-safe* o *immutable*.

Las IA copian mucho `Collections.unmodifiableMap` creyendo que es una copia. Pregúntate qué vería quien lo tiene si el original cambia un segundo después.

## Fuentes

- [Java SE 25: listas no modificables](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/List.html#unmodifiable)
- [Especificación de Java: campos final](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.5)
- [Java SE 25: variables por hilo](https://docs.oracle.com/en/java/javase/25/core/thread-local-variables.html)
