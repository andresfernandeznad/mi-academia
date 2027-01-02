---
id: jdbcclient
title: "SQL directo desde Java con JdbcClient"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/data-access/jdbc/core.html
  - https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jdbc/core/simple/JdbcClient.html
---
## Por qué importa

Ya sabes escribir la consulta que necesita el negocio. Antes de dejar que una herramienta genere SQL por ti, conviene ver lo mínimo que hay entre Java y PostgreSQL: así sabrás qué hace JPA y cuándo te sobra.

## Idea central

Cualquier acceso a la base de datos hace lo mismo: pedir una conexión al grupo, enviar el SQL y los valores, convertir las filas en objetos y devolver la conexión. `JdbcClient` hace lo repetitivo y te deja el SQL:

```java
record PlannedVisit(UUID id, String address, Instant startsAt, String technicianName) {}

List<PlannedVisit> plannedFrom(OffsetDateTime from) {
    return jdbc.sql("""
            SELECT v.id, v.address, v.starts_at, t.name AS technician_name
            FROM visits v
            JOIN technicians t ON t.id = v.technician_id
            WHERE v.starts_at >= :from
            ORDER BY v.starts_at
            """)
            .param("from", from)
            .query(PlannedVisit.class)
            .list();
}
```

- Lo pides en el constructor y Spring te lo entrega, como cualquier bean ([inyección de dependencias](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-servicio)).
- `query(PlannedVisit.class)` empareja columnas y componentes del `record` por nombre: `starts_at` con `startsAt`. Para las columnas calculadas, usa `AS`.
- Al final eliges cuántas filas esperas: `list()`, `optional()` (ninguna o una) o `single()` (exactamente una).
- Para cambiar datos, `update()` devuelve **cuántas filas ha tocado**. Un `0` tras un `UPDATE ... WHERE id = ?` es una respuesta útil: no existía.

**Los valores viajan aparte del SQL.** PostgreSQL recibe la orden y los parámetros por separado, así que un municipio llamado `'; DROP TABLE visits; --` es solo un texto raro. Eso es lo que evita la inyección SQL.

¿Cuándo usarlo? Para informes, para consultas que no devuelven objetos de tu modelo y para lo propio de PostgreSQL, como `ON CONFLICT` o `SKIP LOCKED`. Comparte conexión y transacción con JPA, así que se pueden mezclar con dos cuidados que verás en las lecciones 6 y 13.

## Error típico

Montar el SQL con `"... WHERE address = '" + address + "'"`. Funciona hasta que llega un apóstrofo, y entonces falla o, peor, ejecuta lo que otro ha escrito. Un nombre de columna no puede ser un parámetro: si el orden lo elige el usuario, compáralo con una lista cerrada.

Con fechas hay una trampa que las IA no suelen avisar: **leer** un `timestamptz` como `Instant` funciona, pero **pasar** un `Instant` como parámetro falla con el driver de PostgreSQL, que no sabe qué tipo SQL le corresponde. Pásalo como `OffsetDateTime`: `instant.atOffset(ZoneOffset.UTC)`.

## Fuentes

- [Spring Framework: JDBC Core Classes](https://docs.spring.io/spring-framework/reference/data-access/jdbc/core.html)
- [Spring Framework: JdbcClient](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jdbc/core/simple/JdbcClient.html)
