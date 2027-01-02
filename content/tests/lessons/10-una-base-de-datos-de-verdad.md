---
id: una-base-de-datos-de-verdad
title: "Una base de datos de verdad"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/testing/testcontainers.html
  - https://java.testcontainers.org/test_framework_integration/manual_lifecycle_control/
  - https://testcontainers.com/guides/
outside:
  open: "Docker en marcha y dos terminales."
  how: "En una, ejecuta uno de tus tests con Testcontainers. En la otra, repite «docker ps» mientras dura: verás aparecer un PostgreSQL con un puerto al azar, y otro contenedor de Testcontainers que se encarga de borrarlo. Al terminar, no queda ninguno."
  learn: "Qué hace Testcontainers por ti, y por qué necesita Docker encendido."
---
## Por qué importa

En el taller se probaba con H2, una base de datos en memoria, rápida y sin instalar nada. Todo en verde. En producción, con PostgreSQL, `on conflict do nothing` y las fechas con zona no se comportaban igual. El SQL se había probado contra una base de datos que nadie usa.

## Idea central

El SQL solo se prueba **contra la base de datos que lo va a ejecutar**, con su versión. Las restricciones, los tipos, los bloqueos y el plan son suyos. Un doble de tu repositorio, o una base parecida, no te dirá nada de eso.

**Testcontainers** arranca un contenedor de Docker desde el test, espera a que esté listo y lo borra al final. Nadie instala nada ni comparte una base de datos con el resto del equipo.

Ya lo viste en el módulo de Spring Boot. Con `@ServiceConnection`, Spring toma de ahí la dirección, el usuario y la contraseña:

```java
@TestConfiguration(proxyBeanMethods = false)
class Database {
  @Bean
  @ServiceConnection
  PostgreSQLContainer postgres() {
    return new PostgreSQLContainer("postgres:18");
  }
}
```

```java
@JdbcTest
@AutoConfigureTestDatabase(replace = Replace.NONE) // No la cambies por una en memoria
@Import({Repairs.class, Database.class})
class RepairsTest { … }
```

Tus migraciones se ejecutan al arrancar, así que **también se están probando**.

**Uno para todos.** Arrancar PostgreSQL cuesta unos segundos; vaciar una tabla, milisegundos. Como *bean*, el contenedor vive lo que viva el contexto de Spring, y las clases que comparten configuración comparten contenedor.

**Cada test, sus datos.** `@JdbcTest` y `@DataJpaTest` abren una transacción por test y la **deshacen** al final: lo que inserta uno no lo ve el siguiente. Dos avisos:

- los números de una secuencia no se deshacen: no cuentes con que el primer id sea 1;
- si el código que pruebas abre **su propia** transacción en otro hilo, como pasa con un servidor de verdad, no hay nada que deshacer. Ahí limpias tú, o usas datos que no choquen.

**Qué merece un test aquí:**

- las consultas con fronteras: fechas, `null`, lo que empieza antes y acaba después;
- lo que garantiza la base de datos: que el segundo registro igual se rechaza;
- lo que se escribe y se vuelve a leer: una fecha con zona, un texto con `ñ`;
- que una orden toca **solo** la fila que debe.

Para esto último, guarda siempre **una fila de más**. Con una sola en la tabla, un `update` sin `where` parece correcto.

## Error típico

Probar un método sencillo que trae Spring Data, como `save` y `findById`. Ya lo probaron ellos. Prueba tus consultas.

Una IA propone H2 «para que los tests sean rápidos» con bastante frecuencia: durante años fue lo habitual. Pide PostgreSQL de forma expresa.

## Fuentes

- [Spring Boot: Testcontainers](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html)
- [Testcontainers: un contenedor para todos](https://java.testcontainers.org/test_framework_integration/manual_lifecycle_control/)
- [Testcontainers: guías](https://testcontainers.com/guides/)
