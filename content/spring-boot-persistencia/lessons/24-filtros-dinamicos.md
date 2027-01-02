---
id: filtros-dinamicos
title: "Filtros que elige el usuario"
minutes: 9
sources:
  - https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html
  - https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «Buscar por lo que haga falta»."
  learn: "A montar búsquedas combinables que rechazan lo que no entienden."
  workshop: true
---
## Por qué importa

En [Filtros opcionales](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/filtros-y-paginas) había dos filtros en una sola consulta. Coordinación ahora quiere siete, en cualquier combinación, y ordenar por la columna que pulse. Una consulta con siete `is null or` no hay quien la lea, y a PostgreSQL le cuesta acertar con el índice.

## Idea central

**Una condición pequeña por filtro, y se juntan las que haya.** Cada `Specification` es un trozo de `where`:

```java
final class VisitFilters {

    static Specification<Visit> cityContains(String text) {
        return (visit, query, cb) -> cb.like(
                cb.lower(visit.get("city")), "%" + escape(text.toLowerCase()) + "%", '\\');
    }

    static Specification<Visit> minMinutes(int minutes) {
        return (visit, query, cb) -> cb.ge(visit.get("durationMinutes"), minutes);
    }

    private static String escape(String text) {
        return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
```

El repositorio extiende además `JpaSpecificationExecutor<Visit>`, y el servicio las reúne:

```java
var filters = new ArrayList<Specification<Visit>>();
if (search.city() != null) filters.add(cityContains(search.city()));
if (search.minMinutes() != null) filters.add(minMinutes(search.minMinutes()));
Page<Visit> page = visits.findAll(Specification.allOf(filters), pageable);
```

Con la lista vacía, `allOf` no filtra nada. Los valores viajan como parámetros: no hay inyección de SQL. Lo que sí hay que tratar son los **comodines**: sin `escape`, quien busca `100%` recibe todo lo que contenga `100`.

**El orden, de una lista cerrada.** Nunca pases al `Sort` lo que llega en la dirección:

```java
private static final Map<String, String> SORTABLE = Map.of(
        "start", "startsAt", "city", "city");
```

Con la lista decides tres cosas: que solo se ordene por lo que tiene índice, que un nombre desconocido sea un **400** y no un 500, y que nadie ordene por un campo que no enseñas. Ordenar por un dato oculto lo revela poco a poco.

Y añade siempre el `id` al final: `Sort.by(direction, field).and(Sort.by("id"))`. Con empates y sin desempate, PostgreSQL puede darlos en otro orden en cada página, y unos se repiten y otros no salen.

**Los días son de una zona.** «Del 3 al 5» son días de quien mira, y la tabla guarda instantes. Desde el comienzo del día 3 hasta **antes** del comienzo del 6, en su zona:

```java
Instant from = first.atStartOfDay(zone).toInstant();
Instant until = last.plusDays(1).atStartOfDay(zone).toInstant();   // starts_at < until
```

**`Page` o `Slice`.** `Page` lanza además un `count` con los mismos filtros. Si la pantalla enseña «página 3 de 41», hace falta; si solo hay «ver más», es una consulta cara para nada. Con `Slice` se pide una fila más y se sabe si hay siguiente. `findAll(spec, pageable)` da siempre `Page`; para evitar el `count`:

```java
Pageable pageable = PageRequest.of(page, size, sort);
Slice<Visit> slice = visits.findBy(spec, q -> q.slice(pageable));
```

El orden va dentro del `Pageable`: con `slice`, lo que pongas en `sortBy` se pierde sin avisar.

**No metas un `join fetch` de una lista** en la `Specification`: falla en el `count` de `Page` y, antes de Hibernate 7.4, pagina en memoria. Primero la página y después los hijos, como en [Un padre y sus hijos](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/padre-e-hijos).

**¿Cuándo no usarlas?** Con dos o tres filtros fijos, `@Query` se lee mejor. Para un informe, `JdbcClient`. Son para búsquedas en que la combinación la elige otro.

## Error típico

Ante un filtro vacío, no filtrar por él es lo correcto. Ante uno **mal escrito**, no. `?sort=citi` o `?from=ayer` ignorados devuelven una lista que parece buena y no es la que se pidió. Eso es un 400 que dice qué valor está mal.

Las IA suelen construir la consulta juntando trozos de texto, `"… order by " + sort`. El orden no puede ir como parámetro, así que ahí sí hay inyección. Lista cerrada.

## Fuentes

- [Spring Data JPA: Specifications](https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html)
- [Spring Data: Paging and Sorting](https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html)
