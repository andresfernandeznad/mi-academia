---
id: repositorios
title: "Repositorios: consultas a partir de una interfaz"
minutes: 7
sources:
  - https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
  - https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html
---
## Por qué importa

Vas a buscar visitas por técnico, por estado y por fecha. Escribir una clase para cada búsqueda es repetir lo mismo. Con Spring Data declaras **qué** quieres y la implementación se genera al arrancar. Conviene saber hasta dónde estirarlo.

## Idea central

```java
interface VisitRepository extends JpaRepository<Visit, UUID> {

    List<Visit> findByStatusOrderByStartsAt(VisitStatus status);

    boolean existsByAddressIgnoreCase(String address);

    @Query("""
            select v from Visit v
            where v.status = :status and v.startsAt < :limit
            """)
    List<Visit> overdue(VisitStatus status, Instant limit);
}
```

Hay tres formas de tener una consulta:

1. **Heredada.** `JpaRepository` ya trae `findById`, `save`, `saveAll`, `count` o `delete`.
2. **Por el nombre.** Spring Data lee `findBy` + propiedades + condiciones, como `LessThan`, `In` u `OrderBy`. Si una propiedad no existe, la aplicación **no arranca**: mejor eso que fallar en producción.
3. **Con `@Query`.** Escribes JPQL: se parece a SQL, pero nombra **clases y propiedades** (`Visit`, `startsAt`), no tablas ni columnas.

Regla práctica: si el nombre pasa de dos condiciones o hay que leerlo dos veces, usa `@Query`.

**Lo que devuelve dice lo que esperas.** `Optional<Visit>` obliga a decidir qué pasa si no está. `List<Visit>` nunca es nula; puede estar vacía. Y añade un `Limit` a toda lista que pueda crecer: `findByStatus(VisitStatus status, Limit limit)` con `Limit.of(50)`.

Para que los nombres de los parámetros funcionen, el compilador tiene que guardarlos. El `pom.xml` de Spring Boot ya lo hace.

## Error típico

Usar `findAll()` y filtrar en Java: `repository.findAll().stream().filter(...)`. Con diez visitas de prueba va perfecto. Con 200.000, lee toda la tabla para devolver tres filas, y ningún índice puede ayudar porque PostgreSQL no sabe qué buscas.

El otro es preguntar con `existsBy...` y guardar después si no existe. Entre las dos órdenes cabe otra petición. Las IA lo escriben a menudo porque se lee bien; la garantía sigue siendo la restricción `UNIQUE`.

## Fuentes

- [Spring Data JPA: JPA Query Methods](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html)
- [Spring Data JPA: Defining Query Methods](https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html)
