---
id: migraciones
title: "Migraciones: cambiar el esquema con datos dentro"
minutes: 10
sources:
  - https://docs.spring.io/spring-boot/how-to/data-initialization.html
  - https://github.com/flyway/flyway/blob/main/documentation/Reference/Commands/Validate.md
  - https://www.postgresql.org/docs/18/sql-altertable.html
---
## Por qué importa

En tu ordenador, la tabla tiene una columna que en producción no existe, porque alguien la añadió a mano y no lo apuntó. El despliegue falla. Con el código esto no pasa, porque está en Git. El esquema también puede estarlo.

## Idea central

Una **migración** es un fichero SQL numerado que lleva el esquema de una versión a la siguiente. Una herramienta como **Flyway** aplica, en orden, las que faltan:

```text
db/migration/
  V1__create_visits.sql
  V2__add_visit_cost.sql
```

El nombre es `V`, la versión, **dos** guiones bajos y una descripción. Flyway apunta en una tabla qué ha aplicado y la huella (*checksum*) de cada fichero. De ahí sale la regla principal: **una migración aplicada no se edita**. Si te equivocaste, escribe la siguiente. Si cambias una ya aplicada, la validación falla porque la huella no coincide.

En PostgreSQL, casi todo cambio de esquema cabe en una transacción. Flyway ejecuta cada migración dentro de una, así que si falla a la mitad no queda nada a medias.

**Con datos dentro hay que pensar en las filas que ya existen.** Una columna obligatoria sin valor por defecto falla si la tabla no está vacía. Tienes que decir qué valor les toca:

```sql
ALTER TABLE visits ADD COLUMN cost numeric(10,2);
UPDATE visits SET cost = 0 WHERE result = 'NOT_HOME';
UPDATE visits SET cost = 35 WHERE cost IS NULL;
ALTER TABLE visits ALTER COLUMN cost SET NOT NULL;
```

Un `UPDATE` de la tabla entera vale para tablas pequeñas. En una grande y en uso se hace por partes, como explica la lección «Migrar una tabla grande sin parar».

**Y en la aplicación que sigue funcionando.** Durante un despliegue conviven la versión vieja y la nueva. Si `cost` es obligatoria y no tiene `DEFAULT`, los `INSERT` de la vieja empiezan a fallar. La forma segura es en fases: primero añades algo que la versión vieja pueda ignorar, después despliegas el código que lo usa y, al final, quitas lo que sobra.

## Error típico

Renombrar una columna en un solo paso. La aplicación vieja pregunta por un nombre que ya no existe hasta que termina el despliegue.

Las IA suelen «arreglar» una migración que falla editando la que ya está aplicada, o proponen borrar la base de datos. En tu ordenador funciona. En producción, lo primero no arranca y lo segundo pierde los datos.

## Fuentes

- [Spring Boot: Database Initialization](https://docs.spring.io/spring-boot/how-to/data-initialization.html)
- [Flyway: Validate](https://github.com/flyway/flyway/blob/main/documentation/Reference/Commands/Validate.md)
- [PostgreSQL: ALTER TABLE](https://www.postgresql.org/docs/18/sql-altertable.html)
