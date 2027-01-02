---
id: filtros-y-paginas
title: "Filtros opcionales, páginas y cuándo volver a SQL"
minutes: 10
sources:
  - https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
  - https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html
  - https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html
---
## Por qué importa

Coordinación quiere filtrar visitas por dirección, por estado, por las dos cosas o por ninguna, y pasar de página mientras entran visitas nuevas. Hacerlo en Java obliga a traer toda la tabla. Hay que pedírselo a PostgreSQL.

## Idea central

**Un filtro opcional** se puede escribir en la misma consulta: si el parámetro es nulo, la condición se cumple siempre.

```java
@Query("""
        select v from Visit v left join fetch v.technician
        where (:address is null or v.address = :address)
          and v.status in :statuses
          and (v.startsAt > :after
               or (v.startsAt = :after and v.id > :afterId))
        order by v.startsAt, v.id
        """)
List<Visit> page(String address, Collection<VisitStatus> statuses,
                 Instant after, UUID afterId, Limit limit);
```

**La página** usa lo que aprendiste en [Paginación](https://andresfernandeznad.github.io/mi-academia/m/http-apis/paginacion): en vez de «sáltate 2.000», «las que van después de esta». El orden incluye el `id` para que no haya empates, y la condición compara los mismos campos en el mismo orden. Si ordenas del más nuevo al más viejo, los `>` pasan a ser `<`.

- Para la primera página, usa un límite que quede antes que todo, como `Instant.EPOCH`; en orden descendente, una fecha muy lejana. `Instant.MIN` y `Instant.MAX` no caben en PostgreSQL.
- Pide **una fila más** de las que vas a devolver: si llega, hay página siguiente.
- Un `in` con una colección vacía no devuelve nada. Si no hay filtro de estado, pasa todos los estados.

**Si los filtros son muchos,** esta consulta se vuelve ilegible y a PostgreSQL le cuesta elegir índice. Una [`Specification`](https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html) construye el `where` con las condiciones que hay de verdad: se usa en [Filtros que elige el usuario](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/filtros-dinamicos).

**Cuándo usar SQL directo:**

| Necesitas | Herramienta |
| --- | --- |
| Cargar algo, cambiarlo y guardarlo | JPA |
| Una lista con sus relaciones | JPQL con `join fetch` |
| Un informe con agregados o ventanas | `JdbcClient` |
| `ON CONFLICT`, `SKIP LOCKED` | `JdbcClient` |
| Cambiar miles de filas igual | Un solo `UPDATE`, no un bucle de entidades |

No es JPA **o** SQL. Comprueba cada consulta importante con `EXPLAIN`, la haya escrito quien la haya escrito.

## Error típico

Devolver `Page<Visit>` con `PageRequest.of(n, 20)` por costumbre. Lanza además un `count` de toda la tabla en casi todas las páginas y salta filas con `OFFSET`: cuanto más lejos, más lento, y se repiten visitas si entran otras mientras tanto.

Cuidado con mezclar en la misma transacción un `UPDATE` masivo y entidades ya cargadas: los objetos conservan los valores viejos. Está en [Cambiar diez mil filas](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/cambios-masivos).

## Fuentes

- [Spring Data JPA: JPA Query Methods](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html)
- [Spring Data JPA: Defining Query Methods](https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html)
- [Spring Data JPA: Specifications](https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html)
