---
id: probar-con-postgres
title: "Tu primer test contra un PostgreSQL de verdad"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/testing/testcontainers.html
  - https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html
---
## Por qué importa

Lo que has aprendido en este módulo falla en la base de datos: restricciones, versiones, consultas. Un test que la sustituye por un objeto falso no lo ve. Y uno que usa tu base de datos local depende de lo que dejaste ayer.

## Idea central

**Testcontainers** arranca un PostgreSQL en Docker para los tests y lo tira al terminar. Necesita Docker en marcha y dos dependencias, `spring-boot-testcontainers` y `org.testcontainers:testcontainers-postgresql`, las dos con `<scope>test</scope>`.

```java
@TestConfiguration(proxyBeanMethods = false)
class TestDatabaseConfiguration {

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgres() {
        return new PostgreSQLContainer("postgres:18");
    }
}
```

`@ServiceConnection` le da a Spring Boot la dirección y la contraseña de ese contenedor. Ganan a las de `application.properties`. Después, tus migraciones se aplican solas, como en producción.

```java
@SpringBootTest
@Import(TestDatabaseConfiguration.class)
class VisitServiceTest {

    @Autowired VisitService service;
    @Autowired VisitRepository visits;

    @Test
    void finishingAVisitIsSaved() {
        UUID id = service.plan("Calle Mayor 3").id();

        service.finish(id, List.of("cable"));

        assertThat(visits.findById(id).orElseThrow().isDone()).isTrue();
    }
}
```

- La clase es `org.testcontainers.postgresql.PostgreSQLContainer`.
- La primera vez descarga la imagen. Después, Spring reutiliza la aplicación y el contenedor entre las clases de test que tienen la misma configuración.
- Lo que guarda un test lo ven los demás. Haz que cada uno cree **sus** datos y mire solo esos, en vez de contar todas las filas.

Con la API se prueba igual: añade `@AutoConfigureMockMvc` y usa `MockMvcTester`, como en la [guía de Spring Boot](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-probar).

Aquí tienes lo justo para empezar. Qué probar en cada nivel lo verás en el módulo de tests.

## Error típico

Poner `@Transactional` en la clase de test. Es cómodo, porque Spring deshace los datos al acabar cada test. Pero todo ocurre en **una** transacción que nunca se confirma: no ves los errores que salen al confirmar, las relaciones `LAZY` cargan aunque en producción fallen y las entidades salen del contexto de persistencia, no de la tabla.

Las IA suelen proponer H2, una base de datos en memoria, para no necesitar Docker. Es otra base de datos: no entiende todo el SQL de tus migraciones ni se comporta igual ante la concurrencia.

## Fuentes

- [Spring Boot: Testcontainers](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html)
- [Spring Framework: Transaction Management in tests](https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html)
