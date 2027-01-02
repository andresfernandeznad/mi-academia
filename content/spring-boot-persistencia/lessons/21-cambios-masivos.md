---
id: cambios-masivos
title: "Cambiar diez mil filas sin cargarlas"
minutes: 9
sources:
  - https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html#jpa.modifying-queries
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Tuning.adoc
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «Los pedidos que nadie confirma»."
  learn: "A cambiar muchas filas de una vez sin perder lo que JPA hacía por ti."
  workshop: true
---
## Por qué importa

Un técnico se jubila y hay que pasar sus 8.000 visitas planificadas a otro. El bucle que carga cada visita, la cambia y la guarda hace 8.000 `UPDATE` y tarda minutos. PostgreSQL lo hace en una sentencia y en milisegundos. Pero esa sentencia se salta cosas que JPA hacía por ti.

## Idea central

**Una sentencia, no un bucle:**

```java
@Modifying(flushAutomatically = true, clearAutomatically = true)
@Query("""
        update Visit v
        set v.technician = :to, v.version = v.version + 1
        where v.technician = :from and v.status = :status
        """)
int reassign(Technician from, Technician to, VisitStatus status);
```

- Devuelve **cuántas filas cambió**. Compruébalo o apúntalo: un 0 inesperado es un aviso.
- Necesita una transacción. Ponla en el servicio.

**Lo que se salta.** La sentencia va directa a la tabla, sin pasar por los objetos:

| JPA lo hacía | Aquí |
| --- | --- |
| Subir `@Version` | Súbela tú, o quien tenga la visita abierta pisará el cambio sin enterarse |
| Cascadas y `orphanRemoval` | No se ejecutan. En un borrado, primero los hijos, o `ON DELETE CASCADE` en la tabla |
| Las reglas de los métodos de la entidad | No se aplican: escríbelas en el `where` |
| Objetos ya cargados | Conservan el valor viejo, y al modificarlos pueden volver a escribirlo |

Para la última están las dos opciones de `@Modifying`. `flushAutomatically` escribe antes lo pendiente; `clearAutomatically` olvida después los objetos cargados. Los que tuvieras en una variable quedan sueltos: vuelve a buscarlos si los necesitas.

**Saber cuáles has cambiado.** A veces hay que hacer algo más con cada una, como apuntarlo en un historial. Buscarlas antes con un `SELECT` no sirve: entre las dos sentencias puede colarse otra petición, y la lista ya no es la misma. En PostgreSQL, `RETURNING` da justo las filas que ha cambiado esa sentencia:

```java
List<UUID> moved = jdbc.sql("""
        update visits set technician_id = :to
        where technician_id = :from and status = 'PLANNED'
        returning id
        """).param("to", to).param("from", from).query(UUID.class).list();
```

**Insertar muchas.** `saveAll(10.000)` hace 10.000 viajes si no dices otra cosa. Para agruparlos:

```properties
spring.jpa.properties.hibernate.jdbc.batch_size=50
spring.jpa.properties.hibernate.order_inserts=true
```

**No funciona con `GenerationType.IDENTITY`:** Hibernate necesita el `id` de cada fila antes de seguir, así que las inserta una a una. Con una secuencia o con `GenerationType.UUID`, sí. Si el `id` lo pones tú en el constructor y no hay `@Version`, `save` lanza antes un `SELECT` por fila. Cada mil filas, `flush()` y `clear()`, o todas se quedarán en memoria. Para cargas grandes, `JdbcTemplate.batchUpdate` o `COPY`.

**¿Una transacción o varias?** Depende de qué significa quedarse a medias:

- **No se puede quedar a medias:** una sola. Es más larga y bloquea las filas hasta el final.
- **Cada bloque vale por sí mismo:** una por bloque, en otro bean para que `@Transactional` funcione. Así un fallo en el último no deshace los anteriores. A cambio, tiene que poder **repetirse**: el `where` se salta lo ya hecho.

## Error típico

Usar `deleteAll(visits)` o `deleteByStatus(...)` para limpiar miles de filas. Spring Data las **carga** y las borra una a una, con sus cascadas. Con `@Modifying` y un `delete` es una sentencia, pero los hijos son cosa tuya.

Una IA escribe casi siempre el bucle con `save`, porque es lo que más se ve en ejemplos. Con diez filas de prueba no se nota. Pregunta: «¿cuántas sentencias son con 10.000?».

## Fuentes

- [Spring Data JPA: Modifying Queries](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html#jpa.modifying-queries)
- [Hibernate: Tuning](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Tuning.adoc)
