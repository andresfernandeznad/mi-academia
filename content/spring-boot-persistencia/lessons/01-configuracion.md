---
id: configuracion
title: "Configuración, perfiles y secretos"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/features/external-config.html
  - https://docs.spring.io/spring-boot/reference/features/profiles.html
  - https://docs.spring.io/spring-boot/reference/data/sql.html
---
## Por qué importa

La misma aplicación se conecta a la base de datos de tu portátil, a la de los tests y a la de producción. Si la dirección y la contraseña están en el código, cambiar de entorno obliga a recompilar, y la contraseña queda en Git para siempre.

## Idea central

El código es el mismo en todas partes; **lo que cambia entre entornos llega de fuera**. Spring Boot lo lee de `application.properties`, y ahí puedes dejar un hueco:

```properties
spring.datasource.url=${AGENDA_DB_URL:jdbc:postgresql://localhost:5432/agenda}
spring.datasource.username=${AGENDA_DB_USER:agenda}
spring.datasource.password=${AGENDA_DB_PASSWORD}
```

`${NOMBRE:valor}` busca una variable de entorno y, si no está, usa lo que va tras los dos puntos. La contraseña no tiene valor por defecto a propósito: si falta, tiene que notarse.

Una misma propiedad puede venir de varios sitios. De menos a más prioridad:

| Dónde | Para qué |
| --- | --- |
| `application.properties` | Lo común a todos |
| `application-demo.properties` | Lo que cambia con el **perfil** `demo` |
| Variables de entorno | Lo que pone cada servidor: direcciones y secretos |
| Argumentos al arrancar (`--server.port=9090`) | Una prueba puntual |

`SPRING_DATASOURCE_URL` es la variable de `spring.datasource.url`: mayúsculas y guiones bajos.

**Un perfil es un conjunto de ajustes con nombre.** Se activa con `SPRING_PROFILES_ACTIVE=demo`. Sirve para diferencias conocidas, como más detalle en el log. No sirve para guardar secretos: su fichero también va a Git.

**Qué pasa al arrancar.** Con el driver de PostgreSQL y una dirección, Spring Boot crea un `DataSource`: un **grupo de conexiones** abiertas que se prestan y se devuelven, porque abrir una por petición es caro. Lo gestiona HikariCP, con 10 conexiones como máximo si no dices otra cosa. Cuando están todas prestadas, la siguiente petición espera.

## Error típico

Subir la contraseña «solo un momento». Borrarla en el commit siguiente no la quita del historial: hay que **cambiarla**, no solo borrarla.

Dejar sin definir una variable tampoco da siempre un error claro. Si falta `AGENDA_DB_PASSWORD`, Spring Boot puede enviar a PostgreSQL el texto `${AGENDA_DB_PASSWORD}`, tal cual, y lo que ves es un fallo de autenticación.

Las IA suelen arreglarlo con `${AGENDA_DB_PASSWORD:postgres}`. Arranca, sí, pero ahora nadie se entera de que en producción falta el secreto.

## Fuentes

- [Spring Boot: Externalized Configuration](https://docs.spring.io/spring-boot/reference/features/external-config.html)
- [Spring Boot: Profiles](https://docs.spring.io/spring-boot/reference/features/profiles.html)
- [Spring Boot: SQL Databases](https://docs.spring.io/spring-boot/reference/data/sql.html)
