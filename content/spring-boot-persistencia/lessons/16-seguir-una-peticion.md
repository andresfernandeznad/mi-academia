---
id: seguir-una-peticion
title: "Entrar en una aplicación que no has escrito"
minutes: 10
sources:
  - https://docs.spring.io/spring-boot/reference/features/logging.html
  - https://docs.spring.io/spring-framework/reference/core/aop/proxying.html
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Primer objetivo de «Los compruebas tú»: con la aplicación arrancada, sigue una confirmación con el depurador y contesta a «El mapa»."
  learn: "A orientarte en una aplicación ajena con pruebas, no con suposiciones."
  workshop: true
---
## Por qué importa

En un trabajo casi nunca empiezas de cero. El primer día te dan un repositorio con 300 clases y una queja: «al reprogramar una visita, a veces avisa a otro técnico». Leerlo entero lleva semanas. Seguir **una** petición lleva una hora.

## Idea central

**Primero, el mapa. Diez minutos y cuatro sitios:**

| Mira | Te dice |
| --- | --- |
| `pom.xml` | Versiones, y si usa JPA, mensajería o seguridad |
| `db/migration` | El modelo de datos de verdad, y su historia |
| `application.properties` | Con qué habla: bases de datos, otros sistemas |
| Los controladores | Qué sabe hacer. Busca `Mapping(` en todo el proyecto |

**Después, una petición, de la ruta al SQL.** Busca la ruta en el código, pon un punto de interrupción en la primera línea del **servicio**, arranca en modo depuración y lanza la petición con `curl`. Cuando se pare, mira tres cosas:

1. **La pila de llamadas.** Entre el controlador y tu servicio hay marcos como `VisitService$$SpringCGLIB$$0` y `TransactionInterceptor`. Son el proxy: si aparece `TransactionInterceptor`, hay transacción. Si no, no la hay, diga lo que diga la anotación.
2. **Las variables.** Una relación sin cargar se ve como `Technician$HibernateProxy`. Cuidado: **desplegarla en el depurador la carga**, y lanza una consulta que sin ti no existiría.
3. **Lo que pasa al avanzar.** Ejecuta línea a línea con el log a la vista. El `UPDATE` no sale al cambiar el objeto, sino al acabar la transacción.

**El SQL, con sus valores.** El primero enseña la consulta con `?`; el segundo, qué llevaba cada `?`:

```properties
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.orm.jdbc.bind=TRACE
```

El segundo, solo en tu máquina: escribe nombres y teléfonos de clientes en el log. Para una sola ejecución, sin tocar ningún fichero: `mvn spring-boot:run -Dspring-boot.run.arguments=--logging.level.org.hibernate.SQL=DEBUG`.

**Una traza larga se lee de abajo arriba.** Spring envuelve los errores unos en otros:

```
org.springframework.dao.DataIntegrityViolationException: could not execute statement …
    at org.springframework.orm.jpa.… (30 líneas que no son tuyas)
Caused by: org.hibernate.exception.ConstraintViolationException: …
Caused by: org.postgresql.util.PSQLException: ERROR: duplicate key value violates
  unique constraint "visits_technician_starts_at_uq"
```

Ve al **último `Caused by`**: ahí está lo que pasó, con el nombre de la restricción. Después, sube hasta la primera línea de **vuestro paquete**: ahí está quién lo provocó.

**Apúntalo mientras lo sigues.** Cinco líneas: ruta, clases, tablas, dónde empieza y acaba la transacción, y qué sale fuera. Es lo que preguntarás la próxima vez, y suele ser la primera mejora útil de un README.

## Error típico

Leer el código y dar por bueno lo que parece hacer. Una anotación que no se ejecuta, una propiedad que pisa otra o un proxy que falta no se ven leyendo: se ven ejecutando.

Una IA resume bien un proyecto ajeno, y se equivoca justo ahí: dice que «se ejecuta en una transacción» porque ha visto `@Transactional`. Pídele el recorrido y **comprueba con el depurador** los dos puntos de los que dependa tu cambio.

## Fuentes

- [Spring Boot: Logging](https://docs.spring.io/spring-boot/reference/features/logging.html)
- [Spring Framework: proxies](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html)
