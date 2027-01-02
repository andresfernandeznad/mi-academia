# API de avisos de un operador de internet

Una API en Spring Boot que recibe averías y reclamaciones, da una clave para seguirlas y no pierde ni duplica ninguna. Es el proyecto del módulo de HTTP y la primera pieza de **HelpDesk IA** en el servidor.

**Se hace en el ordenador, no en la app.** Tienes un contrato, una aplicación vacía y unos tests que fallan. La parte 1 la programas tú. En la parte 2 escribes el contrato y los tests, y un agente programa.

## Para qué sirve

Un operador local da fibra y móvil en unos cuantos pueblos. Una noche, una excavadora corta la fibra de uno de ellos. Los clientes avisan con datos móviles y mala cobertura, y varios pulsan «Enviar» más de una vez.

Hoy los avisos llegan por teléfono, correo y WhatsApp. Se repiten, faltan datos y dos personas corrigen el mismo a la vez. El operador pide **una única entrada** que funcione con mala cobertura y en la que nadie pise el trabajo de nadie.

El operador es un supuesto, pero el problema es real. La [Ley 10/2025](https://www.boe.es/buscar/act.php?id=BOE-A-2025-26698) obliga a dar una clave para seguir cada gestión y a contestar en plazo. Este ejercicio no garantiza que una empresa la cumpla.

## Qué vas a aprender

- Implementar una API a partir de un contrato, sin inventarte respuestas.
- Explicar los errores con un formato estándar y sin enseñar detalles internos.
- Evitar que se pierdan cambios cuando dos personas editan a la vez.
- Hacer que reintentar un envío sea seguro.
- Especificar una ampliación, delegarla en un agente y revisar lo que entrega.

## Qué necesitas

- Una cuenta de [GitHub](https://github.com/).
- [Git](https://git-scm.com/downloads) y tu editor de siempre.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `mvn -version` debe decir `Java version: 25`.
- Para la parte 2, un agente de código, el que prefieras. Mi Academia no usa ni paga ninguno.

## Cómo empezar

**¿Es tu primera API con Spring Boot?** Haz antes la [guía de Spring Boot](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-primera-ruta), las lecciones 16 a 20 del módulo. Son unas 2 horas y media con otro problema, y te enseñan las piezas que usarás aquí.

**1. Crea tu repositorio.** Abre [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base) y pulsa **Use this template** → **Create a new repository**. Llámalo `helpdesk-ia` y déjalo **público**: si no, la app no puede leer el resultado.

Si ya lo creaste para el Curso 0, usa el mismo, sin volver a clonarlo. En la raíz del repositorio, ejecuta `git switch main`, `git pull` y `git switch -c modulo-1-1`, y pasa al paso 3.

**2. Descárgalo y crea la rama del módulo.** Cambia `TU-USUARIO` por el tuyo:

```bash
git clone https://github.com/TU-USUARIO/helpdesk-ia.git
cd helpdesk-ia
git switch -c modulo-1-1
```

**3. Ejecuta los tests.** Tienen que fallar: es el punto de partida.

```bash
cd backend
mvn test
```

**4. Lee el contrato.** `contract/openapi.yaml` dice qué rutas hay, qué recibe cada una y qué responde en cada caso. Los tests hablan con tu API por HTTP y no conocen tus clases: organiza el código como quieras. Para leerlo: `$ref` lleva a una definición de más abajo, en `components`; `pattern: '\S'` pide algo que no sea un espacio; y una cabecera con `required: true` tiene que ir siempre. Fíjate en que todos los 422 llevan `errors`, también el de una clave reutilizada, que nombra la cabecera.

**5. Programa objetivo a objetivo.** Para ejecutar solo los tests del primero:

```bash
mvn test -Dtest=RegisterTicketTest
```

**6. Sube tu trabajo** cuando quieras, aunque queden tests en rojo:

```bash
git add -A
git commit -m "feat: register tickets"
git push -u origin modulo-1-1
```

Cada push a `modulo-1-1` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples y qué falla.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Registrar y seguir un aviso.** Un cliente avisa y encuentra su caso con la clave que recibe. Tests: `RegisterTicketTest`. Lecciones 2, 3, 4 y 6.
  - **A mano, con la guía de la academia:** las partes [1](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-primera-ruta) y [2](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-servicio) de la guía de Spring Boot, que crean y consultan otro recurso. El `404` lleva ya el formato de error del contrato ([parte 3](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-validar-errores)) y las respuestas, un `ETag` ([lección 6](https://andresfernandeznad.github.io/mi-academia/m/http-apis/etag-condicionales)).
  - **A mano, con la documentación oficial:** [controladores de Spring MVC](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html) y [`ResponseEntity`](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html). El contrato pide la hora en milisegundos: búscalo en [`Instant`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Instant.html).
- [ ] **Errores que dicen qué corregir.** Cada error sigue el contrato y nombra los campos que están mal. Tests: `ExplainErrorsTest`. Lecciones 3 y 9.
  - **A mano, con la guía de la academia:** la [parte 3](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-validar-errores) de la guía de Spring Boot: qué método nombra los campos y por qué un valor desconocido falla antes de validarse.
  - **A mano, con la documentación oficial:** [validación](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html) y [respuestas de error](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html) en Spring MVC.
- [ ] **Corregir solo una parte.** Atención cambia un dato y el resto queda igual; si algo está mal, no cambia nada. Tests: `CorrectTicketTest`. Lección 7.
  - **A mano, con la guía de la academia:** la [parte 4](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-cambios) de la guía de Spring Boot, para leer un cambio parcial.
  - **A mano, con la documentación oficial:** [RFC 7396](https://www.rfc-editor.org/rfc/rfc7396.html), que define JSON Merge Patch en pocas páginas y con ejemplos.
- [ ] **Editar a la vez sin perder nada.** Quien guarda sobre datos viejos recibe un aviso en lugar de borrar el trabajo de otra persona. Tests: `ConcurrentEditTest`.
  - **A mano, con la guía de la academia:** la [lección 6](https://andresfernandeznad.github.io/mi-academia/m/http-apis/etag-condicionales). Su «Error típico» usa SQL; aquí la comprobación atómica la haces en memoria, con lo que viste en la [parte 4](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-cambios) de la guía de Spring Boot.
  - **A mano, con la documentación oficial:** [HTTP Caching](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-caching.html) en Spring MVC, para el `304`.
- [ ] **Reintentar sin duplicar.** Pulsar «Enviar» diez veces a la vez crea un solo aviso. Tests: `SafeRetryTest`.
  - **A mano, con la guía de la academia:** la [lección 8](https://andresfernandeznad.github.io/mi-academia/m/http-apis/idempotency-key) para las reglas. Como aún no hay base de datos, mira además qué métodos de [`ConcurrentHashMap`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html) son atómicos.
- [ ] **Tests propios del listado.** Parte 2. Están escritos antes de delegar, fuera del paquete `grading`.
  - **A mano, con la guía de la academia:** la tabla de la parte 2 y la [lección 10](https://andresfernandeznad.github.io/mi-academia/m/http-apis/paginacion). Los escribes tú: son lo que controla al agente. La corrección solo ve que existen y pasan: si prueban algo lo compruebas tú, rompiendo el listado a propósito.
- [ ] **Contrato ampliado.** Parte 2. `GET /tickets` está en `contract/openapi.yaml`, sin quitar nada de lo que había. Lecciones 13 y 14.
  - **A mano, con la documentación oficial:** [rutas](https://learn.openapis.org/specification/paths.html) y [parámetros](https://learn.openapis.org/specification/parameters.html) en OpenAPI.
- [ ] **Listado de pendientes.** Parte 2. Se recorren todos los avisos sin repetir ni perder ninguno mientras entran otros. Lección 10.
  - **Con un agente:** escribe él todo el código, sin permiso para tocar tus tests ni el contrato.

### Los compruebas tú

- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código.
  - **A mano, con la guía de la academia:** la sección «Parte 1: a mano». Preguntar un concepto sí vale.
- [ ] **Reproduce el corte de fibra.** Arranca la API con `mvn spring-boot:run` y, desde la terminal, registra un aviso, reenvíalo con la misma clave y edítalo dos veces con la misma versión. Tienes que poder predecir cada respuesta.
  - **A mano, con la documentación oficial:** [peticiones HTTP con curl](https://curl.se/docs/httpscripting.html): método, cabeceras y cuerpo.
- [ ] **Decide la caché del aviso.** Un aviso lleva el teléfono de una persona. `GET /tickets/{id}` envía la cabecera `Cache-Control` que le toca, la has visto con `curl -i` y sabes explicar por qué no vale `max-age=3600`.
  - **A mano, con la guía de la academia:** la [lección 5](https://andresfernandeznad.github.io/mi-academia/m/http-apis/cache).
- [ ] **Revisa al agente.** Has leído el cambio entero y has apuntado qué corregiste y por qué.
  - **A mano, con la guía de la academia:** la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios), del módulo «Desarrollar con agentes».
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: qué pasa si dos envíos con la misma clave llegan en el mismo instante.
  - **A mano, con la guía de la academia:** repasa antes la [lección 8](https://andresfernandeznad.github.io/mi-academia/m/http-apis/idempotency-key). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

El contrato manda. Si un test falla y no entiendes por qué, busca en `contract/openapi.yaml` la respuesta que esperaba.

Los avisos se guardan **en memoria** y se pierden al reiniciar. Es a propósito: los pasarás a una base de datos en el módulo 1.3. Hasta entonces no tienes ni el `UPDATE ... WHERE version` de la lección 6 ni la restricción `UNIQUE` de la 8, y una operación atómica en memoria hace su trabajo. Tu código atiende muchas peticiones a la vez, y varios tests lo comprueban.

Tampoco hay usuarios ni pantallas todavía.

## Parte 2: con un agente

**El encargo:** «Quiero ver lo pendiente de cada municipio, lo más reciente primero, sin que se me escape ninguno mientras entran avisos nuevos».

1. **Instrucciones.** Completa la sección «Mi proyecto» de tu `AGENTS.md`: comandos, reglas y trampas. Lo demás del fichero es el tutor: déjalo como está.
2. **Contrato.** Añade tú `GET /tickets` a `contract/openapi.yaml` y sube `info.version`. La tabla de abajo es lo mínimo; el resto lo decides tú.
3. **Tests.** Escribe los tuyos, a mano, y míralos fallar.
4. **Construcción.** Encárgaselo al agente en una sesión limpia, sin permiso para tocar los tests ni el contrato.
5. **Revisión.** Lee el cambio completo antes de subirlo.

| Parte | Lo mínimo |
| --- | --- |
| `town` | Municipio exacto. Opcional |
| `status` | Estado. Se puede repetir: `?status=OPEN&status=IN_PROGRESS`. Opcional |
| `limit` | Avisos por página. El servidor nunca devuelve más de 100: si piden más, no es un error, responde con 100 como máximo |
| `cursor` | El valor de `nextCursor` de la página anterior |
| Respuesta | `items`, con los avisos, y `nextCursor`, que es `null` o no está en la última página |
| Petición incorrecta | Un error 4xx con el mismo formato que los demás. `limit=0` lo es. En el contrato, escribe cada código que devuelvas (`"422"`, no `"4XX"`) |

La corrección busca los cuatro parámetros escritos dentro de `get`, con su nombre: ni compartidos en la ruta ni con `$ref`.

Los tests oficiales de esta parte no vienen en tu copia, para que pienses primero los tuyos. Están en la [rama del corrector](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader): míralos solo después.

Este proyecto no practica las lecciones 11 (consumir APIs) ni 12 (operaciones largas): HelpDesk IA aún no llama a nadie. Las usarás cuando clasifique avisos con un modelo de IA. Tampoco la 15 (versiones de HTTP): eso se configura delante de la aplicación, no en su código.

## Para tu portfolio

Sustituye el README de tu repositorio por uno propio con:

1. **El problema** en dos frases: el corte de fibra y lo que le cuesta al operador.
2. **Una demo** que se siga en tres minutos: aviso, reintento y dos personas editando.
3. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, qué haces con dos envíos simultáneos.
4. **Cómo trabajaste con el agente:** qué le encargaste, qué corregiste y qué aprendiste.
5. **Qué venía dado:** el contrato de la parte 1 y los tests de corrección. El operador es un supuesto.

Usa solo datos inventados: nunca nombres, teléfonos ni averías reales.

Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain the project"
git switch main
git merge modulo-1-1
git push
```
