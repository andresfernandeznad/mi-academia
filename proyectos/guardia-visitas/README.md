# La guardia del lunes

Un programa que reparte las visitas de los técnicos solo funciona en el ordenador de quien lo hizo. Lo empaquetas, lo publicas, le pones ojos para saber cómo va y entras de guardia: hay cuatro avisos sin resolver, y nadie sabe por qué pasan. Es el proyecto del módulo «Observabilidad y despliegue».

**Se hace en el ordenador, no en la app.** El corrector no lee tu código: arranca tus contenedores, los para a mitad de una reserva, les quita la base de datos y mira qué pasa.

## Para qué sirve

El operador de internet manda cada día a 40 técnicos a casa de los clientes. Las visitas se reservan con un programa heredado. Los lunes va lento, a las nueve deja de responder, cada dos días se reinicia solo y de madrugada enseña las visitas de otro día. Cada hora parado son 40 personas en una furgoneta sin saber adónde ir.

Lo que vale de este trabajo es **que un programa funcione donde tiene que funcionar, y saber qué le pasa cuando no**. En muchos equipos pequeños nadie se ocupa de eso hasta el día malo.

El operador es un supuesto y los datos son inventados. Las cuatro averías son de las que se ven en programas de verdad.

## Qué vas a aprender

- Meter un programa de Java y otro de Node en contenedores, y arrancarlo todo con una orden.
- Escribir un pipeline que prueba, construye y publica, con los permisos justos.
- Cambiar una tabla mientras la versión anterior sigue en marcha.
- Ver lo que pasa con logs, métricas y trazas, y avisar cuando importa.
- Encontrar la causa de una lentitud, un atasco y una fuga de memoria, con pruebas.
- Saber cuánta gente aguanta un programa, y qué falla en el navegador de los demás.
- Publicar tu HelpDesk IA en una dirección pública, y poder volver atrás.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, creado a partir de [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base). Si aún no lo tienes, en esa página pulsa «Use this template» y crea uno **público** llamado `helpdesk-ia`.
- [Docker](https://docs.docker.com/get-started/get-docker/) en marcha, con 4 GB de memoria para él y 8 GB de disco libres. `docker compose version` debe decir 2.20 o superior.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25), [Maven](https://maven.apache.org/install.html) 3.9 o superior y [Node](https://nodejs.org/en/download) 24.15 o superior.
- Haber hecho el módulo [1.3](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/proyecto) o saber Spring Boot con una base de datos. Los dos últimos objetivos del final se hacen sobre tu HelpDesk IA de los módulos 1.5 y 2.1.
- Para la dirección pública, una cuenta gratuita en [Render](https://render.com/docs/free) y otra en [Neon](https://neon.com/docs/introduction/plans). Ninguna pide tarjeta: si alguna te la pide, no la des y elige otra.
- Un agente de código para la parte 2, el que prefieras. Mi Academia no usa ni paga ninguno.

Cuenta con unas 36 horas.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama y trae el punto de partida,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c modulo-2-3
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- oncall .github/workflows/modulo-2-3.yml
git add -A
git commit -m "chore: add module 2.3 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente.

**2. Mira qué hay** en `oncall/`:

| Carpeta | Qué es |
| --- | --- |
| `visits/` | El programa de las visitas, con Spring Boot y PostgreSQL. Es el tuyo |
| `travel/` | Dice cuántos minutos hay entre dos códigos postales. Es de otro equipo, en Node: lo ejecutas y **no lo cambias** |
| `load/` | Repite lo que hace la gente en un mal día, para provocar los avisos |

**3. Ponlo en marcha como lo hacía quien lo escribió,** en tres terminales, para ver qué hace:

```bash
docker compose up -d --wait                       # PostgreSQL, desde la raíz
node oncall/travel/server.mjs
(cd oncall/visits && mvn spring-boot:run)
```

```bash
curl -s 'http://localhost:8092/api/visits?day=2026-11-03'
curl -s 'http://localhost:8092/api/slots?postcode=28013&day=2026-12-20'
curl -s http://localhost:8092/api/visits -H 'Content-Type: application/json' \
  -d '{"customerId": 7, "technicianId": 3, "startsAt": "2027-02-01T09:00:00Z", "minutes": 30, "notes": "Llamar antes"}'
```

Trae 24.060 visitas inventadas, entre el 2 de noviembre y el 31 de diciembre de 2026. Cuando lo hayas visto, páralo todo: `docker compose stop` deja libre el puerto de PostgreSQL.

**4. Sube tu trabajo** cuando quieras, aunque quede algo en rojo:

```bash
git add -A
git commit -m "feat: put the visits in a container"
git push -u origin modulo-2-3
```

Cada push pide la corrección en GitHub. Tarda unos 10 minutos. En esta página, indica cuál es tu repositorio y verás qué falta.

**El orden.** Haz los objetivos de arriba abajo. Los avisos van después de los logs, las métricas y las trazas a propósito: si los arreglas leyendo el código, te pierdes lo que has venido a aprender.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Cómo se corrige

El corrector construye tu imagen y la arranca con **su** PostgreSQL, **su** programa de trayectos y **su** receptor de trazas. Por eso hay cosas que no puedes cambiar:

- **El puerto 8092** y las rutas de la API, con sus nombres de campos.
- **La configuración entra por variables:** `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `TRAVEL_URL` y `OTEL_EXPORTER_OTLP_ENDPOINT`. Spring ya las entiende: lo que escribas en `application.yaml` es solo el valor por defecto.
- **Los ficheros:** `oncall/visits/Dockerfile`, `oncall/travel/Dockerfile`, `oncall/compose.yaml`, `oncall/.env.example` y `.github/workflows/oncall.yml`.
- **Las migraciones V1 y V2** no se tocan. La tuya es la siguiente.
- **Las clases** `Visits`, `Slots`, `Travel` y `Confirmations` conservan su nombre. Por dentro son tuyas, y puedes añadir otras.

Mientras tu `Dockerfile` no exista o no construya, usa uno suyo para poder mirar lo demás.

## Objetivos

### Los comprueban los tests

- [ ] **Una imagen que se puede publicar.** `visits` y `travel` se construyen desde un repositorio recién clonado. Las imágenes no llevan secretos ni herramientas de construir, no se ejecutan como root, y un cambio de una línea no obliga a enviar otra vez las bibliotecas. Con cualquier límite de memoria, Java se queda con entre el 40 % y el 80 % para sus objetos. Lecciones 3 a 5.
  - **A mano, con la guía de la academia:** la [lección 5](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/java-en-un-contenedor).
  - **A mano, con la documentación oficial:** [Dockerfiles en Spring Boot](https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html) y [construir en varias etapas](https://docs.docker.com/build/building/multi-stage/).
- [ ] **Todo arranca con una orden.** En `oncall`, `docker compose up -d --build --wait` lo levanta desde cero, `visits` encuentra a `travel`, los datos sobreviven a un `down` y, si `visits` se cae, vuelve. Lecciones 7 a 9.
  - **A mano, con la guía de la academia:** la sección «Todo con una orden» y la [lección 7](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/varios-contenedores).
  - **A mano, con la documentación oficial:** [servicios en Compose](https://docs.docker.com/reference/compose-file/services/).
- [ ] **Dice si está vivo y si puede atender.** En `/actuator/health/liveness` y `/actuator/health/readiness`. Sin base de datos no está listo, y lo dice en menos de 5 segundos, pero sigue vivo. Sin `travel`, sigue listo. Nada más de Actuator se ve desde fuera. Lección 14.
  - **A mano, con la documentación oficial:** [endpoints de Actuator](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html) y [propiedades del pool](https://github.com/brettwooldridge/HikariCP#gear-configuration-knobs-baby).
- [ ] **Parar sin cortar a nadie.** Con una reserva a medias, `docker stop` la deja terminar, envía su SMS y acaba por las buenas. Lección 15.
  - **A mano, con la guía de la academia:** la [lección 15](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/desplegar-sin-cortes).
- [ ] **Cambiar la tabla sin parar.** Las visitas dicen cuándo acaban: columna `ends_at` y campo `endsAt`. La versión anterior sigue reservando con la base de datos ya migrada, las dos se entienden, y se puede volver a ella. Lección 16.
  - **A mano, con la guía de la academia:** la sección «El cambio de tabla» y la [lección 16](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/cambiar-tablas-sin-parar).
  - **A mano, con la documentación oficial:** [*triggers* en PostgreSQL](https://www.postgresql.org/docs/18/plpgsql-trigger.html), si eliges ese camino.
- [ ] **Un pipeline que publica.** `.github/workflows/oncall.yml` pasa los tests y, solo si van bien y solo desde tu rama, publica las dos imágenes en `ghcr.io` con el commit como etiqueta. Con los permisos justos, con plazos y sin pisarse. Lecciones 10 a 13.
  - **A mano, con la guía de la academia:** la sección «El pipeline» y la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/una-imagen-por-commit).
  - **A mano, con la documentación oficial:** [sintaxis de un workflow](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).
- [ ] **Logs que se pueden buscar.** Cada línea es un objeto JSON. Las de una reserva llevan `visitId` y el número de la traza, también la del SMS, que sale en otro hilo. Sin nombres, teléfonos ni notas. Un «no» del negocio no es un error, y un fallo es una sola línea con su causa. Lección 18.
  - **A mano, con la guía de la academia:** la [lección 18](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/logs-que-se-buscan).
  - **A mano, con la documentación oficial:** [logs estructurados](https://docs.spring.io/spring-boot/reference/features/logging.html#features.logging.structured) en Spring Boot.
- [ ] **Números que dicen cómo va.** Llegan a `OTEL_EXPORTER_OTLP_ENDPOINT`: el tiempo de las peticiones, con su reparto; las llamadas a `travel`; el pool; la memoria; y un contador `visits.booked` con la etiqueta `result`, que vale `booked` o `busy`. Lecciones 19 y 22.
  - **A mano, con la guía de la academia:** la [lección 22](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/opentelemetry-en-spring).
  - **A mano, con la documentación oficial:** [métricas propias](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.registering-custom) en Spring Boot.
- [ ] **Un viaje que cruza los dos programas.** La traza de una reserva sigue la de quien llama, llega hasta `travel` y enseña el SQL. Tu `application.yaml` dice que se guarden todas: con tan poco tráfico no hace falta escoger. Lecciones 21 y 22.
  - **A mano, con la documentación oficial:** [trazas](https://docs.spring.io/spring-boot/reference/actuator/tracing.html) y [el cliente HTTP](https://docs.spring.io/spring-boot/reference/io/rest-client.html) en Spring Boot.
- [ ] **Aviso 1: el listado del lunes.** «Abrir la lista del día tarda una eternidad». Sale lo mismo que antes, en el mismo orden, y con la misma carga el p95 es al menos diez veces menor. Lecciones 21 y 24.
  - **A mano, con la guía de la academia:** la sección «Los cuatro avisos» y la [lección 24](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/diagnosticar-una-lentitud).
- [ ] **Aviso 2: a las nueve se para todo.** «Cuando empieza la gente a reservar, no se puede ni mirar una visita». Con la misma carga, ver una visita tarda menos de un segundo, y quien reserva recibe respuesta. Y siguen sin caber dos en el mismo hueco. Lecciones 24 y 25.
  - **A mano, con la guía de la academia:** la sección «Los cuatro avisos» y la [lección 25](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/llamar-a-otros-sin-caer).
- [ ] **Aviso 3: se reinicia sola.** «Cada dos días desaparece un minuto, y nadie ha tocado nada». Con dos minutos de carga, la memoria vuelve siempre al mismo suelo, y un hueco reservado deja de ofrecerse al momento. Lección 26.
  - **A mano, con la guía de la academia:** la sección «Los cuatro avisos» y la [lección 26](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/mirar-dentro-de-la-jvm).
- [ ] **Aviso 4: la visita de madrugada.** «La urgencia de las doce y veinte me sale en la lista de ayer. En el ordenador de Marta salía bien». Cada visita sale en la lista del día en que la hace el técnico, en el ordenador de Marta y en cualquier servidor. Lección 3.
  - **A mano, con la documentación oficial:** [`ZoneId`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/ZoneId.html) en Java.

### Los compruebas tú

- [ ] **Los informes de los avisos.** Hay un fichero por aviso en `oncall/incidents/`, escrito **antes** de arreglarlo: la queja convertida en un dato, las pruebas, la causa y, después del arreglo, la misma medida repetida.
  - **A mano, con la guía de la academia:** la sección «Los cuatro avisos» y la [lección 27](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/llevar-una-incidencia).
- [ ] **El panel y la alerta.** Un panel de Grafana que cabe en una pantalla contesta a si va bien, si lo nota la gente y por qué. Una alerta por un síntoma ha sonado cuando has provocado el aviso 2, y se ha callado sola. El panel está exportado en `oncall/dashboard.json`.
  - **A mano, con la guía de la academia:** la sección «El panel» y las lecciones [20](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/preguntar-a-las-metricas) y [23](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/objetivos-y-alertas).
  - **A mano, con la documentación oficial:** [reglas de alerta](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-grafana-managed-rule/) en Grafana.
- [ ] **Cuánta gente aguanta.** Has escrito una prueba de carga que contesta a una pregunta del operador, con los avisos ya arreglados: cuántas personas por segundo pueden mirar el listado y reservar antes de que el p95 pase de un segundo. `NOTAS.md` dice el número, qué se llena primero y en qué lo has visto.
  - **A mano, con la guía de la academia:** la sección «La prueba de carga» y la [lección 30](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/cuanta-gente-aguanta).
  - **A mano, con la documentación oficial:** [escenarios](https://grafana.com/docs/k6/latest/using-k6/scenarios/) en k6.
- [ ] **La imagen que sale del pipeline.** Has borrado las imágenes de tu ordenador y has arrancado el sistema con las de `ghcr.io`, por su commit. También has visto el pipeline en rojo por un test que has roto a propósito, y que esa vez no se publicó nada.
  - **A mano, con la guía de la academia:** la sección «El pipeline».
- [ ] **Una copia que se restaura.** Has borrado la base de datos entera y has vuelto a tener tus reservas a partir de una copia. `oncall/NOTAS.md` dice las órdenes y cuánto has tardado.
  - **A mano, con la documentación oficial:** [`pg_dump`](https://www.postgresql.org/docs/18/app-pgdump.html) y [`pg_restore`](https://www.postgresql.org/docs/18/app-pgrestore.html) en PostgreSQL.
- [ ] **El fallo que no conoces.** Parte 2. Un agente ha metido una avería sin decirte cuál, y la has encontrado mirando desde fuera.
  - **Con un agente:** mete el fallo, siguiendo el encargo de la sección «Parte 2».
  - **A mano, con la guía de la academia:** la sección «Parte 2» y la [lección 8](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/un-contenedor-que-no-arranca). El diagnóstico es tuyo.
- [ ] **El pipeline, revisado.** Parte 2. Un agente ha propuesto mejoras para tu pipeline, y `NOTAS.md` dice cuáles has aceptado, cuáles no y por qué. Dependabot está puesto, y has decidido qué hacer con su primera propuesta.
  - **Con un agente:** propone los cambios en una rama. No tiene acceso a tus secretos.
  - **A mano, con la guía de la academia:** la [lección 12](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/un-pipeline-seguro), para decidir.
- [ ] **Tu HelpDesk IA, en una dirección pública.** Solo si has hecho el módulo 1.5. Cualquiera puede abrirla, con datos inventados y una cuenta de demostración que no puede hacer daño. Si has hecho también el 2.1, con su pantalla.
  - **A mano, con la guía de la academia:** la sección «Tu HelpDesk IA» y las lecciones [6](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/la-web-en-produccion) y [28](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/una-direccion-publica).
  - **A mano, con la documentación oficial:** [desplegar una imagen](https://render.com/docs/deploying-an-image) en Render y [conectarse](https://neon.com/docs/connect/connect-from-any-app) en Neon.
- [ ] **Lo que falla en el navegador de otros.** Solo si has hecho el módulo 2.1. Un error de la pantalla de tu HelpDesk IA llega al log del servidor con su versión y su ruta, una sola vez y sin datos personales. Has provocado uno, has llegado desde el aviso hasta la línea de tu código con el mapa de esa versión, y el mapa no está en la web.
  - **A mano, con la guía de la academia:** la sección «Tu HelpDesk IA» y la [lección 29](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/errores-del-navegador).
  - **A mano, con la documentación oficial:** [errores sin capturar](https://angular.dev/best-practices/error-handling) en Angular.
- [ ] **Volver atrás, ensayado.** Con la dirección pública en marcha, has desplegado una versión con un cambio visible y has vuelto a la anterior. `NOTAS.md` dice cuántos minutos, y qué pasaría con una migración en medio. Sin dirección pública, hazlo con Compose y dos etiquetas.
  - **A mano, con la guía de la academia:** la [lección 17](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/volver-atras).
- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código ni la causa de los avisos.
  - **A mano, con la guía de la academia:** el párrafo «Qué haces a mano». Preguntar un concepto sí vale.
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: el aviso 2, desde la queja hasta la prueba de que está arreglado, a alguien que no programa.
  - **A mano, con la guía de la academia:** repasa antes la [lección 24](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/diagnosticar-una-lentitud). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

### Todo con una orden

Así lo usará quien llegue nuevo al equipo:

```bash
cd oncall
cp .env.example .env
docker compose up -d --build --wait
```

- Hay un servicio llamado `travel` y otro que publica la API en el 8092. Los puertos se publican solo para tu ordenador (`127.0.0.1`), y el de PostgreSQL mejor no publicarlo.
- La contraseña de la base de datos viene de `.env`. Haz que Git no lo vea: la plantilla todavía no lo ignora. `.env.example` sí se sube, con un valor inventado.
- `visits` tiene `healthcheck`, límite de memoria y se vuelve a levantar si se cae.
- Arrancar `visits` con 768 MB va holgado. Con 512, mira qué pasa cuando trabaja de verdad.
- El de la raíz del repositorio también usa el 8092 si dejaste `visits` en marcha fuera: páralo antes.

**Cuando algo no arranque,** apunta en `NOTAS.md` qué era y qué orden te lo dijo. Esa lista vale más que el fichero terminado.

### El cambio de tabla

Hoy una visita guarda cuándo empieza y cuántos minutos dura. Se quiere que guarde **cuándo acaba**, para poder alargar una sin rehacer cuentas.

- La tabla `visits.visits` gana la columna `ends_at`, y la API, el campo `endsAt`, con el mismo formato que `startsAt`.
- `minutes` sigue en la tabla y en la API: lo usa la versión anterior. Se quitará en otra entrega, que **no** haces. En `NOTAS.md` cuentas cuándo y cómo.
- Durante el despliegue conviven las dos versiones con la misma base de datos. Lo que guarde cualquiera de ellas lo tiene que entender la otra, y ninguna puede reservar encima de una visita de la otra.

Pruébalo como el corrector: guarda la imagen de antes con otro nombre (`docker tag`), arranca las dos contra la misma base, en dos puertos, y reserva con cada una.

### El pipeline

Las dos imágenes se llaman `ghcr.io/<tu usuario en minúsculas>/helpdesk-ia-visits:<commit>` y `…/helpdesk-ia-travel:<commit>`.

- Se ejecuta con cada `push` a tu rama y con cada `pull_request`. Solo el primero publica.
- La orden `mvn` que pasa los tests está en `oncall.yml`, a la vista: es donde la busca el corrector.
- Basta con las órdenes `docker login`, `docker build` y `docker push`. Si usas una acción que no sea de GitHub, con su commit entero.
- La primera vez, GitHub crea los paquetes **privados**. Ábrelos desde tu perfil, en «Packages», y hazlos públicos en «Package settings».

**Las actualizaciones.** Añade un `.github/dependabot.yml` para Maven, para los Dockerfile y para las acciones, con la [lista de opciones](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference) delante. Los tres se llaman `maven`, `docker` y `github-actions`. Cuando llegue la primera propuesta, no la juntes sin más: mira qué cambia, si el pipeline pasa y qué harías si el salto fuera de versión mayor.

Este workflow es tuyo. El otro, `modulo-2-3.yml`, pide la corrección: no lo cambies.

### Los logs, las métricas y las trazas

Añade a tu `compose.yaml` un servicio con la imagen `grafana/otel-lgtm` y una versión concreta, y publica su puerto 3000. Entra en `http://localhost:3000` con usuario y contraseña `admin`.

- Para ver el SQL dentro de las trazas, la dependencia de la lección 22.
- `travel` ya sabe enviar las suyas: dale la misma variable.
- Si cambias lo que recibe el constructor de `Travel`, `TravelTest` deja de compilar. Adáptalo sin cambiar lo que comprueba.
- **El SMS.** `Confirmations` hace como que envía un SMS en otro hilo y tarda un segundo. Su línea de log lleva `visitId`, y nunca el teléfono.

**Los logs, en el mismo panel.** Es opcional y cómodo: así pasas de una traza a sus logs con un clic. Hacen falta tres piezas, con la última versión de la dependencia, que va siempre como `-alpha`:

1. En `pom.xml`, `io.opentelemetry.instrumentation:opentelemetry-logback-appender-1.0`.
2. `src/main/resources/logback-spring.xml`, que escribe en la consola y además envía:

```xml
<configuration>
  <include resource="org/springframework/boot/logging/logback/defaults.xml"/>
  <include resource="org/springframework/boot/logging/logback/structured-console-appender.xml"/>
  <appender name="OTEL" class="io.opentelemetry.instrumentation.logback.appender.v1_0.OpenTelemetryAppender">
    <captureKeyValuePairAttributes>true</captureKeyValuePairAttributes>
  </appender>
  <root level="INFO">
    <appender-ref ref="CONSOLE"/>
    <appender-ref ref="OTEL"/>
  </root>
</configuration>
```

3. La clase que los une, `OpenTelemetryAppenderInitializer`, tal como está en [la documentación de Spring Boot](https://docs.spring.io/spring-boot/reference/actuator/loggers.html#actuator.loggers.opentelemetry).

En Grafana, con la fuente Loki: `{service_name="visits"} | visitId="24061"`.

### Los cuatro avisos

Con el sistema en marcha en contenedores y las trazas llegando, provócalos desde `oncall`:

| Aviso | Cómo se provoca |
| --- | --- |
| 1. El listado del lunes | `node load/load.mjs listado 60` |
| 2. A las nueve se para todo | `node load/load.mjs nueve 60` |
| 3. Se reinicia sola | `node load/load.mjs huecos 120` |
| 4. La visita de madrugada | Pide el día 10 de noviembre de 2026 y busca la «Urgencia de noche» |

El número del final son los segundos. Al terminar sale una tabla con lo que ha tardado cada cosa. Con las averías puestas puede haber errores de conexión: también son una pista.

Para cada uno, **antes de abrir el código**, crea `oncall/incidents/1-listado.md` y sigue el mismo orden:

1. **El dato.** La tabla de la carga, pegada entera.
2. **Las pruebas.** Qué has mirado y qué decía: una traza, una gráfica, un volcado de hilos, un histograma de clases. Con capturas o texto.
3. **Lo que has descartado,** y con qué.
4. **La causa,** en dos frases. Ahora sí, ve al código y señala la línea.
5. **El arreglo,** en su *commit*.
6. **El mismo dato, después.** La misma orden, con los mismos segundos.

**Cuando tengas el informe escrito hasta la causa,** abre las reglas que el arreglo tiene que respetar. Antes no: cuentan parte de lo que pasa.

<details>
<summary>Reglas del negocio. Ábrelas con el informe escrito</summary>

- **Aviso 1.** El listado dice lo mismo que hoy, por hora de inicio. El corrector admite cuatro consultas como mucho, haya las visitas que haya.
- **Aviso 2.** Si `travel` no contesta en **2 segundos** o contesta mal, se reserva igual, contando **30 minutos** de camino. Queda una línea de aviso, no un error para quien reserva. El navegador puede esperar un poco más, pero no siete segundos. Aumentar las conexiones no cuenta como arreglo.
- **Aviso 2, y siempre.** Un técnico nunca tiene dos visitas que se pisen, tampoco si veinte personas reservan a la vez. El que no cabe recibe un `409`.
- **Aviso 3.** Los huecos libres son los de **ahora**: si alguien acaba de reservar uno, ya no sale. Si guardas algo en memoria, que tenga un tope.
- **Aviso 4.** Un «día» es un día de Madrid. Cambiar la zona del contenedor o la de Java, al arrancar o con `TimeZone.setDefault`, no cuenta como arreglo: afecta a todo el programa, y lo que dependa de ella vuelve a fallar en otro sitio.

</details>

Para mirar dentro de Java, la lección 26 tiene la orden. El nombre del contenedor te lo da `docker compose ps`.

### El panel

Seis gráficas como mucho: reservas por minuto y cómo acaban; peticiones, errores y p95 por ruta; conexiones en uso y esperando; memoria de Java; lo que tarda `travel`. Mete carga, mira si cada una se mueve y quita la que no te haya ayudado en ningún aviso.

La alerta avisa de algo que la gente nota. En `NOTAS.md`: la regla, por qué ese número y ese tiempo, y qué haría quien la reciba. Pruébala con el aviso 2 **sin** arreglar: recupera un momento la versión de antes, que para eso está su imagen.

Encima de la alerta, escribe también el **objetivo** del que sale (lección 23): qué se mide, cuánto se pide y en qué plazo, y cuántas reservas pueden fallar al mes si lo cumples.

En Grafana, «Export» guarda el panel en un fichero. Sin él, se pierde al borrar el contenedor.

### La prueba de carga

`load.mjs` sirve para provocar los avisos, pero tiene truco: cada persona espera su respuesta antes de pedir otra vez. Aquí escribes la tuya, `oncall/load/gente.js`, con k6, que no hace falta instalar. Desde `oncall`:

```bash
docker run --rm -i --network oncall_default grafana/k6 run - < load/gente.js
```

`oncall_default` es la red que crea Compose; `docker network ls` te dice su nombre si has puesto otro. Dentro de ella, la dirección es `http://visits:8092`.

- **Decide el reparto** y escríbelo: cuántos miran el listado por cada uno que reserva. Las reservas, en días y técnicos distintos; un `409` no es un fallo de la prueba.
- **Fija cuántas peticiones llegan por segundo,** no cuántas personas hay, y pon umbrales para el p95 y los errores.
- **Súbelo por tramos hasta que no cumpla,** con el panel delante. Anota qué se ha llenado: CPU, conexiones, memoria o la propia herramienta (`dropped_iterations`).
- **Repítela con una sola cosa cambiada,** por ejemplo el número de conexiones, y di si ha servido.

El número vale para tu ordenador. Lo que enseñas es cómo lo has averiguado.

### Tu HelpDesk IA

Sobre tu código de los módulos 1.5 y 2.1. Une antes esa rama a `main`, si no lo está, y trae `main` a `modulo-2-3` con `git merge main`.

**El reparto:** una sola imagen con la API y la pantalla construida, en [Render](https://render.com/docs/web-services); y la base de datos, en [Neon](https://neon.com/docs/introduction/plans). La pantalla y la API comparten dirección, así que la sesión funciona sin tocar CORS. Comprobado en enero de 2027: en Render, el servicio gratuito se duerme a los 15 minutos sin visitas; en Neon, el plan gratuito no caduca y da 1 GB. La base de datos gratuita de Render sí caduca, a los 30 días. Míralo otra vez el día que lo hagas.

1. **Un Dockerfile más,** en la raíz de tu proyecto, con una etapa de Node que construye `frontend`, otra de Maven que construye `backend` y la final. Los ficheros de la web van en `src/main/resources/static` antes de empaquetar.
2. **Las rutas de la pantalla:** si alguien recarga en una, se entrega `index.html`; un `404` de `/api` sigue siendo un `404`. Y la caché de la lección 6.
3. **Prueba esa imagen en tu ordenador** con `--memory 512m --cpus 0.1`, que es lo que da el plan gratuito, y cárgala un rato. Arrancar puede costarle minuto y medio: mejor saberlo ahora.
4. **Publícala** en `ghcr.io` con un trabajo más en tu pipeline, para `linux/amd64`.
5. **En Neon,** crea un proyecto en una región de Europa y copia los datos de conexión. La URL para Java empieza por `jdbc:postgresql://` y lleva `?sslmode=require`.
6. **En Render,** un «Web Service» a partir de una imagen existente, con el plan gratuito y una región de Europa. Las variables van en «Environment». Tu programa tiene que escuchar en el puerto de la variable `PORT`.
7. **Detrás de un proxy:** dile a Spring que lea sus cabeceras (lección 28), y comprueba en el navegador que la cookie de sesión sale como `Secure`.
8. **Lo que no puede salir:** usuarios de prueba con contraseña conocida que puedan borrar cosas, datos de personas reales y Actuator. Crea una cuenta de demostración con el papel que menos puede.
9. **Desplegar desde el pipeline:** Render da una dirección secreta que despliega la imagen que le digas ([*deploy hook*](https://render.com/docs/deploy-hooks)). Va en los secretos de GitHub, y la imagen, en el parámetro `imgURL`, codificada para ir en una dirección (`/` es `%2F` y `:` es `%3A`). Render contesta en cuanto recibe el encargo, con la versión vieja aún en marcha. Por eso el trabajo pregunta cada pocos segundos hasta que tu programa diga el commit nuevo, con un límite de tiempo, y termina con una petición de verdad. Para que lo diga, pásalo al construir la imagen (`ARG GIT_SHA` en cada etapa que lo use, `ENV APP_VERSION=$GIT_SHA` en la final, y `docker build --build-arg GIT_SHA=$GITHUB_SHA`) y devuélvelo en una ruta pequeña tuya, como `/api/version`. El commit de un repositorio público no es un secreto.
10. **Los errores de la pantalla.** Un `ErrorHandler` tuyo los envía a una dirección de la API que también sirve sin haber entrado, con tamaño máximo y límite de intentos. Decide qué pasa con la protección CSRF del módulo 1.5. La pantalla recibe el mismo commit con `--define` (lección 29). El mapa se genera sin enlazar y se guarda como artefacto del pipeline, con el commit. Para sacarlo de la etapa de Node, `docker build --target <etapa> --output mapas .`, o construye la pantalla antes, en el propio trabajo. Comprueba que no está en la imagen. Para probarlo, pon un fallo a propósito en un botón y quítalo después.

Despertar puede llevar más de un minuto. Dilo en la portada de tu repositorio y abre la web antes de enseñarla.

## Parte 2: con un agente

**El fallo que no conoces.** En una sesión limpia, en otra copia del repositorio (`git worktree add ../averia`), dale este encargo:

> Mete una sola avería de operación en `oncall`, de las que se ven en producción: configuración, red, memoria, arranque, plazos o base de datos. Que el sistema arranque o casi arranque. No me digas cuál es ni la comentes en el código. Guarda la explicación en `/tmp/averia.txt` y dime solo qué queja tendría un cliente.

Después, sin `git diff` y sin abrir ese fichero, encuentra la causa desde fuera: estados, logs, trazas, métricas. Escribe el quinto informe en `incidents/` y solo entonces compara. Si te ha durado menos de diez minutos, pídele otra más difícil.

**El pipeline, revisado.** Pídele a otra sesión que revise `oncall.yml` y los dos Dockerfile, y que proponga en una rama como mucho cinco mejoras, cada una con su porqué y un enlace oficial. Tú decides. Mira sobre todo: si pide más permisos, si añade acciones de terceros sin su commit, si baja algún plazo sin decir por qué y si lo que enlaza existe.

## Qué no practica

**Varias copias a la vez y el cambio de una por otra sin parar:** eso es Kubernetes, en el módulo siguiente. Tampoco la nube de un gran proveedor, sus permisos y su factura, ni guardar trazas de un sistema grande, ni un servicio de guardias con turnos. El cortacircuitos y los mensajes que no se pueden perder son del módulo 3.2.

Este programa no pide entrar. En una empresa no se podría publicar así, y por eso lo que sale a internet es tu HelpDesk IA.

## Para tu portfolio

Crea `oncall/README.md` con:

1. **El problema** en dos frases: un programa que solo funcionaba en un ordenador, y cuatro averías que nadie sabía explicar.
2. **Un dibujo** del sistema: qué contenedores hay y quién llama a quién.
3. **Un aviso contado entero,** con su traza o su gráfica, y la tabla de antes y después. Los demás, enlazados.
4. **El recorrido de un cambio,** desde el commit hasta la dirección pública, y cómo se vuelve atrás.
5. **La dirección de tu HelpDesk IA,** si la has publicado, con sus límites dichos.
6. **Cómo trabajaste con el agente:** qué avería te puso, cuánto tardaste y qué mejoras rechazaste.
7. **Qué venía dado:** el programa, `travel` y la carga.

Di que la empresa es un supuesto. Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain the on-call week"
git switch main
git merge modulo-2-3
git push
```
