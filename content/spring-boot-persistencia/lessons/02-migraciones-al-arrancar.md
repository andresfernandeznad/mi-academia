---
id: migraciones-al-arrancar
title: "Que la aplicación traiga su esquema"
minutes: 7
sources:
  - https://docs.spring.io/spring-boot/how-to/data-initialization.html
  - https://documentation.red-gate.com/flyway/flyway-concepts/migrations
---
## Por qué importa

Despliegas una versión que usa una columna nueva y alguien olvida crearla antes. Todo arranca bien y, diez minutos después, falla la primera petición que la toca. Si la aplicación aplica sus migraciones y comprueba el esquema al arrancar, el error sale antes de atender a nadie.

## Idea central

En el módulo anterior lanzabas las migraciones con Maven. Con `spring-boot-starter-flyway` y `flyway-database-postgresql`, las lanza la aplicación al arrancar, **antes** de preparar JPA. Las busca donde ya están: `classpath:db/migration`, es decir, `src/main/resources/db/migration`.

El orden es este:

1. Se abre la conexión.
2. Flyway mira `flyway_schema_history`, comprueba que nadie ha editado una migración ya aplicada y ejecuta las que faltan.
3. Hibernate compara tus clases con las tablas.
4. El servidor empieza a aceptar peticiones.

Si falla cualquiera, la aplicación **no arranca**. Si arrancan dos copias a la vez, Flyway usa un bloqueo: una migra y la otra espera.

El paso 3 se decide con `spring.jpa.hibernate.ddl-auto`:

| Valor | Qué hace |
| --- | --- |
| `validate` | Comprueba que existen las tablas y columnas, con tipos compatibles. No cambia nada |
| `none` | Nada. Es lo que se usa con PostgreSQL si no dices otra cosa |
| `update` | Intenta añadir lo que falta |
| `create` y `create-drop` | **Borra** las tablas que conoce y las crea de nuevo |

Con migraciones, usa `validate`: el esquema tiene un solo dueño, y son tus ficheros SQL. `validate` no mira índices ni restricciones `CHECK`. Eso lo sigue garantizando la migración.

## Error típico

Dejar `ddl-auto=update` «para ir más rápido». No sabe renombrar: si cambias `address` por `street`, crea una columna vacía y deja la otra con los datos. Tampoco queda escrito qué cambió ni cuándo.

Ante `Migration checksum mismatch`, una IA suele proponer `repair` o borrar la base de datos. El mensaje dice otra cosa: alguien ha editado una migración ya aplicada. Lo correcto es deshacer esa edición y escribir una migración nueva.

## Fuentes

- [Spring Boot: Database Initialization](https://docs.spring.io/spring-boot/how-to/data-initialization.html)
- [Flyway: Migrations](https://documentation.red-gate.com/flyway/flyway-concepts/migrations)
