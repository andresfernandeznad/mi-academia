---
id: bloqueo-optimista
title: "@Version: que nadie pise el trabajo de otro"
minutes: 9
sources:
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc
  - https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html
---
## Por qué importa

Dos coordinadoras abren la misma visita. Una cambia la dirección; la otra, la hora, sobre los datos de hace cinco minutos. Gana la última y nadie se entera. Ya lo resolviste en memoria con una operación atómica. Con dos servidores, la memoria de uno no protege al otro: decide la base de datos.

## Idea central

Añade a la tabla una columna `version`, con una migración, y a la entidad:

```java
@Version
private long version;
```

Hibernate hace el resto. Cada `UPDATE` suma uno y comprueba la versión que leyó:

```sql
update visits set address = ?, starts_at = ?, …, version = 8
where id = ? and version = 7
```

Si otra transacción se adelantó, la fila ya no tiene la versión 7 y el `UPDATE` toca **cero filas**. Hibernate lo detecta y Spring lanza `OptimisticLockingFailureException`. Se llama **optimista** porque nadie espera: se deja trabajar a todos y se rechaza a quien llega con datos viejos.

**Son dos comprobaciones distintas, y hacen falta las dos:**

1. **Entre la pantalla y ahora.** La persona cargó la versión 5 y la fila va por la 7. Hibernate no lo sabe: acaba de leer la 7. Lo compruebas tú, comparando la versión que envía el cliente con la que has cargado.
2. **Entre dos peticiones simultáneas.** Las dos leen la 7, las dos la comparan con éxito y las dos escriben. Aquí actúa `@Version`.

**Cuándo sube el número.** En el flush, no al cambiar el objeto. Si devuelves `visit.getVersion()` justo después de modificarlo, das la versión **vieja**, y la siguiente edición de ese cliente fallará. Haz `flush()` antes de construir la respuesta. Si nada ha cambiado, no hay `UPDATE` y la versión sigue igual.

**Dónde se captura.** El choque puede salir en tu `flush()` o al confirmar, ya fuera del método. Un `@ExceptionHandler` en tu `@RestControllerAdvice` cubre los dos casos.

**SQL directo sobre la misma tabla.** Solo Hibernate sube la versión. Si cambias la fila con `JdbcClient` y no subes la versión, una edición en marcha no se entera: su `UPDATE` lleva todas las columnas y devuelve la tuya al valor viejo. Añade `version = version + 1` a ese SQL.

Si los choques son continuos, rechazar y repetir sale caro. Para eso está bloquear la fila, que viste en [Aislamiento](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/aislamiento).

## Error típico

Poner `@Version` y no comparar la versión del cliente. Los tests de concurrencia pasan, y el caso más común, dos personas con la pantalla abierta, sigue perdiendo cambios.

El atajo que propone una IA es copiar la versión del cliente en la entidad: `visit.setVersion(request.version())`. En una entidad cargada, Hibernate usa la versión que leyó de la base de datos e **ignora** la tuya. Compárala tú y rechaza.

## Fuentes

- [Hibernate: Entities, «Version attributes»](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc)
- [Spring Data JPA: Persisting Entities](https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html)
