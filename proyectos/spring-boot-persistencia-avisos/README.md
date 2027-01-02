# API de avisos con PostgreSQL

La API de un operador de internet deja de guardar los avisos en memoria. Ahora sobreviven a un reinicio, aguantan dos servidores a la vez y cada cambio deja rastro, o no se hace. Es el proyecto del módulo de Spring Boot y persistencia, y une las dos primeras piezas de **HelpDesk IA**.

**Se hace en el ordenador, no en la app.** Partes de tu API del módulo 1.1 y de tu esquema del 1.2. La parte 1 la programas tú. En la parte 2 escribes los tests y un agente programa.

## Para qué sirve

El operador instaló tu API un viernes. El lunes reinició el servidor para actualizarlo y perdió los avisos del fin de semana. Después puso dos copias, para que una cubriera a la otra, y fue peor: un cliente reintentaba en la segunda y salían dos avisos, y dos personas editaban el mismo sin que nadie las avisara.

Además, atención al cliente discute cada semana quién llevaba un caso. El operador pide que los datos **no se pierdan, funcionen igual con varias copias y digan qué pasó**.

El operador es un supuesto y los datos son inventados, pero el problema aparece en cualquier aplicación que pasa de prueba a producción.

## Qué vas a aprender

- Conectar una aplicación a PostgreSQL sin dejar contraseñas en Git.
- Hacer que la aplicación traiga su esquema y se niegue a arrancar si no coincide.
- Cambiar cómo se guardan los datos sin cambiar lo que ve el cliente.
- Decidir dónde empieza y acaba una transacción, y comprobarlo.
- Evitar que se pisen o se dupliquen cambios cuando hay varios servidores.
- Leer el SQL que genera JPA y corregirlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con los proyectos [1.1](https://andresfernandeznad.github.io/mi-academia/m/http-apis/proyecto) y [1.2](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/proyecto) terminados. Este módulo los une: sin ellos no hay de dónde partir.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `mvn -version` debe decir `Java version: 25`.
- [Docker](https://docs.docker.com/get-started/get-docker/) en marcha. `docker compose version` debe responder.
- Para la parte 2, un agente de código, el que prefieras. Mi Academia no usa ni paga ninguno.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Junta los dos módulos y crea la rama,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git merge modulo-1-1 modulo-1-2
git switch -c modulo-1-3
```

Si Git dice `Already up to date`, ya los tenías unidos. Si hay un conflicto en el README, quédate con las dos partes y termina la unión con `git add README.md` y `git commit --no-edit` antes de crear la rama.

**2. Cambia los tests.** Los del módulo 1.1 ya no sirven: los nuevos incluyen lo mismo y además usan la base de datos.

```bash
git rm -r backend/src/test/java/dev/miacademia/helpdesk/grading backend/src/test/resources/grading
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- modulos/1-3 .github/workflows/modulo-1-3.yml
cp -r modulos/1-3/backend .
git add -A
git commit -m "chore: add module 1.3 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente.

**3. Añade las dependencias** a `backend/pom.xml`, junto a las que ya hay. Las versiones las pone Spring Boot:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-flyway</artifactId>
</dependency>
<dependency>
  <groupId>org.flywaydb</groupId>
  <artifactId>flyway-database-postgresql</artifactId>
  <scope>runtime</scope>
</dependency>
<dependency>
  <groupId>org.postgresql</groupId>
  <artifactId>postgresql</artifactId>
  <scope>runtime</scope>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-testcontainers</artifactId>
  <scope>test</scope>
</dependency>
<dependency>
  <groupId>org.testcontainers</groupId>
  <artifactId>testcontainers-postgresql</artifactId>
  <scope>test</scope>
</dependency>
```

**4. Arranca PostgreSQL y ejecuta los tests.** Tienen que fallar: es el punto de partida. Crean su propia base de datos, `helpdesk_api_test`, y no tocan la tuya.

```bash
docker compose up -d --wait
cd backend
mvn test -Dtest=SurvivesRestartTest
```

El aviso desaparece al reiniciar y sale un `404`: por ahí empieza el primer objetivo. Los tests ponen su propia dirección, usuario y contraseña, así que funcionan aunque todavía no hayas configurado la conexión. Configúrala igualmente: sin ella, tu aplicación no arranca fuera de los tests.

**5. Trabaja objetivo a objetivo,** en el orden de la lista. Para ver la API funcionando con tu base de datos, cambia el nombre de la variable por el que hayas elegido:

```bash
HELPDESK_DB_PASSWORD=helpdesk mvn spring-boot:run
```

Las personas del equipo (`ana@example.com`, `luis@example.com` y `eva@example.com`) las crea `database/sample-data.sql`. Si no lo cargaste en el módulo anterior, primero aplica las migraciones arrancando la aplicación y después, desde la raíz, ejecuta `docker compose exec postgres psql -U helpdesk -f sample-data.sql`.

**6. Sube tu trabajo** cuando quieras, aunque queden tests en rojo:

```bash
git add -A
git commit -m "feat: store tickets in PostgreSQL"
git push -u origin modulo-1-3
```

Cada push a `modulo-1-3` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples y qué falla.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Sobrevivir a un reinicio.** La aplicación aplica tus migraciones al arrancar, y un aviso sigue ahí, con su versión, después de apagarla. Tests: `SurvivesRestartTest`. Lecciones 1 a 6.
  - **A mano, con la guía de la academia:** la sección «De la memoria a las tablas» y las lecciones [1](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/configuracion), [2](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/migraciones-al-arrancar) y [4](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/entidades).
- [ ] **El mismo contrato.** Quien usa la API no nota que has cambiado dónde se guarda. Tests: `RegisterTicketTest`, `ExplainErrorsTest` y `CorrectTicketTest`. Lecciones 7 y 10.
  - **A mano, con la guía de la academia:** la sección «Lo que precisa el contrato» y la [lección 7](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/entidad-o-dto).
- [ ] **Editar desde dos servidores.** Dos copias de tu aplicación comparten la base de datos, y nadie pisa el cambio de otra persona. Tests: `ConcurrentEditTest`. Lección 13.
  - **A mano, con la documentación oficial:** [atributos de versión](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc#version-attributes) en Hibernate y [cómo decide `save` si algo es nuevo](https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html) en Spring Data JPA.
- [ ] **Reintentar contra dos servidores.** Diez envíos con la misma clave, repartidos entre dos copias, crean un solo aviso. Un reintento tardío recibe la respuesta original. Tests: `SafeRetryTest`. Lecciones 3 y 14.
  - **A mano, con la guía de la academia:** la sección «Recordar la respuesta» y la [lección 14](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/errores-de-unicidad).
- [ ] **Historial, o todo o nada.** Asignar un caso deja constancia. Si no se puede apuntar, tampoco se asigna. Tests: `HistoryTest`. Lecciones 8, 9 y 10.
  - **A mano, con la guía de la academia:** la sección «El historial», para las reglas.
  - **A mano, con la documentación oficial:** [usar @Transactional](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html) en Spring.
- [ ] **Tests propios contra PostgreSQL.** Parte 2. Tus tests del listado usan ahora una base de datos real y comprueban un caso nuevo. Están fuera de los paquetes `persistence` y `grading`.
  - **A mano, con la guía de la academia:** la sección «Parte 2» y la [lección 15](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/probar-con-postgres). La corrección solo ve que existen y pasan: si prueban algo lo compruebas tú, rompiendo el listado a propósito.
- [ ] **Listado desde la base de datos.** Parte 2. Filtra y pagina en PostgreSQL, sin traer toda la tabla ni lanzar una consulta por aviso. Tests: `PendingListTest`. Lecciones 5, 11 y 12.
  - **Con un agente:** escribe él todo el código, sin permiso para tocar tus tests, el contrato ni las migraciones ya subidas.

### Los compruebas tú

- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código.
  - **A mano, con la guía de la academia:** la sección «Parte 1: a mano». Preguntar un concepto sí vale.
- [ ] **Ningún secreto en Git.** `application.properties` no tiene ninguna contraseña y, sin la variable, la aplicación no funciona en lugar de usar un valor por defecto.
  - **A mano, con la documentación oficial:** [configuración externa](https://docs.spring.io/spring-boot/reference/features/external-config.html) en Spring Boot.
- [ ] **El contrato dice la verdad.** `contract/openapi.yaml` describe las dos rutas del historial y aclara que `assignee` es un correo del equipo. Has subido `info.version`.
  - **A mano, con la documentación oficial:** [rutas](https://learn.openapis.org/specification/paths.html) en OpenAPI.
- [ ] **Encuentra tu N+1.** Con el log de SQL activado, has contado las consultas de un historial con eventos de dos y de cuatro personas distintas. El número es el mismo, y en `backend/NOTAS.md` está el antes y el después.
  - **A mano, con la guía de la academia:** la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/n-mas-1).
- [ ] **Rompe una transacción.** Has quitado `@Transactional` del método que asigna, has escrito en `NOTAS.md` qué esperabas que pasara y qué test lo ha detectado. Después lo has vuelto a poner.
  - **A mano, con la guía de la academia:** las lecciones [8](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/transactional) y [9](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/trampas-transactional).
- [ ] **Revisa al agente.** Has leído el cambio entero y el SQL que genera, y has apuntado qué corregiste y por qué.
  - **A mano, con la guía de la academia:** la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios), del módulo «Desarrollar con agentes».
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: qué pasa, paso a paso, si el mismo envío llega a la vez a los dos servidores y el primero se cae a la mitad.
  - **A mano, con la guía de la academia:** repasa antes la [lección 14](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/errores-de-unicidad). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

Cambias cómo se guarda, no lo que se ofrece. Lo que ya hacía bien tu controlador, como leer un cambio parcial o explicar errores, debería quedarse casi igual. Si tienes que tocarlo mucho, pregúntate si tenía dentro reglas que son del servicio.

Mientras tanto, el listado de la parte 2 del módulo 1.1 puede dejar de funcionar. Quítalo o haz que responda con un error: lo rehará el agente.

### De la memoria a las tablas

1. Configura la conexión y comprueba que al arrancar se aplican tus migraciones `V1`, `V2` y `V3`. Si ya las lanzaste con Maven sobre tu base de datos, Flyway lo sabe y no las repite.
2. Escribe las entidades de las tablas que uses. Con `ddl-auto=validate`, si no coinciden, no arranca y te dice la columna.
3. Lo que falte en el esquema va en una migración nueva, `V4` en adelante. Las tres primeras no se tocan.

Tres detalles que no se adivinan:

- **La fecha.** Java mide con más precisión que PostgreSQL. El contrato promete milisegundos: recorta con `truncatedTo(ChronoUnit.MILLIS)` **antes** de guardar, o el aviso que devuelves al crearlo no será igual que el que lees después.
- **La clave.** En la tabla es un `uuid`, pero en la URL puede llegar cualquier texto. `GET /tickets/no-existe` sigue siendo un `404`. `UUID.fromString` lanza `IllegalArgumentException` cuando el texto no vale.
- **El cierre.** `closed_at` no sale en la API, pero tu tabla lo exige: se pone al pasar a `CLOSED` y se quita al reabrir.

### Lo que precisa el contrato

En el módulo 1.1, `assignee` era un texto cualquiera. Ahora hay una tabla de personas, así que el contrato se precisa:

- `assignee` es el **correo** de alguien del equipo, también en las respuestas. No se distinguen mayúsculas al buscarlo.
- Si no existe nadie con ese correo, `422` con el campo `assignee`.
- `null` sigue quitando la asignación.

Busca a la persona con un método de repositorio. En [los nombres de consulta](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html) está cómo ignorar las mayúsculas.

### Recordar la respuesta

Las reglas son las del módulo 1.1, pero el mapa en memoria de un servidor no lo ve el otro. Necesitas una tabla. Decide tú sus columnas pensando en esto:

- Misma clave y mismo contenido: la respuesta **del primer intento**, aunque el aviso haya cambiado después y aunque la aplicación se haya reiniciado. También el mismo `ETag`.
- Misma clave y otro contenido: `422`. Tienes que poder comparar.
- Si registrar el aviso falla, la clave queda libre.

Los tests arrancan las dos copias dentro del mismo proceso. Una variable `static` los engañaría, pero no a dos servidores de verdad: la memoria no vale.

Para guardar un `record` en una columna `text`, pide un `JsonMapper` de Jackson en el constructor, igual que otro bean: `writeValueAsString(objeto)` lo convierte en texto y `readValue(texto, Tipo.class)` lo recupera.

Aquí las claves se guardan para siempre. En un servicio real caducan a los pocos días; dilo en tu portfolio si te preguntan.

### El historial

La tabla `ticket_events` ya existe. La API la enseña así:

| Petición | Respuesta |
| --- | --- |
| `GET /tickets/{id}/events` | `200` con una lista, lo más antiguo primero. Cada evento tiene `type`, `agent` (un correo o `null`) y `createdAt` |
| `POST /tickets/{id}/events` con `{"type": "REPLY", "agent": "ana@example.com"}` | `201` con el evento. `type` es `REPLY` o `NOTE`, y `agent` es opcional |

- Un tipo desconocido, o `ASSIGNED`, es un `422` con el campo `type`. Un correo que no existe, `422` con `agent`. Un aviso que no existe, `404`.
- `ASSIGNED` lo apunta solo la aplicación, cuando un `PATCH` pone a una persona **distinta** de la que había. Quitar la asignación o repetir la misma persona no deja evento.
- El cambio del aviso y su evento se guardan juntos o no se guarda ninguno.

## Parte 2: con un agente

**El encargo:** «El listado de pendientes tiene que salir de la base de datos, igual de correcto que antes y sin volverse lento cuando haya 200.000 avisos».

El contrato de `GET /tickets` es el que escribiste en el módulo 1.1 y no cambia.

1. **Instrucciones.** Añade a tu `AGENTS.md`, en «Mi proyecto», cómo se arranca la aplicación con su base de datos y que no se edita una migración ya subida.
2. **Tests.** Haz que tus tests del listado usen Testcontainers. Añade uno que compruebe un caso que en memoria no podía fallar y en una base de datos sí: decide cuál. Míralos fallar.
3. **Construcción.** Encárgaselo al agente en una sesión limpia. Dile también qué no quieres: filtrar en Java ni una consulta por aviso.
4. **Revisión.** Lee el cambio y el SQL del log. Copia la consulta en `psql` con `EXPLAIN` y mira si usa el índice que creaste en el módulo 1.2.

Los tests oficiales de esta parte no vienen en tu copia, para que pienses primero los tuyos. Están en la [rama del corrector](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader): míralos solo después. Son los del módulo 1.1 más uno que cuenta las consultas.

## Qué no practica

Los tests no miran *open-in-view*: desactívalo tú al principio, como dice la lección 11. Este proyecto no usa perfiles, `Specification`, cambios masivos ni listas `@OneToMany`. Están en las lecciones porque te los encontrarás en casi cualquier proyecto. Tampoco hay usuarios: quién puede asignar un caso es del módulo de seguridad.

Además, aquí amplías tu propio código. Arrancar una aplicación ajena, averiguar por qué va lenta o se cuelga, cambiar una columna en uso y revisar lo de otros se practican después, en el taller [El almacén que nadie mantiene](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/taller).

## Para tu portfolio

Añade al README de tu repositorio un apartado propio con:

1. **El problema** en dos frases: qué pasa con los datos cuando se reinicia un servidor o cuando hay dos.
2. **Una demo** que se siga en tres minutos: arranca dos copias en puertos distintos (`--server.port`), registra en una, edita en la otra y reintenta.
3. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, dónde empieza la transacción de una asignación.
4. **Un antes y un después medido:** cuántas consultas lanzaba el historial y cuántas lanza.
5. **Cómo trabajaste con el agente:** qué entregó que parecía bien y no lo estaba.
6. **Qué venía dado:** el contrato del módulo 1.1, las dependencias y los tests de corrección. El operador es un supuesto.

Usa solo datos inventados: nunca nombres, teléfonos ni averías reales.

Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain persistence"
git switch main
git merge modulo-1-3
git push
```
