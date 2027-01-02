---
id: escribir-genericos
title: "Escribir tus propios genéricos"
minutes: 8
sources:
  - https://dev.java/learn/language/fp/generics/
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Collections.html
---
## Por qué importa

Cuatro clases leen cuatro ficheros distintos con el mismo bucle copiado. Solo cambia lo que crean con cada línea. Un método genérico deja el bucle en un solo sitio, sin casts y sin perder los tipos.

## Idea central

`<T>` es un **parámetro de tipo**: quien usa el método decide cuál es, y el compilador lo sustituye en todas partes.

```java
static <T> T ultimo(List<T> elementos) {
    return elementos.getLast();
}

String nombre = ultimo(List.of("Ana", "Leo")); // T es String: sin cast
```

El primer `<T>` **declara** el parámetro; los otros lo usan. Sin él, el compilador busca una clase llamada `T`.

Una función como parámetro lo hace útil de verdad:

```java
static <T> List<T> convertir(List<String> textos, Function<String, T> conversor) {
    var resultado = new ArrayList<T>();
    for (String texto : textos) resultado.add(conversor.apply(texto));
    return resultado;
}

List<LocalDate> fechas = convertir(textos, LocalDate::parse);
```

Una **clase** también puede tenerlo, cuando guarda algo de ese tipo:

```java
record Pagina<T>(List<T> elementos, int total) {}
Pagina<Socio> pagina = new Pagina<>(socios, 120);
```

**Límites.** Con `T` a secas solo puedes usar lo que tiene `Object`. Si necesitas más, pídelo:

```java
static <T extends Comparable<T>> T mayor(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}
```

**Leer una firma larga** se hace por partes. Esta es de la JDK:

```java
public static <T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)
```

1. Fuera de los `<>`: `T max(Collection coll)`. Recibe una colección y devuelve un elemento.
2. El límite: `T` se puede comparar consigo mismo o con un tipo más general.
3. El comodín: la colección puede ser de un subtipo. Es la regla PECS de la lección 6.

**Quitar un tipo crudo** en código antiguo: pon el tipo en la declaración, deja que el compilador marque lo que no encaja y borra los casts que sobran. Si un cast no se puede borrar, ahí había mezcla de tipos y quizá un fallo. Para ver todos los avisos, compila con `-Xlint:all`.

## Error típico

Hacer genérico lo que solo tiene un uso. `Procesador<T, R, C>` con una sola implementación obliga a leer tres letras para entender un método. Espera a tener dos casos reales.

El otro es callar el aviso con `@SuppressWarnings("unchecked")`. El aviso dice «no puedo garantizar el tipo». Las IA lo ponen para terminar antes, y el fallo aparece después como `ClassCastException` en otra clase.

## Fuentes

- [dev.java: Generics](https://dev.java/learn/language/fp/generics/)
- [Javadoc de Collections (firma de max)](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Collections.html)
