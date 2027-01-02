# Las recogidas que nadie encuentra

Una API de recogidas que escribió otro equipo, ocho avisos sin causa y un transportista que hay que conectar. Es el taller de «HTTP y APIs a fondo»: en el proyecto construyes una API desde un contrato; aquí mantienes una que ya se usa.

**Se hace en el ordenador, no en la app.** Es independiente del proyecto de avisos: otra carpeta, `taller-http/`, y otra rama.

## Para qué sirve

Una empresa de mensajería recoge paquetes en tiendas de barrio. Las tiendas piden la recogida desde una web pequeña y los mensajeros salen con la hoja del día. Cuando la API se equivoca, un mensajero va el día que no es o nadie va.

Quieren dejar de perder recogidas, pedir las etiquetas al transportista sin que una persona las copie y poder cambiar la API sin llamar a todas las tiendas la noche antes.

La empresa es un supuesto y los datos son inventados. Los fallos son de los que se encuentran en APIs de verdad.

## Qué vas a aprender

- Situar un fallo en el cliente, la red o el servidor antes de abrir el código.
- Entrar en una API ajena y corregirla con un test por HTTP para cada fallo.
- Conectar un servicio externo que tarda, se cae y cambia.
- Cambiar un campo que ya se usa sin romper a nadie.
- Aceptar ficheros, entregar informes lentos y mantener un contrato que dice la verdad.

## Qué necesitas

- Haber hecho la [guía de Spring Boot](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-primera-ruta) o tener soltura con controladores y validación.
- Tu repositorio `helpdesk-ia`, [JDK 25](https://adoptium.net/temurin/releases/?version=25), [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior, [Node](https://nodejs.org/en/download) 24 y `curl`. No hace falta Docker.
- Entre 16 y 20 horas, en varios días. Cada aviso se puede cerrar en menos de una hora.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Trae el punto de partida a `main` y crea tu rama,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- taller-http .github/workflows/taller-http.yml
git add -A
git commit -m "chore: add HTTP workshop starting point"
git push
git switch -c taller-http
```

Si Git dice que `base` ya existe, sigue con la línea siguiente. Si dice que no hay nada que guardar, tu repositorio ya traía el taller: sigue.

**2. Arranca la API** y déjala en esa terminal. Se para con `Ctrl+C`:

```bash
cd taller-http
mvn spring-boot:run
```

**3. Úsala desde otra terminal,** también en `taller-http`. Trae cinco recogidas de ejemplo:

```bash
curl -i "http://localhost:8080/pickups/FLOR-101"
curl -i "http://localhost:8080/pickups?shop=floristeria&day=2026-05-04"
```

**4. Prueba la tienda,** el programa que usan las webs para hablar con la API. Está en `shop/`, en TypeScript, y Node lo ejecuta tal cual:

```bash
node shop/src/main.ts ver FLOR-101
cd shop && npm install && npm test && npm run check
```

**5. Arranca el transportista de mentira** en una tercera terminal, cuando llegues a ese objetivo:

```bash
java lab/Carrier.java
```

**6. Sube tu trabajo** con `git push -u origin taller-http`. GitHub ejecuta tests que no están en tu copia y la app te enseña qué objetivos pasan. No los busques: contienen la pista de cada fallo.

Los tests que trae el taller pasan todos. Aun así hay ocho avisos: eso dice algo de los tests.

**Qué haces a mano.** Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces.
- **A mano, con la guía de la academia:** escribes tú, con la lección o la sección indicada.
- **Con un agente:** lo encargas y después lo compruebas.

Si usas un agente como tutor, no le pegues un aviso para que encuentre la causa: es justo lo que se aprende aquí.

## Objetivos

### Los comprueban los tests

- [ ] **Los avisos de la tienda.** De los ocho, los que se arreglan en `shop/src/client.ts` y no en la API. Decide tú cuáles son, con la petición delante.
  - **A mano, con la guía de la academia:** la lección [¿De quién es el fallo?](https://andresfernandeznad.github.io/mi-academia/m/http-apis/diagnosticar-peticion).
  - **A mano, con la documentación oficial:** [`fetch`](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).
- [ ] **Los avisos de la API.** Los que se arreglan en la API, cada uno con un test tuyo por HTTP que fallaba antes y con el resultado que pide «Cómo tiene que quedar». Los comprueban varios tests, que en GitHub dicen qué falta sin decir la causa.
  - **A mano, con la guía de la academia:** las lecciones [Por qué Spring responde eso](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-por-que-4xx) y [JSON](https://andresfernandeznad.github.io/mi-academia/m/http-apis/json-sin-sorpresas).
  - **A mano, con la documentación oficial:** [MockMvc](https://docs.spring.io/spring-framework/reference/testing/mockmvc.html) y [errores en Spring](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html).
- [ ] **Sigue cada petición.** Toda respuesta lleva `X-Request-Id`, también los errores, y ese valor sale en cada línea del registro. Si llega uno de fuera, se reutiliza cuando es razonable. Lo comprueba `RequestIdTest`.
  - **A mano, con la guía de la academia:** la lección [Seguir una petición](https://andresfernandeznad.github.io/mi-academia/m/http-apis/registro-de-peticiones).
- [ ] **Cambia la dirección sin romper a nadie.** La API acepta y devuelve la dirección por partes, la tienda antigua sigue funcionando y quien usa lo viejo recibe un aviso. Reglas en «La dirección». Lo comprueba `AddressMigrationTest`.
  - **A mano, con la guía de la academia:** la lección [Que el contrato no mienta](https://andresfernandeznad.github.io/mi-academia/m/http-apis/contrato-y-codigo).
  - **A mano, con la documentación oficial:** [`Deprecation`](https://www.rfc-editor.org/rfc/rfc9745.html) y [`Sunset`](https://www.rfc-editor.org/rfc/rfc8594.html).
- [ ] **Pide la etiqueta al transportista.** `POST /pickups/{reference}/label`, con las reglas de «El transportista» cuando todo va bien. Lo comprueba `CarrierLabelTest`.
  - **A mano, con la guía de la academia:** la lección [Llamar a otra API](https://andresfernandeznad.github.io/mi-academia/m/http-apis/cliente-rest).
  - **A mano, con la documentación oficial:** [`RestClient`](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html).
- [ ] **Cuando el transportista falla.** Las reglas de «Cuando falla», con tus tests de cada caso. Lo comprueban `CarrierFailuresTest` y `CarrierOffTest`.
  - **A mano, con la guía de la academia:** las lecciones [Cuando la otra API falla](https://andresfernandeznad.github.io/mi-academia/m/http-apis/fallos-de-otra-api) y [Probar una integración](https://andresfernandeznad.github.io/mi-academia/m/http-apis/probar-un-cliente).
- [ ] **El albarán en PDF.** Se sube, se sustituye y se descarga, con las reglas de «El albarán». Lo comprueba `ReceiptTest`.
  - **A mano, con la guía de la academia:** la lección [Subir y descargar ficheros](https://andresfernandeznad.github.io/mi-academia/m/http-apis/ficheros-http).
  - **A mano, con la documentación oficial:** [multipart en Spring](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/multipart-forms.html).
- [ ] **Un informe que tarda.** La exportación responde al momento y se recoge después, como dice «La exportación». Lo comprueba `ExportTest`.
  - **A mano, con la guía de la academia:** la lección [Operaciones largas](https://andresfernandeznad.github.io/mi-academia/m/http-apis/operaciones-largas) y la sección «La exportación» de esta guía.
- [ ] **El contrato dice la verdad.** `contract/pickups.yaml` describe lo que la API responde, también los errores y las rutas nuevas. Un test tuyo lo comprueba con respuestas reales. Lo comprueba `HonestContractTest`.
  - **A mano, con la guía de la academia:** la lección [Que el contrato no mienta](https://andresfernandeznad.github.io/mi-academia/m/http-apis/contrato-y-codigo) y la sección «El contrato» de esta guía.
  - **Con un agente:** las rutas nuevas en el YAML, cuando tu test ya exista y pueda decirle si se equivoca.

### Los compruebas tú

- [ ] **Haz el mapa.** El recorrido de una petición de alta, con el depurador, y las diferencias entre las rutas reales y el contrato. Las cinco preguntas de «El mapa», contestadas antes de abrir las respuestas.
  - **A mano, con la guía de la academia:** la lección [Entrar en una API que no conoces](https://andresfernandeznad.github.io/mi-academia/m/http-apis/api-de-otro).
- [ ] **Un diagnóstico por aviso.** Una tabla con ocho filas: la petición exacta, de qué lado estaba el fallo, qué lo demuestra y qué has hecho. El aviso 8 no se arregla: se contesta.
  - **A mano, con la guía de la academia:** la lección [¿De quién es el fallo?](https://andresfernandeznad.github.io/mi-academia/m/http-apis/diagnosticar-peticion).
- [ ] **Tus tests detectan los fallos.** Deshaz cada arreglo por separado, también el límite de tiempo y la clave repetida del transportista, y mira cómo un test tuyo se pone en rojo.
  - **A mano, con la guía de la academia:** la lección [Probar una integración](https://andresfernandeznad.github.io/mi-academia/m/http-apis/probar-un-cliente).
- [ ] **La tienda usa el contrato.** Sus tipos se generan con `npm run generate`. Has quitado a propósito un campo del contrato, has regenerado y has visto qué señala `npm run check`.
  - **A mano, con la guía de la academia:** la lección [Del contrato al cliente](https://andresfernandeznad.github.io/mi-academia/m/http-apis/cliente-desde-contrato).
- [ ] **Explica el cambio.** Un pull request de `taller-http` a `main` con lo que pide «Para tu portfolio».
  - **A mano, con la guía de la academia:** la lección [Entregar un pull request](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/entregar-pull-request).

## El orden

El mapa, los avisos uno a uno, el identificador de cada petición y la dirección. Después, el transportista: primero que funcione y luego que falle. El albarán y la exportación son independientes. El contrato se corrige desde el principio y se cierra al final.

## El mapa

1. ¿En qué tres cosas no coinciden las rutas y las respuestas de la API con el contrato?
2. ¿Qué fallos no pueden ver los tests que trae, y cuál sería el primero que escribirías?
3. ¿Dónde se convierte una excepción en una respuesta? ¿Qué errores no pasan por ahí?
4. ¿Qué devuelve `change` en cada uno de sus caminos?
5. Dos tiendas eligen la misma referencia. ¿Qué pasa?

<details>
<summary>Ábrelo solo cuando hayas contestado las cinco</summary>

1. El alta responde 201 y el contrato dice 200. Anular es `POST …/cancel` y el contrato dice `DELETE`. La respuesta lleva `day`, que no está documentado. Si además has visto que `notes` puede ser `null`, mejor: es la cuarta.
2. Crean el servicio con `new`, así que no pasan por HTTP: no ven rutas, códigos, validación ni JSON. El primero, el recorrido de alta y consulta por HTTP.
3. En `ApiErrors`. No pasan por ahí los casos en los que el servicio devuelve un resultado en lugar de lanzar una excepción. Tampoco un error que nadie esperaba: sale un 500 con otro formato.
4. La recogida cambiada, un `Map` con `error` que también sale con un 200, o una excepción si no existe.
5. La segunda recibe un 409, aunque sea de otra tienda. ¿Es lo que se quería? No se puede saber por el código: es una pregunta para quien la usa.

</details>

## Los avisos

Llegan como los escribe la gente. No dicen la causa, y a veces se equivocan al suponerla.

1. **«Desde la tienda nueva no se puede pedir ninguna recogida.** Será que la API está caída.» Lo que hacen: `node shop/src/main.ts pedir '{"reference":"PRUEBA-1","shop":"libreria","address":"Calle Norte 22, 28015 Madrid","grams":900,"collectAt":"2026-05-06T10:00:00+02:00"}'`
2. **«Nos devuelve “Failed to read request” y no sabemos qué hemos hecho mal.** Nuestro programa es de otra empresa y envía `"collectAt": "06/05/2026 10:00"`.» En el registro de la API no hay nada.
3. **«Anulamos la FLOR-102, el programa dijo “Anulada” y el mensajero ya la llevaba encima.»** La floristería quiere saberlo en el momento.
4. **«La recogida sale en la hoja del día anterior.** Solo pasa con las del turno de noche, las que se piden para las 00:30.»
5. **«Cambiamos la dirección, contestó que bien y el mensajero fue a la antigua.»** Envían `PATCH /pickups/FLOR-101` con `{"adress": "Calle Luna 9, 28004 Madrid"}`.
6. **«Busco LIBRO-8#B y dice que no existe.** La LIBRO-7 sí la encuentra.» Lo que hacen: `node shop/src/main.ts ver 'LIBRO-8#B'`
7. **«El listado de la floristería falla a ratos.** El día 4 va bien y el 5, no. Será que los martes hay más gente.»
8. **«Hemos puesto el listado en nuestra propia web y no sale nada.** Con `curl` funciona. La consola dice no sé qué de CORS.»

## Cómo tiene que quedar

- Una petición que no se entiende recibe un **400** en `application/problem+json` que nombra el campo. No enseña clases ni excepciones. Y el registro dice la causa.
- Un campo que la API no conoce no se ignora, ni al registrar ni al cambiar. También es un 400 que lo nombra.
- Lo que no se puede hacer por el estado de la recogida es un **409**, en el mismo formato. Busca si hay más de un sitio.
- El día de una recogida es el de España, donde trabajan los mensajeros, en verano y en invierno.
- El listado sale completo cualquier día, con las notas cortadas a 40 caracteres.
- Una referencia puede llevar cualquier carácter menos `/` y `\`. Arregla también los otros sitios de la tienda con el mismo problema.
- El aviso 8 se contesta por escrito: qué pasa, por qué `curl` no lo nota y qué haría falta saber antes de autorizar su web. No abras la API a todos los orígenes: cómo se hace bien está en [Seguridad web](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web).

Tus tests van por HTTP, con `MockMvc`. Uno por aviso, y en rojo antes del arreglo.

## La dirección

Para calcular las tarifas por zona hace falta el código postal, y hoy la dirección es un texto. El campo nuevo se llama `location`:

```json
"location": { "street": "Calle Sol 3", "postcode": "28001", "city": "Madrid" }
```

- Al registrar y al cambiar se acepta `address` o `location`. Las dos a la vez es un 400, y ninguna al registrar, también. Dentro de `location`, las tres partes son obligatorias y el código postal tiene cinco cifras.
- Las respuestas llevan siempre las dos. Con `location`, `address` es `calle, código ciudad`: «Calle Sol 3, 28001 Madrid». Si solo se conoce el texto antiguo, `location` es `null`: no intentes partirlo.
- Las dos no se contradicen nunca. Si una tienda antigua cambia `address`, el `location` anterior ya no vale.
- Cuando una petición usa `address`, la respuesta lleva `Deprecation`, con el 1 de julio de 2026, y `Sunset`, con el 31 de enero de 2027. Y queda una línea en el registro con la tienda, para saber a quién escribir.
- No retires `address`. Escribe en el pull request qué tendría que decir el registro para poder hacerlo.

## El transportista

Su documentación, entera:

> `POST /v1/labels` crea una etiqueta. Identifícate con `Authorization: Bearer <clave>`.
>
> Cuerpo: `{"external_ref": "FLOR-101", "address": "…", "weight_g": 800}`, los tres obligatorios.
>
> Respuesta 201: `{"label_id": "L-1", "tracking": {"code": "TR1ES", "state": "CREATED"}, "price_cents": 495}`. Estados: `CREATED`, `COLLECTED`, `DELIVERED`. Podemos añadir otros sin avisar.
>
> Si envías `Idempotency-Key`, repetir la petición devuelve la misma etiqueta. Con demasiadas peticiones respondemos 429 con `Retry-After` en segundos. En mantenimiento, 503.

El de mentira escucha en `http://localhost:9090` y su clave es `clave-de-prueba`. Pruébalo antes con `curl`.

Lo que tiene que hacer tu API:

- `POST /pickups/{reference}/label`, sin cuerpo, responde **201** con `{"tracking": "TR1ES", "state": "CREADA"}`. Ningún nombre del transportista sale en tu respuesta.
- Los estados son `CREADA`, `RECOGIDA`, `ENTREGADA` y, para cualquiera que no conozcas, `EN_TRAMITE`.
- Si la recogida ya tiene etiqueta, responde **200** con la misma, sin llamar otra vez.
- Una recogida que no existe es un 404 y una anulada, un 409. En ninguno de los dos casos se llama.
- La dirección y la clave del transportista están en las propiedades `carrier.url` y `carrier.key`. La clave se lee de la variable `CARRIER_KEY` y no está en Git. Para arrancar: `CARRIER_KEY=clave-de-prueba mvn spring-boot:run`. Tus tests no tienen esa variable: dales una clave inventada con `@SpringBootTest(properties = "carrier.key=prueba")`.

## Cuando falla

Prueba cada modo del transportista de mentira, por ejemplo con `curl -X PUT localhost:9090/mode/slow`. Los demás son `down`, `busy`, `changed`, `cut`, `html` y `ok`. `cut` crea la etiqueta, corta una vez antes de contestar y vuelve solo a `ok`.

| Qué le pasa | Qué hace tu API | Qué responde si no hay manera |
| --- | --- | --- |
| 503, o no se puede conectar | hasta 3 llamadas | 503 con `Retry-After` |
| 429 | espera lo que pide, si son 3 segundos o menos, y repite. Si no lo dice, trátalo como un 503 | 503 con `Retry-After`, sin esperar |
| No contesta en 2 segundos | hasta 3 llamadas | 504 |
| Se corta la conexión | hasta 3 llamadas | 502, 503 o 504: decide y explica |
| 400, 401 u otro 4xx | no repite | 502 |
| Contesta bien, pero sin lo que necesitas: otro formato, vacío o sin código | no repite | 502 |

- En total, nadie espera más de **8 segundos**.
- Pase lo que pase, una recogida tiene **una sola etiqueta**, también si alguien lo intenta otra vez después de un fallo.
- Los errores van en `application/problem+json`, con un texto tuyo. Lo que dijo el transportista va al registro. La clave, a ningún sitio.

Si repites tras un fallo y te sale un duplicado en la terminal del transportista, ya sabes qué revisar.

## El albarán

- `PUT /pickups/{reference}/receipt` recibe `multipart/form-data` con un trozo llamado `file`. Responde **204** y sustituye al anterior.
- Como mucho 1 MB: si se pasa, **413**. Solo PDF, y se decide por el contenido, que empieza por `%PDF-`: si no, **415**.
- `GET` en la misma ruta lo devuelve como `application/pdf`, para guardar, con el nombre `albaran-<referencia>.pdf`. Sin albarán o sin recogida, 404.
- El nombre que envía el cliente no se usa para nada.

Basta con guardarlo en memoria. En el pull request, di dónde iría en producción y por qué.

## La exportación

`Exporter.csv(shop)` ya existe y tarda 2 segundos, que con datos reales serían minutos. No lo cambies.

- `POST /exports` con `{"shop": "floristeria"}` responde **202** sin esperar, con `Location: /exports/{id}`. Sin tienda, 400.
- `GET /exports/{id}` responde `{"id": "…", "status": "EN_CURSO"}`. Al acabar, `LISTA`, con `"file": "/exports/{id}/file"`. Si algo falla, `FALLIDA`. Un trabajo que no existe es un 404.
- `GET /exports/{id}/file` devuelve el CSV como `text/csv`. Si aún no está, 409.

Todavía no has visto hilos: con esto basta, y los porqués están en *Concurrencia y JVM*. Un `ExecutorService` ejecuta trabajo en otro hilo y devuelve un `Future`:

```java
ExecutorService workers = Executors.newFixedThreadPool(2);
Future<String> job = workers.submit(() -> exporter.csv(shop));

job.state();       // RUNNING, SUCCESS, FAILED o CANCELLED
job.resultNow();   // el resultado, si ha terminado bien
```

Guarda los trabajos en un `ConcurrentHashMap`, porque los leen varias peticiones a la vez.

## El contrato

Antes de añadir nada, corrige las diferencias que encontraste en el mapa. Después escribe el test. El proyecto ya trae lo necesario: `YAMLMapper` lee el fichero y `SchemaRegistry`, de `com.networknt.schema`, valida un JSON contra un esquema. Llama a la API, busca en el YAML la ruta, el método y el código que ha respondido, y valida el cuerpo.

Cuando funcione, rompe algo para verlo fallar: quita `day` del YAML. Si sigue pasando, es que el esquema admite campos sin documentar: la respuesta `Pickup` tiene que llevar `additionalProperties: false`. Marca `address` como `deprecated` donde se recibe, y documenta también las rutas del transportista, el albarán y la exportación, con sus errores.

Mira la documentación del [validador](https://github.com/networknt/json-schema-validator) y de [OpenAPI](https://spec.openapis.org/oas/latest.html). Los esquemas con `$ref` necesitan que `components` esté en el mismo documento que validas.

## Para tu portfolio

Un pull request en tu repositorio con:

- la tabla de los ocho avisos: petición, lado, prueba y arreglo;
- las reglas de la integración y el test que demuestra cada una;
- cómo se retira `address`: qué se avisa, qué se mide y quién decide;
- qué no has hecho y qué pondrías antes de llevarlo a producción.

**Para contarlo en dos minutos:** «Heredé una API con ocho quejas sin causa. Situé cada una con la petición delante: no todas eran de la API. Conecté un transportista que se cae y corta conexiones sin duplicar ni una etiqueta, y cambié el campo de la dirección sin tocar a las tiendas que ya la usaban».
