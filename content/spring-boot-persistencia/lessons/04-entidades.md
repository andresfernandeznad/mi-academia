---
id: entidades
title: "Entidades: una clase que representa una fila"
minutes: 10
sources:
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc
  - https://docs.spring.io/spring-boot/how-to/data-access.html
---
## Por qué importa

Guardar, buscar y modificar visitas de una en una es la mayor parte del trabajo, y el SQL es siempre el mismo. JPA lo escribe por ti si le explicas qué clase corresponde a qué tabla. Si se lo explicas mal, también escribe mal.

## Idea central

**JPA** es el estándar: las anotaciones y sus reglas. **Hibernate** es quien lo implementa y genera el SQL. **Spring Data JPA** añade los repositorios encima.

```java
@Entity
@Table(name = "visits")
class Visit {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String address;

    @Enumerated(EnumType.STRING)
    private VisitStatus status = VisitStatus.PLANNED;

    private Instant startsAt;

    protected Visit() {}            // for Hibernate only

    Visit(String address, Instant startsAt) {
        this.address = address;
        this.startsAt = startsAt;
    }
}
```

- **Nombres.** Spring Boot convierte `startsAt` en `starts_at`. Si no coincide, `@Column(name = "…")`.
- **Identificador.** Con `UUID` lo genera Hibernate en Java. Con una columna `GENERATED ALWAYS AS IDENTITY`, usa `GenerationType.IDENTITY` y un `Long`: lo genera PostgreSQL al insertar.
- **Constructor vacío.** Hibernate lo necesita para crear el objeto antes de rellenarlo. `protected` evita que lo uses tú.
- **No puede ser un `record` ni una clase `final`.** Una entidad cambia con el tiempo y Hibernate crea subclases para cargar datos más tarde.
- **Todas las columnas van en el `INSERT`.** Hibernate envía también las que están a `null`, así que el `DEFAULT` de la tabla no se aplica: pon el valor inicial en Java, como `status`.

Las restricciones de la tabla siguen mandando. La entidad no las sustituye: las obedece.

## Error típico

Escribir `@Enumerated` sin nada más. Hibernate guarda entonces la **posición** del valor, no su nombre: `PLANNED` es 0. El día que alguien reordena el `enum`, las filas viejas cambian de significado sin que nada falle. Con una columna `text` y `ddl-auto=validate`, el error sale al arrancar; con una numérica, no sale.

Las IA suelen añadir `@Data` de Lombok a las entidades. Genera `equals`, `hashCode` y `toString` con todos los campos, también las relaciones: imprimir una visita puede cargar media base de datos.

## Fuentes

- [Hibernate: Entities](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc)
- [Spring Boot: Data Access](https://docs.spring.io/spring-boot/how-to/data-access.html)
