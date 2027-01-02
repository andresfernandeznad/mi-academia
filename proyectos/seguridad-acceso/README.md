# La API sale a internet

Los técnicos van a abrir HelpDesk IA desde el móvil, así que deja de estar escondida en la oficina. Le pones entrada, sesión y permisos: cada uno ve lo suyo, quien se va deja de entrar y los datos de los clientes no se guardan para siempre. Es el proyecto del módulo de seguridad web.

**Se hace en el ordenador, no en la app.** Partes de tu API del módulo 1.3. La parte 1 la programas tú. En la parte 2 escribes los tests y un agente programa.

## Para qué sirve

Hasta ahora, quien conocía la dirección de la API podía leer el teléfono de cualquier cliente. El operador lo descubrió por las malas: un técnico que se fue en marzo seguía consultando avisos en mayo, y nadie sabía qué había mirado.

Ahora quiere abrirla a internet para que los técnicos la usen en la calle. Pide tres cosas: **que entre quien tiene que entrar, que cada uno vea lo que le toca y que no se guarden datos que ya no hacen falta**.

El operador es un supuesto y los datos son inventados, pero estas tres peticiones están en casi cualquier aplicación de empresa.

## Qué vas a aprender

- Poner una entrada propia en Spring Security sabiendo qué hace cada pieza.
- Mantener la sesión con varios servidores y cortarla cuando alguien se va.
- Separar los permisos que dependen del rol de los que dependen del dato.
- Evitar que otra web actúe en nombre de tu equipo.
- Frenar a quien prueba contraseñas sin dejar fuera a tu gente.
- Encargar a un agente la limpieza de datos personales y comprobar que no queda ninguna copia.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con el proyecto [1.3](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/proyecto) terminado. Este módulo lo amplía: sin él no hay de dónde partir.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `mvn -version` debe decir `Java version: 25`.
- [Docker](https://docs.docker.com/get-started/get-docker/) en marcha. `docker compose version` debe responder.
- Para la parte 2, un agente de código, el que prefieras. Mi Academia no usa ni paga ninguno.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama,** desde la raíz de tu repositorio y con el 1.3 ya unido a `main`:

```bash
git switch main
git pull
git switch -c modulo-1-5
```

**2. Cambia los tests.** Los del módulo 1.3 no saben entrar, así que ahora fallarían todos. Los nuevos comprueban también que lo importante del contrato sigue en pie.

```bash
git rm -r backend/src/test/java/dev/miacademia/helpdesk/persistence backend/src/test/resources/grading
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- modulos/1-5 .github/workflows/modulo-1-5.yml
cp -r modulos/1-5/backend .
git add -A
git commit -m "chore: add module 1.5 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente.

**3. Añade las dependencias** a `backend/pom.xml`, junto a las que ya hay. Las versiones las pone Spring Boot:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-security</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-session-jdbc</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-security-test</artifactId>
  <scope>test</scope>
</dependency>
```

Desde ese momento, todo responde 401. Es lo que hace Spring Security hasta que le dices otra cosa.

**4. Prepara las tablas** con dos migraciones nuevas. Los tests crean a su gente directamente en la base de datos, así que estos nombres no los eliges tú:

- En `agents`: `password_hash`, de texto y que admite `null`; `role`, con `COORDINATOR` o `TECHNICIAN` y `TECHNICIAN` por defecto; y cómo sabes si sigue en el equipo, que lo decides tú, con un valor por defecto.
- Las tablas de las sesiones. Copia [el esquema oficial para PostgreSQL](https://github.com/spring-projects/spring-session/blob/main/spring-session-jdbc/src/main/resources/org/springframework/session/jdbc/schema-postgresql.sql), sin cambiar los nombres. Tu esquema tiene un solo dueño, Flyway: pon también `spring.session.jdbc.initialize-schema=never`.

**5. Ejecuta los tests.** Tienen que fallar: es el punto de partida.

```bash
docker compose up -d --wait
cd backend
mvn test -Dtest=LoginTest
```

Usan su propia base de datos, `helpdesk_security_test`, y no tocan la tuya.

**6. Trabaja objetivo a objetivo,** en el orden de la lista.

**7. Sube tu trabajo** cuando quieras, aunque queden tests en rojo:

```bash
git add -A
git commit -m "feat: log in with a session"
git push -u origin modulo-1-5
```

Cada push a `modulo-1-5` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples y qué falla.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Entrar y salir.** Con correo y contraseña se abre una sesión; al salir, se cierra de verdad. Ni la respuesta ni el tiempo dicen qué correos existen. Tests: `LoginTest`. Lecciones 2, 3 y 4.
  - **A mano, con la guía de la academia:** la sección «La entrada», para las reglas, y la [lección 3](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/sesiones-y-cookies).
  - **A mano, con la documentación oficial:** [autenticar y guardar la sesión a mano](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html#store-authentication-manually) en Spring Security.
- [ ] **Una sesión en los dos servidores.** Quien entra en uno está dentro en el otro, quien sale de uno sale de los dos y un reinicio no echa a nadie. Tests: `SharedSessionTest`. Lección 3.
  - **A mano, con la documentación oficial:** [Spring Session con JDBC](https://docs.spring.io/spring-session/reference/configuration/jdbc.html).
- [ ] **Cada uno ve lo suyo.** Un técnico trabaja con sus avisos y los demás no existen para él, tampoco en el listado. Lo que nadie ha decidido está cerrado. Tests: `PermissionsTest`. Lecciones 5 y 6.
  - **A mano, con la guía de la academia:** la sección «Quién puede qué» y la [lección 6](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/permisos-por-dato).
  - **A mano, con la documentación oficial:** [autorizar peticiones](https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html) en Spring Security.
- [ ] **Nadie actúa en tu nombre.** Otra web no puede usar tu sesión y el historial lo firma quien ha entrado, no quien diga la petición. Tests: `ForgeryTest`. Lecciones 6, 7 y 8.
  - **A mano, con la documentación oficial:** [CSRF para aplicaciones de una página](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html#csrf-integration-javascript-spa) en Spring Security.
- [ ] **Altas y bajas.** Quien coordina añade gente y la da de baja. Quien se va deja de estar dentro en la petición siguiente, y su historial se conserva. Tests: `TeamTest`. Lecciones 2 y 3.
  - **A mano, con la guía de la academia:** la sección «El equipo» y la [lección 2](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/contrasenas).
  - **A mano, con la documentación oficial:** para cortar a quien se va, [un filtro propio](https://docs.spring.io/spring-security/reference/servlet/architecture.html#adding-filters-to-chain) o [buscar sus sesiones](https://docs.spring.io/spring-session/reference/api.html#api-findbyindexnamesessionrepository) y borrarlas. Elige una.
- [ ] **Probar contraseñas no sale gratis.** Tras cinco fallos, esa cuenta espera, en los dos servidores y aunque el correo no exista. Tests: `GuessingTest`. Lección 11.
  - **A mano, con la guía de la academia:** la sección «Demasiados intentos» y la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/fuerza-bruta).
- [ ] **Tests propios de la limpieza.** Parte 2. Están fuera del paquete `security`, igual que los que ya tenías de otros módulos, que también tienen que pasar.
  - **A mano, con la guía de la academia:** la sección «Parte 2». La corrección solo ve que existen y pasan: si prueban algo lo compruebas tú, rompiendo la limpieza a propósito.
- [ ] **Datos con fecha de caducidad.** Parte 2. Los avisos cerrados hace más de un año pierden lo personal en **todas** las tablas y conservan lo demás. Tests: `PrivacyTest`. Lección 14.
  - **Con un agente:** escribe él la limpieza, sin permiso para tocar tus tests, las migraciones ya subidas ni las reglas de acceso.

### Los compruebas tú

- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código.
  - **A mano, con la guía de la academia:** la sección «Parte 1: a mano». Preguntar un concepto sí vale.
- [ ] **Tu modelo de amenazas.** En `backend/SEGURIDAD.md` hay una tabla con al menos seis cosas que pueden salir mal, qué haces con cada una y cuáles aceptas.
  - **A mano, con la guía de la academia:** la [lección 1](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/que-puede-salir-mal).
- [ ] **Entra como si fueras otro.** Con `curl` o el navegador, y dos técnicos distintos, has intentado ver y cambiar un aviso ajeno por todas las rutas. `SEGURIDAD.md` dice qué probaste y qué respondió cada una.
  - **A mano, con la documentación oficial:** [autorización por objeto](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/) en OWASP.
- [ ] **La espera termina.** Has comprobado que, a los 14 minutos la cuenta todavía espera y, pasado el plazo, puede volver a entrar. Puedes envejecer los fallos en la base de datos en vez de esperar.
  - **A mano, con la guía de la academia:** la sección «Demasiados intentos».
- [ ] **El registro cuenta lo justo.** Entradas, fallos, bajas y limpiezas quedan en el log con quién y cuándo. Has buscado en él una contraseña y un teléfono, y no están.
  - **A mano, con la documentación oficial:** [qué registrar y qué no](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) en OWASP.
- [ ] **El contrato dice la verdad.** `contract/openapi.yaml` describe las rutas nuevas, qué rol necesita cada una y los 401, 403, 404 y 429. Has subido `info.version`.
  - **A mano, con la documentación oficial:** [describir la seguridad](https://learn.openapis.org/specification/security.html) en OpenAPI.
- [ ] **Decide cómo entrarías con Google.** En `SEGURIDAD.md`, diez líneas: qué dejarías de guardar, qué seguiría siendo tuyo y qué pasaría con una baja. No hace falta programarlo.
  - **A mano, con la guía de la academia:** la [lección 12](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/oauth2-y-oidc).
- [ ] **Revisa al agente.** Has leído el cambio y has buscado en todas las tablas un teléfono que tenía que desaparecer. Está apuntado qué corregiste y por qué.
  - **A mano, con la guía de la academia:** la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios), del módulo «Desarrollar con agentes».
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: qué pasa, filtro a filtro, desde que un técnico pide un aviso ajeno hasta que recibe la respuesta.
  - **A mano, con la guía de la academia:** repasa antes la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/spring-security-por-dentro). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

Todos los errores previstos siguen el contrato del módulo 1.1: `application/problem+json`, también los que responde Spring Security antes de llegar a tus controladores.

### Piezas que vas a necesitar

No son la solución: son los sitios de la documentación donde está cada pieza que Spring pone solo con su formulario y que aquí pones tú.

| Para | Dónde |
| --- | --- |
| Tener un `AuthenticationManager` que usar en tu controlador | [Publicarlo como *bean*](https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/index.html#publish-authentication-manager-bean) |
| Que los 401 y 403 lleven tu formato | [Cómo se responden las excepciones](https://docs.spring.io/spring-security/reference/servlet/architecture.html#servlet-exceptiontranslationfilter); se configura con `exceptionHandling` |
| Los atributos de la cookie | Las propiedades [`server.servlet.session.cookie`](https://docs.spring.io/spring-boot/appendix/application-properties/index.html#application-properties.server.server.servlet.session.cookie.secure) |
| Cortar a quien se va: mirar en cada petición | [Añadir un filtro a la cadena](https://docs.spring.io/spring-security/reference/servlet/architecture.html#adding-filters-to-chain) |
| Cortar a quien se va: borrar sus sesiones | [Buscar las sesiones de una persona](https://docs.spring.io/spring-session/reference/api.html#api-findbyindexnamesessionrepository) |
| Entender por qué te ha cortado | [El log de Spring Security](https://docs.spring.io/spring-security/reference/servlet/architecture.html#servlet-logging) |

### La entrada

| Petición | Respuesta |
| --- | --- |
| `POST /session` con `{"email": "…", "password": "…"}` | `200` con `name`, `email` y `role`, y la cookie de la sesión. Si no coincide, `401`. Si falta un dato, `422` |
| `GET /session` | `200` con lo mismo, o `401` si no has entrado |
| `DELETE /session` | `204`. La sesión deja de existir en el servidor |

- No se distinguen mayúsculas en el correo.
- El `401` es **idéntico** si el correo no existe, si la contraseña está mal, si esa persona no tiene contraseña o si ya no está en el equipo. Tampoco se nota en lo que tarda.
- La cookie lleva `HttpOnly`, `Secure` y `SameSite`. Los navegadores tratan `localhost` como seguro; si el tuyo no la guarda sin HTTPS, prueba con Chrome o Firefox.
- Al entrar se estrena sesión, aunque el navegador ya trajera una.
- `password_hash` lleva el formato de Spring Security, con el método delante: `{bcrypt}$2a$10$…`. El 10 es el coste: no lo bajes.

Es una entrada con JSON, no el formulario de Spring. Lo que el formulario hacía solo, aquí lo haces tú.

### Quién puede qué

| | Sin entrar | Técnico | Coordina |
| --- | --- | --- | --- |
| Registrar un aviso | Sí | Sí | Sí |
| Ver un aviso, sus eventos y el listado | No | Solo los que tiene asignados | Todos |
| Cambiar el estado | No | En los suyos | Sí |
| Cambiar lo demás y asignar | No | No | Sí |
| Añadir un evento | No | En los suyos | Sí |
| Altas, bajas y limpieza | No | No | Sí |

- Sin entrar, `401`. Un aviso ajeno, `404`, igual que si no existiera. Un campo que no le toca, `403`, y no se aplica nada de ese cambio.
- Eso incluye el listado, con cualquier filtro, y un cambio con una versión antigua: `404`, no `412`.
- Quien registra un aviso no decide quién va ni en qué estado empieza: si lo envía, se ignora o se rechaza con `422`.
- Cualquier otra dirección está cerrada: `401` sin entrar; `403` o `404` si has entrado.
- Registrar sigue abierto: es el formulario de los clientes. Consultar un aviso, no: hasta ahora, quien tenía la clave veía el teléfono.
- `POST /tickets/{id}/events` ya no admite `agent`: si llega, `422`. Lo pone la sesión. `ASSIGNED` sigue llevando a la persona asignada.

Antes de programar, marca en la tabla qué casillas se deciden con la dirección y cuáles necesitan leer el aviso.

### Otras webs

- Toda petición que cambia datos con una sesión lleva el token CSRF. Sin él, o con uno inventado, `403`.
- La cookie es `XSRF-TOKEN` y la cabecera, `X-XSRF-TOKEN`: son las que usa Angular. La cookie llega también con un `GET`, aunque no hayas entrado.
- Registrar un aviso no usa la sesión, así que no lo necesita.
- Ninguna otra web está invitada a leer las respuestas. En el módulo de Angular, la pantalla y la API compartirán origen.

### El equipo

| Petición | Respuesta |
| --- | --- |
| `POST /team` con `name`, `email`, `role` y `password` | `201` con `name`, `email` y `role` |
| `DELETE /team/{email}` | `204`. Si no existe, `404` |

- La contraseña tiene al menos 15 caracteres y no pasa de 72 bytes, el máximo de bcrypt. No se pide ninguna mezcla de símbolos. Cada dato no válido sale en `errors` con su campo, también un correo que ya está.
- Quien se va **deja de entrar y de estar dentro**, en la petición siguiente. Tampoco se le puede asignar un aviso. Su nombre se queda en el historial.

La primera persona que coordina no puede darla de alta nadie. Decide cómo la creas en un servidor nuevo sin dejar una contraseña en Git, y cuéntalo en `SEGURIDAD.md`.

### Demasiados intentos

- Cinco fallos con el mismo correo en quince minutos. El siguiente intento recibe `429`, **también con la contraseña correcta**.
- Un correo que no existe se trata igual.
- Los dos servidores cuentan juntos.
- Entrar bien pone la cuenta a cero. Los demás correos no se enteran.

## Parte 2: con un agente

**El encargo:** «No quiero guardar el teléfono de alguien que tuvo una avería hace tres años. Pero sí quiero saber cuántas averías hubo en su pueblo».

Estas son las reglas de `POST /privacy/cleanup`:

- Responde `200` con `{"cleaned": 12}`, cuántos avisos ha limpiado. Repetirlo enseguida da `0`.
- Limpia los avisos **cerrados** hace más de 365 días. Uno abierto no se toca, por antiguo que sea.
- `contactPhone` queda a `null`, y `description`, en `[borrado]`: es un texto libre y puede llevar nombres. El resto del aviso y su historial se conservan.
- Ni el teléfono ni el texto quedan en **ninguna tabla**, tampoco si se corrigieron después de registrar el aviso.
- Cuenta como un cambio del aviso: quien lo tuviera abierto recibe `412` al guardar.
- Reintentar un registro reciente sigue devolviendo lo mismo.

Cómo hacerlo:

1. **Instrucciones.** Añade a tu `AGENTS.md`, en «Mi proyecto», qué reglas de acceso no se tocan y que nunca se registran datos personales.
2. **Tests.** Escribe los tuyos con Testcontainers, a partir de las reglas. Piensa dónde más puede estar ese teléfono antes de escribir el primero. Adapta también los que ya tenías del listado: ahora hay que haber entrado, y Spring Security trae [cómo hacerlo en un test](https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/authentication.html). Míralos fallar.
3. **Construcción.** Encárgaselo al agente en una sesión limpia.
4. **Revisión.** Lee el cambio. Busca un teléfono concreto en todas las tablas, con los datos de antes y de después.

Los tests oficiales de esta parte no vienen en tu copia, para que pienses primero los tuyos. Están en la [rama del corrector](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader/1-5): míralos solo después.

Un año es una cifra inventada. En una empresa la decide quien lleve lo legal, y puede ser distinta para cada dato.

## Qué no practica

**Entrar con Google u otro proveedor**, los JWT, el segundo factor y recuperar la contraseña. Están en las lecciones y los verás en casi cualquier empresa. Tampoco hay límite de registros desde el formulario público: cualquiera podría enviar miles, y conviene que salga en tu modelo de amenazas. HTTPS y las copias de seguridad llegan con el módulo de despliegue.

Tampoco están en la API cambiar el rol de alguien, que vuelva quien se fue (su correo sigue ocupado) ni impedir que quien coordina se dé de baja y deje el equipo sin nadie. Las tres son preguntas para el operador: apúntalas en `SEGURIDAD.md` con lo que propones.

## Para tu portfolio

Añade al README de tu repositorio un apartado propio con:

1. **El problema** en dos frases: qué podía hacer cualquiera antes.
2. **Una demo** de tres minutos: un técnico entra, ve lo suyo, prueba un aviso ajeno y recibe un 404. Lo dan de baja y la petición siguiente responde 401.
3. **La tabla de permisos** y cómo la compruebas.
4. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, sesión en lugar de JWT.
5. **Qué riesgo aceptas** y por qué. Una aplicación sin riesgos no existe, y decirlo da confianza.
6. **Cómo trabajaste con el agente:** qué copia del teléfono se dejó.
7. **Qué venía dado:** las reglas, las dependencias y los tests de corrección. El operador es un supuesto.

Usa solo datos inventados. No publiques contraseñas, tampoco las de prueba que uses en otro sitio.

Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain access and privacy"
git switch main
git merge modulo-1-5
git push
```
