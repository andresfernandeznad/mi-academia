---
id: ciclo-de-vida
title: "La vida de una entidad: quién guarda los cambios"
minutes: 10
sources:
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Interacting.adoc
  - https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html
---
## Por qué importa

Este método no llama a `save` y, aun así, guarda el cambio. Otro casi igual sí modifica el objeto y no guarda nada. Si no sabes por qué, JPA parece magia y cada fallo se arregla probando.

## Idea central

Hibernate lleva una lista de las entidades que ha cargado o guardado en esta unidad de trabajo: el **contexto de persistencia**. Con Spring, suele durar lo que dura la transacción.

```java
@Transactional
public void move(UUID id, String newAddress) {
    Visit visit = visits.findById(id).orElseThrow();
    visit.moveTo(newAddress);
}   // commit: Hibernate compares and sends the UPDATE
```

Al cargar la visita, Hibernate guarda una copia de sus valores. Antes de confirmar, compara y, si algo ha cambiado, envía un `UPDATE` con **todas** las columnas de la entidad, no solo esa. Ese envío se llama **flush**. Ocurre al confirmar, antes de algunas consultas y cuando lo pides con `flush()`.

Una entidad puede estar en cuatro estados:

| Estado | Cómo llega | ¿Se guardan sus cambios? |
| --- | --- | --- |
| Nueva | `new Visit(...)` | No, hasta pasar por `save` |
| Gestionada | La has cargado o guardado en esta transacción | **Sí, solos** |
| Separada (*detached*) | La transacción terminó | No |
| Eliminada | `delete` | Se borra en el flush |

Dos consecuencias:

- Dentro de una transacción, pedir dos veces el mismo `id` devuelve **el mismo objeto**, sin repetir la consulta.
- `save` es necesario para una entidad nueva. En una gestionada, sobra.

**El SQL sale más tarde que tu línea de Java.** Con un identificador UUID, `save` no inserta: apunta el trabajo para el flush. Si necesitas que pase ya, por ejemplo para ver un error de `UNIQUE`, usa `saveAndFlush`. Con `IDENTITY` inserta en el momento, porque el número lo da la base de datos.

Por lo mismo, `JdbcClient` no ve lo que Hibernate tiene pendiente. Si guardas una visita y en la misma transacción lanzas SQL directo que la necesita, haz `flush()` antes.

## Error típico

Modificar la entidad para «preparar» una respuesta: `visit.moveTo("oculta")` antes de enviarla. Dentro de una transacción, eso se guarda.

Y el contrario: quitar `@Transactional` y ver que el cambio se pierde. La visita quedó separada nada más cargarla. Una IA suele añadir `save` al final; funciona, pero ahora la lectura y la escritura van en transacciones distintas, y otra persona puede colarse en medio.

## Fuentes

- [Hibernate: Interacting with the database](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Interacting.adoc)
- [Spring Data JPA: Persisting Entities](https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html)
