---
id: mapeo-heredado
title: "Las entidades que encontrarás"
minutes: 8
sources:
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc
  - https://docs.spring.io/spring-data/jpa/reference/auditing.html
  - https://github.com/flyway/flyway/blob/main/documentation/Reference/Commands/Baseline.md
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «Lee entidades heredadas»: contesta las cuatro preguntas de `revision/heredado.md`."
  learn: "A leer entidades ajenas sin confundir lo que dice Java con lo que hay en la tabla."
  workshop: true
---
## Por qué importa

Te piden que la ficha de la visita enseñe la dirección de facturación. Abres la entidad y no hay ninguna columna que se llame así: hay un `@Embedded`, un `@Convert` y una clase padre. El dato está ahí. Solo hay que saber leer cómo lo mapearon.

## Idea central

**Qué es cada cosa y qué cuidado pide:**

| Ves | Qué es | Cuidado |
| --- | --- | --- |
| `@Embeddable` y `@Embedded` | Varias columnas **de la misma tabla** reunidas en un objeto, como una dirección | No es otra tabla ni hace `join`. `@AttributeOverride` dice qué columna usa cada campo |
| `@Convert` o `@Converter` | Traduce una columna a un tipo de Java | En la tabla hay otra cosa: mira el convertidor antes de escribir SQL |
| `@Enumerated` sin más | Guarda la **posición** del valor: 0, 1, 2 | Añadir un valor en medio del `enum` cambia el significado de lo guardado. Los nuevos, al final. Si la tabla la creó Hibernate, mira si hay un `CHECK` con los valores antiguos: hay que ampliarlo en una migración |
| `@MappedSuperclass` | Campos comunes que heredan varias entidades | No es una tabla. Busca ahí el campo que no encuentras |
| `@CreatedDate`, `@LastModifiedDate` | Los rellena Spring Data al guardar la entidad | Un `UPDATE` masivo o con SQL no los toca: ponlos tú |
| `@EmbeddedId` o `@IdClass` | Clave de varias columnas | No la cambies de paso: otras tablas apuntan a ella |
| `@Query(nativeQuery = true)` | SQL de PostgreSQL, no JPQL | Nombra tablas y columnas. Al renombrar una, búscala también aquí: el compilador no avisa |
| `@Lock(LockModeType.PESSIMISTIC_WRITE)` | Bloquea la fila hasta el final de la transacción; en PostgreSQL, `SELECT … FOR NO KEY UPDATE` | Necesita transacción, y que sea corta |
| `@SQLRestriction("deleted = false")` | Esconde las filas marcadas como borradas | Las consultas de JPA no las ven, tampoco `findById`; las de SQL, sí. Para que `delete` marque en vez de borrar hace falta además `@SQLDelete` |

**Cómo saber qué columna es.** No lo deduzcas: pide ese registro con el log del SQL y mira el `select`. Salen los nombres reales. Después compara con `\d visits` en `psql`.

**Los nombres siguen una regla.** `billingStreet` es `billing_street`, salvo que haya un `@Column(name = …)`. Cambiar el nombre del campo en Java cambia la columna que busca.

**¿Y las migraciones?** Según lo que haya:

- **`db/migration` con ficheros `V…`:** Flyway, lo que ya conoces.
- **`db/changelog`:** Liquibase. Los cambios van en XML, YAML o SQL, y cada uno es un `changeSet`. La regla es la misma: lo aplicado no se edita, se añade otro.
- **Ninguna, y `ddl-auto=update`:** Hibernate cambia las tablas al arrancar. Solo añade: no borra ni renombra, y nadie sabe qué esquema hay en cada entorno.

**Salir de `ddl-auto=update`** es un encargo habitual:

1. Saca el esquema **de producción** con `pg_dump --schema-only --no-owner --no-privileges`. El de tu portátil puede ser distinto.
2. Guárdalo como `V1__baseline.sql` y quita las líneas que empiezan por una barra invertida, como `\restrict`: son órdenes de `psql` y Flyway no las entiende. Solo se nota en una base vacía: prueba también ahí.
3. En las bases de datos que ya existen, `spring.flyway.baseline-on-migrate=true` y `baseline-version=1`: Flyway apunta la V1 como hecha sin ejecutarla. En una vacía, sí la ejecuta.
4. Cambia `ddl-auto` a `validate`, y desde ahí, todo por migración.

Pruébalo antes sobre una copia, y quita `baseline-on-migrate` cuando todas las bases de datos estén al día: dejado ahí, aceptaría sin protestar una base equivocada.

## Error típico

Arreglar el mapeo de paso. Cambiar `@Enumerated` a `STRING`, o una clave compuesta por un `id` sencillo, parece una limpieza de una línea y obliga a migrar los datos de producción. Es una tarea con su plan, no un extra.

Con una IA, pega también la entidad padre, los convertidores y la migración que creó la tabla. Con solo la entidad, deducirá nombres de columnas que no existen y el SQL fallará, o peor: el valor de un `enum` guardado como número le parecerá otro.

## Fuentes

- [Hibernate: Entities](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc)
- [Spring Data JPA: Auditing](https://docs.spring.io/spring-data/jpa/reference/auditing.html)
- [Flyway: baseline](https://github.com/flyway/flyway/blob/main/documentation/Reference/Commands/Baseline.md)
