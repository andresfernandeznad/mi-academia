---
id: relaciones
title: "Relaciones: de la clave foránea al objeto"
minutes: 9
sources:
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc
  - https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html
---
## Por qué importa

En la tabla, una visita guarda `technician_id`: un número. En Java quieres escribir `visit.getTechnician().getName()`. Ese punto puede costar una consulta que no ves, así que hay que decidir cómo se carga.

## Idea central

Empieza siempre por el lado que tiene la clave foránea:

```java
@Entity
@Table(name = "visits")
class Visit {
    // …
    @ManyToOne(fetch = FetchType.LAZY)
    private Technician technician;
}
```

La columna se deduce del nombre: `technician` + `_id`. Si se llama de otra forma, `@JoinColumn(name = "…")`.

**`LAZY` y `EAGER`.** Con `LAZY`, al cargar la visita, `technician` es un objeto provisional que solo conoce su `id`. La consulta sale al pedir otro dato. Pídelo siempre con un método, como `getTechnician().getName()`: si lees el campo del objeto provisional directamente, sale `null` sin ningún error. Con `EAGER` se carga siempre, lo uses o no. Las relaciones `@ManyToOne` son `EAGER` **por defecto**: escribe `LAZY` tú. Pedirlo todo cuando haga falta se decide en cada consulta, como verás en la lección siguiente.

**Asignar una relación** es asignar un objeto, no un número:

- Si ya lo has buscado, úsalo: `visit.assignTo(technician)`.
- Si solo tienes el `id` y estás seguro de que existe, `getReferenceById(id)` da el objeto provisional sin consultar. Si no existía, lo dirá la clave foránea al guardar.

**El otro lado es opcional.** Un técnico podría tener su lista de visitas:

```java
@OneToMany(mappedBy = "technician")
private List<Visit> visits = new ArrayList<>();
```

`mappedBy` dice que la columna está en `Visit`. Es importante: **solo el lado con la clave foránea guarda**. Añadir una visita a esa lista sin asignar `visit.technician` no cambia nada en la base de datos.

Antes de crearla, pregunta si la necesitas. Una lista sin límite que crece cada día no se carga entera: se consulta con un repositorio y un `Limit`.

## Error típico

Poner `cascade = CascadeType.ALL` en un `@ManyToOne`. Incluye el borrado: eliminar una visita intenta eliminar también a su técnico. La cascada tiene sentido del padre hacia hijos que no existen sin él, como las líneas de una factura. Ese caso está en [Un padre y sus hijos](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/padre-e-hijos).

Las IA suelen generar los dos lados de todas las relaciones, con cascada. Se ve completo y trae bucles, consultas de más y borrados sorpresa. Empieza con un `@ManyToOne(fetch = FetchType.LAZY)` y añade solo lo que uses.

## Fuentes

- [Hibernate: Entities, «Associations»](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc)
- [Spring Data JPA: Persisting Entities](https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html)
