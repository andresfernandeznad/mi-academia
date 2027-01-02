# Los abonos que nadie comprobó

Un programa heredado calcula cuánto se devuelve a quien se queda sin internet. Funciona desde hace dos años, mueve dinero y casi no tiene tests. Escribes la suite que dice si se puede tocar, y de paso encuentras lo que lleva mal todo este tiempo. Es el proyecto del módulo «Tests de verdad».

**Se hace en el ordenador, no en la app.** Aquí se corrige al revés que en los demás proyectos: los tests los escribes tú, y para saber si valen **rompemos el programa a propósito, de un fallo en un fallo,** y miramos si tus tests se dan cuenta.

## Para qué sirve

El operador devuelve dinero a los clientes que pasan horas sin servicio. El programa lo hizo una persona que ya no está. Este mes, tres clientes han llamado para decir que su abono no cuadra, y la responsable de facturación ha encontrado otros a mano. Ahora hay que cambiar la regla, y nadie se atreve: no hay forma de saber qué se rompe.

Lo que vale de este trabajo es **poder cambiar un programa que mueve dinero sin cruzar los dedos**. Es lo primero que se encuentra quien llega a una empresa: código de otros, sin tests y con prisa.

El operador es un supuesto y los datos son inventados. Los tres fallos son de los que se ven en programas de verdad.

## Qué vas a aprender

- Sacar los casos de una regla escrita, y no del código.
- Elegir en qué nivel se prueba cada cosa, desde una función hasta el navegador.
- Probar el SQL contra PostgreSQL, y un servicio ajeno que tarda o falla.
- Escribir un acuerdo entre la API y la pantalla, y comprobarlo en los dos lados.
- Encontrar por qué falla un test que a veces pasa, y qué cambio rompió un programa.
- Encargar tests a un agente y demostrar si sirven.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, creado a partir de [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base). Si aún no lo tienes, en esa página pulsa «Use this template» y crea uno **público** llamado `helpdesk-ia`.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25), [Maven](https://maven.apache.org/install.html) 3.9 o superior y [Node](https://nodejs.org/en/download) 24.15 o superior. `mvn -version` debe decir `Java version: 25`.
- [Docker](https://docs.docker.com/get-started/get-docker/) en marcha: lo usan Testcontainers y el PostgreSQL de `compose.yaml`. `docker ps` no debe dar error.
- Haber hecho los módulos [1.3](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/proyecto) y [2.1](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/proyecto), o saber Spring Boot y Angular. Tres objetivos del final se hacen sobre tu HelpDesk IA de los módulos 1.5 y 2.1.
- Un agente de código para la parte 2, el que prefieras. Mi Academia no usa ni paga ninguno.

Cuenta con unas 25 horas.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama y trae el punto de partida,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c modulo-2-2
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- compensations .github/workflows/modulo-2-2.yml .github/workflows/compensations.yml
(cd compensations/web && npm ci)
(cd compensations/e2e && npm ci && npx playwright install --only-shell chromium)
git add -A
git commit -m "chore: add module 2.2 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente. En Linux, si al navegador le falta alguna biblioteca, ejecuta `npx playwright install-deps chromium` en `compensations/e2e`.

**2. Mira qué hay** en `compensations/`:

| Carpeta | Qué es |
| --- | --- |
| `api/` | El programa, con Spring Boot y PostgreSQL. `pom.xml` ya trae lo que necesitan tus tests: Testcontainers, WireMock y PIT |
| `web/` | La pantalla donde se aprueban los abonos, con Angular |
| `contract/` | Vacía. Aquí va el acuerdo entre las dos |
| `e2e/` | Playwright configurado, sin ningún test |
| `practice/` | Un ejercicio aparte, para buscar con Git el cambio que rompió algo |

**3. Ponlo en marcha,** desde `compensations`, para ver qué hace:

```bash
docker compose -f ../compose.yaml up -d --wait
(cd web && npx ng build)
(cd api && mvn -q package -DskipTests && java -jar target/compensations.jar)
```

Abre `http://localhost:8090`. Está vacío: la sección «Datos para probar a mano» tiene las órdenes que lo llenan.

**4. Ejecuta los tests que hay:**

```bash
(cd api && mvn test)
(cd web && npx ng test --watch=false)
```

`AprilReportTest` está en rojo: falla uno de sus tests, o dos, según la zona horaria de tu ordenador. Ya llegarás.

**5. Trabaja objetivo a objetivo,** en el orden de la lista. De uno en uno se ejecutan así:

```bash
mvn test -Dtest=CompensationRulesTest
npx ng test --include='**/euros.spec.ts'
```

**6. Sube tu trabajo** cuando quieras, aunque quede algo en rojo:

```bash
git add -A
git commit -m "test: cover the rules of the credits"
git push -u origin modulo-2-2
```

Cada push pide la corrección en GitHub. Tarda unos 15 minutos, porque ejecuta tus tests muchas veces. En esta página, indica cuál es tu repositorio y verás qué fallos no notaron tus tests.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Cómo se corrige

Para cada objetivo, la corrección coge el programa original **con los tres fallos heredados ya arreglados** y le pone tus tests. Después:

1. Los ejecuta. **Tienen que pasar.** Si no, tu test pide algo que la regla no dice.
2. Mete un fallo en el programa y los ejecuta otra vez. **Alguno tiene que fallar.** Si pasan todos, te dice qué cambio no notaron.
3. Quita ese fallo y mete el siguiente.

Si hay muchos fallos sin notar, GitHub puede enseñar solo los primeros: al corregirlos verás los demás.

Por eso:

- **No cambies nombres de clases, métodos ni ficheros del programa.** Tus tests se ejecutan con el original. Arregla los fallos por dentro.
- **Solo se llevan tus tests:** `api/src/test`, `contract`, `e2e/tests` y, de `web/src`, los `*.spec.ts` y los ficheros que añadas. Los cambios en `pom.xml`, `angular.json` o `playwright.config.ts` se quedan fuera.
- **Escribe los tests desde las reglas de esta página.** Si lees el código para saber qué esperar, copiarás sus fallos.
- **En `AprilReportTest` no vale fijar el orden** ni saltarse un test: se rechaza.
- **Los nombres de los ficheros deciden cuándo se ejecuta cada test.** Están en cada objetivo.

La lista de fallos está en la rama del corrector, a la vista de todos. Mirarla es como leer las respuestas de un examen que te has puesto tú.

## Objetivos

### Los comprueban los tests

- [ ] **Las reglas del dinero.** Tus tests notan cualquier cambio en cuánto se abona y en cuándo se puede liquidar un mes, sin arrancar Spring ni la base de datos. Ficheros `*RulesTest.java`. Lecciones 2 a 7.
  - **A mano, con la guía de la academia:** la sección «Las reglas» y la [lección 3](https://andresfernandeznad.github.io/mi-academia/m/tests/elegir-los-casos).
  - **A mano, con la documentación oficial:** [tests parametrizados](https://docs.junit.org/6.1.2/writing-tests/parameterized-classes-and-tests.html) en JUnit.
- [ ] **El SQL, contra PostgreSQL.** Notan los cambios en las consultas y en lo que se guarda, con un PostgreSQL que arranca el propio test. Ficheros `*DatabaseTest.java`. Lecciones 10 y 11.
  - **A mano, con la guía de la academia:** la [lección 10](https://andresfernandeznad.github.io/mi-academia/m/tests/una-base-de-datos-de-verdad).
  - **A mano, con la documentación oficial:** [Testcontainers](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html) en Spring Boot.
- [ ] **Un acuerdo para los dos lados.** Lo que se dicen la API y la pantalla está escrito una vez, en ficheros JSON de `contract/`, y se comprueba en las dos. La API contesta además con el código correcto cuando algo no se puede hacer. Ficheros `*ContractTest.java` en la API y `*.contract.spec.ts` en la pantalla. Lecciones 8 y 14.
  - **A mano, con la guía de la academia:** la sección «El acuerdo» y la [lección 14](https://andresfernandeznad.github.io/mi-academia/m/tests/contratos).
  - **A mano, con la documentación oficial:** [comprobar respuestas](https://docs.spring.io/spring-framework/reference/testing/mockmvc/hamcrest/expectations.html) con MockMvc.
- [ ] **El programa de otra empresa.** Notan si se pide mal a Contabilidad y si se entiende mal lo que contesta, también cuando no contesta. Ficheros `*AccountingClientTest.java`. Lección 13.
  - **A mano, con la documentación oficial:** [WireMock con JUnit](https://wiremock.org/docs/junit-jupiter/) y [cómo simular fallos](https://wiremock.org/docs/simulating-faults/).
- [ ] **La pantalla en cada momento.** Cargando, vacía, con datos, con error, al aprobar y cuando aprobar falla. Ficheros `*.spec.ts` en `web/src`. Lecciones 15 y 16.
  - **A mano, con la documentación oficial:** [componentes](https://angular.dev/guide/testing/components-scenarios) y [peticiones](https://angular.dev/guide/http/testing) en Angular.
- [ ] **El test que falla a veces.** `AprilReportTest` da siempre el mismo resultado: en cualquier orden, zona horaria y fecha. Sigue comprobando lo mismo que antes. Lecciones 6 y 22.
  - **A mano, con la guía de la academia:** la [lección 22](https://andresfernandeznad.github.io/mi-academia/m/tests/diagnosticar-un-rojo).
- [ ] **Tres fallos heredados.** Los encuentran tus tests, y los arreglas. Hay uno en las reglas, otro en una consulta y otro en la pantalla. Lección 21.
  - **A mano, con la guía de la academia:** la sección «Los fallos heredados» y la [lección 21](https://andresfernandeznad.github.io/mi-academia/m/tests/codigo-sin-tests).
- [ ] **Un fichero que se abre bien.** Parte 2. Los tests del fichero para Contabilidad los escribe un agente, a partir de tu lista de casos. Ficheros `*ExportTest.java`. Lección 20.
  - **A mano, con la guía de la academia:** la sección «Parte 2». La lista de casos es tuya.
  - **Con un agente:** escribe los tests, sin permiso para tocar el programa.
- [ ] **Un viaje completo.** En un navegador, con el servidor y la base de datos de verdad: alguien se queda sin servicio, se liquida el mes, se aprueba su abono y queda aprobado. Se puede ejecutar dos veces seguidas. Ficheros `*.spec.ts` en `e2e/tests`. Lección 18.
  - **A mano, con la documentación oficial:** [localizadores](https://playwright.dev/docs/locators) y [usar la API](https://playwright.dev/docs/api-testing) en Playwright.

### Los compruebas tú

- [ ] **La lista, antes que los tests.** `compensations/CASOS.md` tiene los casos de las reglas, cada uno con su resultado calculado a mano, y el historial de Git dice que lo subiste antes que los tests.
  - **A mano, con la guía de la academia:** la actividad de la [lección 3](https://andresfernandeznad.github.io/mi-academia/m/tests/elegir-los-casos).
- [ ] **Mira qué se te escapa.** Has pasado PIT por `CompensationRules`, y `NOTAS.md` dice qué cambios sobrevivieron y qué hiciste con cada uno.
  - **A mano, con la guía de la academia:** la sección «PIT» y la [lección 20](https://andresfernandeznad.github.io/mi-academia/m/tests/quien-prueba-a-los-tests).
- [ ] **La suite se ejecuta sola.** `compensations.yml` ejecuta también la pantalla y el viaje, de lo rápido a lo lento. Has subido un fallo a propósito, lo has visto en rojo y has abierto la traza del viaje que dejó GitHub.
  - **A mano, con la documentación oficial:** [cómo se escribe un workflow](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) en GitHub y [la integración continua](https://playwright.dev/docs/ci-intro) en Playwright.
- [ ] **El cambio que lo rompió.** Has encontrado, con `git bisect`, qué *commit* de `practice/history` estropeó el precio, y puedes explicar por qué. `NOTAS.md` dice cuántos intentos hicieron falta.
  - **A mano, con la documentación oficial:** [`git bisect`](https://git-scm.com/docs/git-bisect) en Git.
- [ ] **Los permisos de tu HelpDesk IA.** Solo si has hecho el módulo 1.5. Tu backend tiene tests de quién **no** puede: sin entrar, con otro papel y pidiendo el aviso de otra persona. Has abierto cada permiso a propósito y alguno ha fallado.
  - **A mano, con la guía de la academia:** la sección «Tu HelpDesk IA» y la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/tests/probar-los-permisos).
- [ ] **Lo que guarda tu JPA.** Solo si has hecho el módulo 1.3 o el 1.5. Un test guarda un aviso con su historial y lo lee **de la base de datos**, no de la memoria. Has visto el `select` en el registro.
  - **A mano, con la guía de la academia:** la sección «Tu HelpDesk IA» y la [lección 12](https://andresfernandeznad.github.io/mi-academia/m/tests/jpa-en-los-tests).
- [ ] **Las rutas y el formulario de tu pantalla.** Solo si has hecho el módulo 2.1. Tu aplicación de Angular tiene tests de la ruta que pide entrar, de la vuelta a donde se iba y del alta con un error del servidor.
  - **A mano, con la guía de la academia:** la sección «Tu HelpDesk IA» y la [lección 17](https://andresfernandeznad.github.io/mi-academia/m/tests/rutas-y-formularios).
  - **A mano, con la documentación oficial:** [probar rutas](https://angular.dev/guide/routing/testing) en Angular.
- [ ] **Revisa al agente.** Has roto `CreditExport` en cinco sitios, has apuntado qué tests se enteraron y has quitado los que no servían.
  - **A mano, con la guía de la academia:** la [lección 20](https://andresfernandeznad.github.io/mi-academia/m/tests/quien-prueba-a-los-tests).
- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código ni los casos.
  - **A mano, con la guía de la academia:** el párrafo «Qué haces a mano». Preguntar un concepto sí vale.
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: por qué un corte dentro de otro salía mal, en qué nivel lo probaste y por qué no en el navegador.
  - **A mano, con la guía de la academia:** repasa antes la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/tests/la-piramide). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

### Las reglas

Son las de la empresa, escritas por facturación. Mandan sobre el código y sobre sus comentarios.

**Cuánto se abona** (`CompensationRules.creditCents`):

1. Se devuelve la parte de la cuota del mes que corresponde al tiempo sin servicio: cuota × minutos sin servicio ÷ minutos del mes.
2. Un corte cuenta a partir de **4 horas justas**. Se mira lo que duró entero, aunque empiece en un mes y acabe en otro. Si cuenta, cuenta todo su tiempo, no solo lo que pasa de las 4 horas.
3. De cada corte se abona solo la parte que cae **dentro del mes**.
4. El mes es el de Madrid: empieza y termina a medianoche de allí, y dura lo que dura de verdad, con sus cambios de hora.
5. Dos cortes que se solapan, o que se siguen sin un minuto entre medias, son **uno**. Se juntan antes de mirar las 4 horas. Da igual en qué orden lleguen.
6. Un corte sin arreglar cuenta hasta el final del mes que se calcula.
7. Se redondea al céntimo más cercano, y el medio céntimo, hacia arriba.
8. Un abono de menos de 1 € no se paga. Uno de 1 € justo, sí.

**Cuándo** (`Settlements`): un mes se liquida cuando ha terminado, según el reloj que recibe la clase. En el instante en que empieza el siguiente ya se puede. Antes, `MonthNotEnded`.

**Lo que se guarda** (`Credits`):

- De un mes interesan los cortes que tienen **algún tiempo dentro**: los que empezaron antes y los que siguen abiertos también.
- Cada cliente tiene, como mucho, un abono por mes. Liquidar otra vez añade los que falten y **no cambia** los que ya había.
- Aprobar dos veces es como aprobar una: se queda la primera fecha.
- La lista de un mes trae los de ese mes, por orden de nombre.

### El acuerdo

En `contract/` hay al menos dos ficheros JSON, con el nombre que quieras: la respuesta a pedir los abonos de un mes, con uno aprobado y otro pendiente, y la respuesta a aprobar uno.

| Petición | Respuesta |
| --- | --- |
| `GET /api/credits?month=2027-01` | `month` y `items`. Cada abono lleva `id`, `customer`, `month`, `amountCents` (céntimos, sin decimales) y `status` (`APPROVED` o `PENDING`) |
| `POST /api/credits/7/approval` | El abono, ya aprobado |

Y cuando no se puede, la API contesta con un problema en JSON, que lleva la explicación en `detail`:

| Petición | Respuesta |
| --- | --- |
| Aprobar un abono que no existe | `404`, «No existe el abono 9» |
| `POST /api/settlements/2027-01`, con enero sin terminar | `409` |
| `GET /api/credits?month=enero` | `400` |

- El test de la API comprueba que contesta **eso**, sin campos de más ni de menos.
- El de la pantalla contesta con **esos mismos ficheros** y mira lo que se lee. Con `import agreed from '../../../contract/…json'` los tienes en TypeScript.

### El programa de Contabilidad

Es de otra empresa. Su dirección y el plazo se los dan a `AccountingClient` al crearlo, así que en el test puedes poner los tuyos.

- Recibe `POST /entries` con `credit` (el número del abono), `customer`, `month` (`2027-01`) y `cents`.
- La cabecera `Idempotency-Key` identifica el abono: `"credit-7"`, con las comillas. Con la misma clave no lo apunta dos veces.
- `201`: apuntado. `409`: ya lo tenía, y no es un problema.
- Otro `4xx`: no lo quiere (`Rejected`). Repetir no sirve.
- `5xx`, conexión cortada o más tiempo del plazo: no está disponible (`Unavailable`). Se puede repetir luego.
- Un abono sin aprobar no se envía nunca: `IllegalArgumentException`, sin llamar a nadie.

### La pantalla

- Al abrirla sale el mes **anterior**, que es el último que se puede liquidar. El día lo da `TODAY`, que puedes cambiar en el test.
- Mientras carga, «Cargando…». Sin abonos, «Nadie tiene abonos este mes». Si falla, «No se han podido cargar los abonos.» y «Reintentar», que vuelve a pedirlos.
- «Por aprobar» suma solo los pendientes. 1205 céntimos se leen «12,05 €».
- Cambiar de mes pide ese mes.
- «Aprobar» envía una sola petición aunque se pulse dos veces. Al terminar, ese abono dice «Aprobado» y ya no tiene botón.
- Si falla: «No se ha podido aprobar el abono de Ana. Sigue pendiente.», y se puede pulsar otra vez.

### Los fallos heredados

Salen solos si escribes los tests desde las reglas: un test tuyo estará en rojo y el programa tendrá la culpa. Para cada uno:

1. Comprueba la regla otra vez. ¿Seguro que es el programa y no tu test?
2. Apunta en `NOTAS.md` el caso más pequeño que lo enseña, con sus números.
3. Calcula a quién afecta: ¿cobró de más o de menos?
4. Arréglalo por dentro, sin tocar el test, en un *commit* que solo haga eso.

En una empresa, entre el 2 y el 4 va una conversación con facturación: quizá llevan un año corrigiéndolo a mano.

### Datos para probar a mano

Con el programa en marcha. La segunda orden usa el `id` que devuelve la primera:

```bash
API=http://localhost:8090/api
JSON='Content-Type: application/json'
curl -s $API/customers -H "$JSON" -d '{"name": "Ana Gil", "feeCents": 3000}'
curl -s $API/outages -H "$JSON" \
  -d '{"customerId": 1, "startedAt": "2026-11-10T08:00:00Z", "endedAt": "2026-11-12T08:00:00Z"}'
curl -s -X POST $API/settlements/2026-11
```

En la pantalla, elige noviembre de 2026: Ana tiene un abono de 2,00 €.

### Tests en la base de datos y en el navegador

- Testcontainers baja PostgreSQL la primera vez, y tarda. Después, unos segundos.
- Tu repositorio `Credits` usa `JdbcClient`, así que no entra solo en la rodaja de datos: añádelo.
- El viaje usa el programa **compilado**. Antes de `npx playwright test`, desde `e2e`, compila la pantalla con `npx ng build` y el servidor con `mvn -q package -DskipTests`. Playwright lo arranca.
- Si el viaje falla, deja la traza en `e2e/test-results`. En GitHub esa carpeta se pierde si no la subes como artefacto.
- El viaje comparte base de datos con lo que ya hubiera. Crea tu cliente por la API, con un nombre irrepetible, y busca solo su fila.

### PIT

Desde `compensations/api`:

```bash
mvn test-compile org.pitest:pitest-maven:mutationCoverage \
  -DtargetClasses=dev.miacademia.compensations.CompensationRules \
  -DtargetTests='dev.miacademia.compensations.*RulesTest'
```

El informe queda en `target/pit-reports/index.html`. PIT cambia operadores y resultados; no sabe nada del cambio de hora ni de Madrid. Por eso una suite puede matar todos sus mutantes y dejarse un fallo nuestro, y al revés.

### Tu HelpDesk IA

Estos tres objetivos van en el código de tus módulos anteriores. Une antes esa rama a `main`, si no lo está, y trae `main` a `modulo-2-2` con `git merge main`. Trabaja ahí y no cambies los tests de corrección que ya había.

**Permisos, en `backend`.** Añade `spring-boot-starter-security-test` a `pom.xml`, con `<scope>test</scope>`. Tus permisos dependen de la fila, así que usa la aplicación entera, `@SpringBootTest` con `@AutoConfigureMockMvc`, y tu PostgreSQL de `compose.yaml`. Con `@Transactional` en la clase, lo que insertes se deshace. Da de alta a las personas de tu test: tu aplicación comprueba en cada petición que siguen en el equipo.

**JPA, en `backend`.** Puede ser en la misma clase, pidiendo el `EntityManager`.

**Pantalla, en `frontend`.** El proyecto 2.1 no tiene tests de componentes. Ponerlos en marcha es parte del trabajo:

1. `npm install --save-dev vitest jsdom`
2. En `angular.json`, junto a `build` y `serve`, añade `"test": { "builder": "@angular/build:unit-test" }`.
3. Copia `compensations/web/tsconfig.spec.json` a `frontend/`.
4. Escribe un test que falle y comprueba que `npx ng test` lo dice.

Usa las rutas de tu aplicación, `routes`, y no unas inventadas.

## Parte 2: con un agente

**El encargo:** «Contabilidad abre el fichero de los abonos con su hoja de cálculo. La semana pasada se descolocó una columna por culpa de un bar que se llama `Bar "Sol"; Luna`».

El código ya está: `CreditExport.csv`. Faltan los tests. Estas son las reglas:

- La primera línea es `cliente;mes;importe`, siempre, aunque no haya abonos.
- Una línea por cada abono **aprobado**, por orden de nombre: `Ana Gil;2027-01;12,05`. Los importes llevan coma y dos decimales.
- Si un nombre lleva punto y coma, comillas o un salto de línea, va entre comillas, con las comillas de dentro dobladas.
- Un nombre que empieza por `=`, `+`, `-` o `@` lleva un apóstrofo delante. Una hoja de cálculo lo ejecutaría como una fórmula, y ese nombre lo escribió otra persona.
- Todas las líneas terminan en `\r\n`, también la última.

Cómo hacerlo:

1. **Lista.** Escribe en `CASOS.md` los casos de cada regla, con su resultado exacto.
2. **Instrucciones.** Añade a tu `AGENTS.md`, en «Mi proyecto», cómo escribes tests: nombres, datos a la vista, resultados escritos a mano. Y que en este encargo el programa no se toca.
3. **Encargo.** En una sesión limpia, dale la lista y las reglas. Los tests van en `CreditExportTest.java`.
4. **Revisión.** Antes de leerlos, mira con `git diff --stat` qué ha cambiado. Después rompe `CreditExport` en cinco sitios, de uno en uno.

## Qué no practica

**Carga y rendimiento:** cuántas personas aguanta se ve en el módulo siguiente. Tampoco Pact ni Spring Cloud Contract: la lección 14 dice cuándo compensan, y aquí basta un fichero compartido. Ni entrar con una sesión guardada en el navegador, que la lección 19 explica, ni comparar capturas de pantalla, ni probar en varios navegadores.

Este programa no pide entrar. En una empresa no se podría publicar así; aquí los permisos se practican en tu HelpDesk IA.

## Para tu portfolio

Crea `compensations/README.md` con:

1. **El problema** en dos frases: un programa que mueve dinero y que nadie se atrevía a tocar.
2. **Los tres fallos,** cada uno con su caso más pequeño, a quién perjudicaba y qué test lo encontró.
3. **Dónde pruebas cada cosa** y por qué. Una tabla con los niveles, cuántos tests hay en cada uno y cuánto tardan.
4. **Una captura de la integración continua** con la suite entera en verde, y otra con el fallo que metiste.
5. **Cómo trabajaste con el agente:** qué tests suyos tiraste y cómo supiste que no servían.
6. **Qué venía dado:** el programa, las reglas y la lista de fallos de la corrección.

Di que la empresa es un supuesto. Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain the tests of the credits"
git switch main
git merge modulo-2-2
git push
```
