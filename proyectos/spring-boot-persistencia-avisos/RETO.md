# Las plazas de un centro cívico

Una API pequeña que apunta a vecinos a talleres sin vender dos veces la última plaza. Es el reto de «Spring Boot y persistencia»: otro problema, sin tests preparados y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes decidir un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

Un centro cívico abre las inscripciones un lunes a las 9:00. Hay 40 talleres y 600 vecinos mirando la pantalla. El año pasado entraron 23 personas en un taller de 20, hubo quien se apuntó dos veces y dos coordinadoras se borraron los cambios la una a la otra.

El centro es un supuesto.

## Qué vas a aprender

- Si sabes levantar una API con su base de datos desde cero.
- Si sabes demostrar que una operación es todo o nada, y que aguanta a muchos a la vez.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con el proyecto de este módulo terminado, y Docker en marcha.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

En Windows, usa Git Bash. Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-1-3
mkdir -p retos/talleres/src/main/java/dev/miacademia/workshops
mkdir -p retos/talleres/src/main/resources/db/migration
cp backend/pom.xml retos/talleres/pom.xml
cp backend/src/main/java/dev/miacademia/helpdesk/HelpDeskApplication.java retos/talleres/src/main/java/dev/miacademia/workshops/
docker compose up -d --wait
docker compose exec postgres createdb -U helpdesk talleres
```

En la clase copiada, cambia el paquete a `dev.miacademia.workshops`. El `pom.xml` ya trae las dependencias. Trabaja solo en `retos/talleres`.

**Las reglas del reto.** Sin lecciones, sin mirar tu código de los avisos y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Arranca con su esquema.** La aplicación crea sus tablas con una migración, se niega a arrancar si una entidad no coincide y no lleva ninguna contraseña en el código.
  - **A mano, con la documentación oficial:** [bases de datos](https://docs.spring.io/spring-boot/reference/data/sql.html) y [cómo inicializarlas](https://docs.spring.io/spring-boot/how-to/data-initialization.html) en Spring Boot.
- [ ] **Apuntarse, o todo o nada.** `POST /workshops/{id}/enrollments` ocupa una plaza y crea la inscripción. Quien ya está apuntado recibe `409` y **no** gasta otra plaza. Lo has comprobado mirando las tablas.
  - **A mano, con la guía de la academia:** la sección «Las normas» de esta página.
  - **A mano, con la documentación oficial:** [transacciones](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html) y [errores de acceso a datos](https://docs.spring.io/spring-framework/reference/data-access/dao.html) en Spring.
- [ ] **Cinco plazas son cinco.** Con dos copias de la aplicación y veinte personas distintas a la vez, entran exactamente cinco, cinco veces seguidas.
  - **A mano, con la guía de la academia:** la sección «Veinte a la vez» de esta página.
  - **A mano, con la documentación oficial:** [`UPDATE`](https://www.postgresql.org/docs/18/sql-update.html) en PostgreSQL y [`JdbcClient`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jdbc/core/simple/JdbcClient.html).
- [ ] **Nadie pisa a nadie.** Si dos coordinadoras parten de los mismos datos y cambian la descripción de un taller, la segunda recibe un aviso y el cambio de la primera se conserva. Si alguien se apunta mientras se edita, las plazas siguen cuadrando: para verlo, detén la edición con un punto de interrupción antes de que se guarde y apunta a alguien desde la otra copia.
  - **A mano, con la documentación oficial:** [atributos de versión](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc#version-attributes) en Hibernate.
- [ ] **Una lista que no se multiplica.** `GET /workshops` muestra cada taller con el nombre de quien lo imparte. Con 5 talleres y con 50, el log enseña el mismo número de consultas.
  - **A mano, con la documentación oficial:** [métodos de consulta](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html) en Spring Data JPA.
- [ ] **Un test que lo demuestra.** Un test contra un PostgreSQL real comprueba que apuntarse dos veces no gasta dos plazas. Lo has visto fallar quitando la transacción.
  - **A mano, con la documentación oficial:** [Testcontainers](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html) en Spring Boot.
- [ ] **Publicado y explicado.** La rama está en GitHub y el README del reto cuenta cómo proteges cada norma y qué alternativa descartaste.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Las normas

1. Un taller tiene título, descripción, plazas y una persona que lo imparte. De ella se sabe el nombre.
2. Una inscripción es de una persona, con su correo, a un taller.
3. La misma persona no se apunta dos veces al mismo taller.
4. Nunca hay más inscripciones que plazas.
5. A nadie se le dice que no queda sitio si todavía queda.
6. La tabla del taller guarda cuántas plazas quedan libres, porque la lista lo enseña miles de veces al día. Ese número y las inscripciones tienen que cuadrar siempre.

Los talleres y quien los imparte puedes crearlos con una migración de datos de ejemplo.

## Veinte a la vez

No es lo que se evalúa, así que va dado. Arranca dos copias en dos terminales, con `mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=8081` y con el puerto 8082. En una tercera, adapta el identificador y el cuerpo a los tuyos:

```bash
for i in $(seq 1 20); do
  curl -s -o /dev/null -w "%{http_code}\n" -H "Content-Type: application/json" \
    -d "{\"email\": \"vecino$i@example.com\"}" \
    localhost:$((8081 + i % 2))/workshops/1/enrollments &
done | sort | uniq -c
```

Dice cuántas respuestas hubo de cada código. Después, cuenta las inscripciones en la tabla. Para repetir, usa un taller nuevo cada vez.

## Qué no comprueba

La clave de idempotencia ni la paginación. Tampoco la parte con agente: aquí todo va a mano.

## Para tu portfolio

Escribe un `README.md` en `retos/talleres` con el problema en dos frases, cómo demuestras cada norma y **qué hiciste sin ayuda y qué tuviste que buscar**. Usa solo nombres inventados.

Desde la raíz del repositorio:

```bash
git add retos/talleres
git commit -m "feat: add the workshops challenge"
git push -u origin reto-1-3
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
