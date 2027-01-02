---
id: ordenar-y-convertir
title: "Ordenar, indexar y aplanar datos"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Comparator.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Collectors.html
---
## Por qué importa

«Los socios, del más nuevo al más antiguo y, a igualdad, por nombre. Los que no tienen ciudad, al final. Y el total pagado por cada uno.» Es media tarea de cualquier aplicación de gestión. Con las piezas correctas son seis líneas.

## Idea central

**Ordenar.** Un `Comparator` se construye por partes:

```java
socios.sort(Comparator.comparing(Socio::alta).reversed()   // el más reciente primero
        .thenComparing(Socio::nombre));                     // desempate

Comparator.comparing(Socio::ciudad, Comparator.nullsLast(Comparator.naturalOrder()));
```

`reversed()` da la vuelta a **todo lo anterior**: ponlo antes de añadir el desempate.

No restes para comparar. `(a, b) -> a - b` se desborda con números grandes y ordena al revés. Usa `Integer.compare(a, b)` o `comparingInt`.

**Indexar.** Buscar en una lista dentro de un bucle repite el trabajo. Haz un mapa una vez:

```java
Map<String, Socio> porId = socios.stream()
        .collect(Collectors.toMap(Socio::id, s -> s));
```

`toMap` es estricto. Con dos claves iguales lanza `IllegalStateException`; con un valor `null`, `NullPointerException`. Si las claves pueden repetirse, di qué hacer: `toMap(Socio::id, s -> s, (primero, segundo) -> segundo)`.

**Aplanar.** Cada socio tiene una lista de pagos y quieres todos los pagos en una sola:

```java
List<Pago> pagos = socios.stream().flatMap(s -> s.pagos().stream()).toList();
```

**Reducir** muchos valores a uno, y sumar por grupo:

```java
BigDecimal total = pagos.stream().map(Pago::importe).reduce(BigDecimal.ZERO, BigDecimal::add);

Map<String, BigDecimal> porSocio = pagos.stream().collect(Collectors.groupingBy(
        Pago::socioId,
        Collectors.reducing(BigDecimal.ZERO, Pago::importe, BigDecimal::add)));
```

`partitioningBy` es un `groupingBy` de dos grupos, y siempre devuelve los dos, aunque uno esté vacío: `partitioningBy(Pago::devuelto)`.

**¿Stream o bucle?** Si al leerlo en voz alta se entiende, stream. Si tiene varias condiciones, cambia dos cosas a la vez o puede fallar a mitad, un bucle es más claro y se depura mejor.

**Quitar mientras recorres** suele lanzar `ConcurrentModificationException`, aunque haya un solo hilo. Usa `lista.removeIf(Pago::devuelto)`.

## Error típico

Poner `(a, b) -> a` en `toMap` solo para que deje de fallar. La excepción te avisaba de que hay dos socios con el mismo identificador. Ahora uno desaparece en silencio. Antes de añadir la función, decide cuál vale y por qué.

Las IA encadenan streams de diez operaciones con `collect` dentro de `collect`. Si no lo entiendes al leerlo, no lo vas a poder arreglar: pide nombres intermedios o un bucle.

## Fuentes

- [Javadoc de Comparator](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Comparator.html)
- [Javadoc de Collectors](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Collectors.html)
