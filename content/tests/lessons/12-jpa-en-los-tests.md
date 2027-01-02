---
id: jpa-en-los-tests
title: "JPA te enseña lo que tenía en memoria"
minutes: 9
sources:
  - https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html
  - https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html
---
## Por qué importa

El test guarda una reparación con dos piezas, la vuelve a leer y encuentra las dos. Verde. En producción, las reparaciones salen sin piezas: nunca se guardó de qué reparación eran. El test no leyó la base de datos. Leyó el mismo objeto que acababa de crear.

## Idea central

JPA guarda en memoria las entidades con las que trabaja: es el **contexto de persistencia**, que viste en el módulo de Spring Boot. Mientras dure la transacción, pedir una entidad por su id devuelve **el mismo objeto**, sin consultar.

`@DataJpaTest` mete el test entero en una transacción. Resultado: lo que guardas y lo que lees son la misma cosa.

```java
@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
class RepairsTest {
  @Autowired Repairs repairs;
  @Autowired TestEntityManager db;

  @Test
  void partsAreKept() {
    Repair repair = new Repair("Roja");
    repair.add(new Part("Cadena"));
    repairs.save(repair);

    db.flush(); // Manda el SQL que estaba pendiente
    db.clear(); // Olvida los objetos: lo siguiente se lee de verdad

    assertThat(repairs.findById(repair.id()).orElseThrow().parts()).hasSize(1);
  }
}
```

**`flush` y `clear` entre preparar y comprobar.** Es la costumbre que más fallos descubre. Sin ellas, estos tres pasan por alto:

| Fallo | Qué ve el test sin limpiar |
| --- | --- |
| Solo pusiste un lado de la relación, `repair.parts().add(part)` | La pieza está: la acabas de meter tú en la lista |
| Un `@Modifying` cambió la fila con SQL | El valor de antes: el objeto no se entera |
| Un campo no se guarda | Su valor: sigue en el objeto |

**Los errores de la base de datos llegan tarde.** JPA junta los cambios y los manda al final. Si modificas una entidad y rompes un `UNIQUE`, `save` no falla: falla el `flush`. En un test que se deshace, ese final no llega nunca y **el error tampoco**:

```java
bike.rename("Roja"); // Ya hay otra con ese nombre
assertThatThrownBy(() -> repairs.flush())
    .isInstanceOf(DataIntegrityViolationException.class);
```

**La transacción del test tapa otros dos problemas:**

- **Una relación perezosa sin cargar.** En el test funciona, porque la transacción sigue abierta. En el controlador, `LazyInitializationException`.
- **Un `@Transactional` que falta.** El del test hace su papel.

Para esos casos, prueba el servicio **sin** transacción en el test: quita la del test con `@Transactional(propagation = NOT_SUPPORTED)` y limpia tú los datos.

**Qué merece un test con JPA:** tus `@Query`, las relaciones en los dos sentidos, los bloqueos con `@Version` y cuántas consultas hace una pantalla. Un método heredado de `JpaRepository`, no.

## Error típico

Pensar que, si usa PostgreSQL de verdad, el test lee de PostgreSQL. Activa el registro del SQL una vez y mira si aparece el `select`.

Una IA escribe casi siempre guardar, leer y comparar, sin nada en medio. Queda muy claro y no comprueba ninguna columna.

## Fuentes

- [Spring: transacciones en los tests, y el aviso sobre falsos positivos](https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html)
- [Spring Data JPA: guardar entidades](https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html)
