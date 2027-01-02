# Arquitectura

Cómo está construida Mi Academia y por qué. El diseño de producto está en [DISENO.md](DISENO.md).

## Vista general

```text
content/ (Markdown + JSON)
   │  app/scripts/build-content.ts: valida y compila
   ▼
app/generated/content/*.json  ──►  ng build  ──►  GitHub Pages (PWA)
                                                     │
                       ┌─────────────────────────────┴───────────────┐
                       ▼                                              ▼
            Service worker (caché offline)           IndexedDB (progreso, fuente de verdad)
                                                                      │  SyncService (PKCE + RLS)
                                                                      ▼
                                              Supabase: tablas review_cards y study_days
```

La app no tiene backend propio: todo es estático salvo la copia del progreso en Supabase.

## Pipeline de contenido

- `content/` es la fuente: `roadmap.json`, y por módulo un `module.json`, `lessons/NN-slug.md` y `questions/NN-slug.json`. El formato está en [CONTENIDO.md](CONTENIDO.md).
- `app/scripts/build-content.ts` corre antes de `start` y `build`. Valida todo y, si hay errores, los lista **todos**, cada uno con su fichero, y corta el build. Si no hay errores, genera:
  - `index.json`: el roadmap con el resumen de cada módulo;
  - `<módulo>/<lección>.json`: el HTML de la lección y sus preguntas;
  - `<módulo>/proyecto.json`: el enunciado del proyecto, a partir de su README en `proyectos/`;
  - `competencias.json`: las habilidades de la tabla de `docs/SECTOR.md`;
  - `guias.json`: los documentos de `docs/` que también se leen en la app, en `/guia` ([`compile-guides.ts`](../app/scripts/content/compile-guides.ts)). No hay una segunda copia, y el build falla si desaparece un apartado que se usa;
  - `questions.json`: todas las preguntas con su origen, para el repaso.
  - `simulacros.json` y `entrevistas.json`, a partir de `content/simulacros/` y `content/entrevistas.json` ([`compile-practice.ts`](../app/scripts/content/compile-practice.ts)). Sus preguntas usan el formato de las lecciones, pero no entran en el repaso;
  - `busqueda.json`: el texto de cada lección y ejercicio. Los retos no entran, para no verlos antes de tiempo.
- El Markdown se convierte a HTML **en el build** con `marked`, y el código se colorea ahí con `highlight.js` ([`markdown.ts`](../app/scripts/content/markdown.ts)): la app no carga ningún parser.
- Los scripts son TypeScript que Node 24 ejecuta directamente (type stripping), con tests en `node:test`. El modelo de datos compartido está en [`content.model.ts`](../app/src/app/content/content.model.ts).

## La app

Angular 22: componentes standalone, signals, sin Zone.js y `OnPush`. Cada página se carga de forma diferida.

| Carpeta | Responsabilidad |
| --- | --- |
| `content/` | `ContentService`: carga el JSON compilado con `httpResource`, con URLs relativas al `base href` |
| `features/` | Páginas (contenedores): roadmap, módulo, lección, ejercicios (`/ejercicios`), guía de un ejercicio (`/m/<módulo>/proyecto`), diagnóstico (`/m/<módulo>/diagnostico`), mapa de competencias (`/competencias`), plan (`/plan`), guía (`/guia`), práctica (`/practica`, `/simulacros/<id>`, `/portfolio` y `/entrevistas`), repaso (`/repaso`) y cuenta (`/cuenta`) |
| `quiz/` | Corrección pura (`grading.ts`), tarjeta de pregunta y bloque de preguntas de la lección (presentacionales) |
| `progress/` | Progreso por lección derivado de las tarjetas (`progress.ts`, puro) y `ProgressService` |
| `study-days/` | Racha y semana puras (`study-days.ts`), `StudyDaysService` y el puerto `StudyDaysRepository` con sus adaptadores |
| `project-status/` | `ProjectStatusService`: si los tests del proyecto de un módulo han pasado alguna vez. `ProjectFeedbackService`: qué cumple y qué falla el último push |
| `exercises/` | Objetivos marcados a mano (`ObjectivesService`), avance de cada ejercicio y el aviso de «fuera de la app» |
| `skills/` | Qué habilidades están demostradas (`skills.ts`, puro) y la salida elegida (`StudyPathService`) |
| `today/` | Qué toca hoy (`plan.ts`, puro), el ritmo elegido (`StudyPlanService`) y el recordatorio `.ics` (`reminder.ts`, puro) |
| `evidence/` | Entregas (`DeliveriesService`) y qué demuestra cada módulo (`evidence.ts`, puro) |
| `search/`, `stats/`, `report/` | Buscador, qué reforzar y aviso de errores |
| `portfolio/` | El borrador (`PortfolioService`), la página que se descarga (`portfolio-html.ts`, puro: escapa todo y no carga nada de fuera) y lo que se trae del README (`readme.ts`, puro) |
| `interview/` | El guion de la entrevista (`interview-prompt.ts`, puro) |
| `ask/` | El texto para la IA de cada persona |
| `account/` | De quién es el progreso que se ve (`ActiveAccount`) y cómo se une el guardado sin cuenta (`UnclaimedProgressService`) |
| `storage/` | Apertura de la base IndexedDB de cada cuenta y sus versiones |
| `review/` | Leitner puro (`leitner.ts`), `ReviewService` y el puerto `ReviewRepository` con sus adaptadores (IndexedDB y memoria) |
| `sync/` | Merge puro (`merge.ts`), `SyncService`, `AuthService` y el puerto `RemoteReviewStore` con su adaptador Supabase |
| `theme/` | Tema sistema, claro o noche, guardado por dispositivo y aplicado antes del primer pintado |
| `update/` | Aviso de versión nueva a partir de `SwUpdate` |

### Puertos y adaptadores

La lógica de negocio (Leitner, merge, corrección) son **funciones puras sin Angular**. La persistencia entra por puertos, que son clases abstractas y a la vez tokens de inyección:

- `ReviewRepository` → `IndexedDbReviewRepository` en el navegador, y `InMemoryReviewRepository` en los tests y en jsdom.
- `RemoteReviewStore` → `SupabaseReviewStore`.

Así se cambia el almacenamiento sin tocar la lógica, y los tests no dependen de IndexedDB ni de la red.

### Repaso espaciado

- 7 cajas que se repasan cada 1, 2, 4, 8, 16, 35 y 90 días. «Fácil» sube una caja, «Dudoso» la mantiene y «Fallado» vuelve a la caja 1.
- Solo la **primera** respuesta en una lección crea la tarjeta. Releer una lección no mueve nada.
- En el repaso, una respuesta autocorregida incorrecta solo se puede marcar como «Fallado».
- **Límite diario de 20 repasos.** Las tarjetas que no caben siguen pendientes, sin cambios, para los días siguientes; primero salen las de las cajas más bajas. «Repasar más» da otra tanda. La cuenta se guarda en `localStorage`, por cuenta y dispositivo, y no se sincroniza: un segundo dispositivo ofrece su propia tanda, pero sin repetir lo ya repasado.
- **Las cajas 6 y 7 viajan como caja 5.** La tabla de Supabase solo admite cajas de 1 a 5. Al leer, `review-card-row.ts` distingue la caja real por los días entre `updated_at` y `due`: 16, 35 o 90. No hace falta migrar la base compartida, y una versión antigua de la app en otro dispositivo no recibe cajas que no conoce.
- Las fechas son días de calendario locales (`"YYYY-MM-DD"`); la aritmética se hace en UTC para que el cambio de hora no afecte.

### Progreso por lección

- **No se guarda, se deriva.** Una lección está completada cuando todas sus preguntas tienen tarjeta de repaso, porque la primera respuesta en la lección es la que crea la tarjeta.
- El build añade `questionIds` a cada lección de `index.json`, así que el roadmap calcula el progreso sin cargar `questions.json`.
- La siguiente lección es la primera no completada, en el orden del roadmap y dentro de la salida elegida.
- No hay tabla ni sincronización nuevas: el progreso viaja con `review_cards`.

### Hoy y diagnóstico

- «Hoy» ordena repaso, proyecto listo y lecciones, y solo añade lo que cabe en los minutos elegidos. El repaso va primero porque caduca; el proyecto se propone con 30 minutos o más.
- **El tiempo gastado se estima** con las preguntas respondidas hoy (medio minuto por repaso; lectura más 3 minutos por lección). No hay cronómetro. El tiempo de proyecto no se ve, porque ocurre fuera de la app.
- En el diagnóstico, **solo un acierto completo crea tarjeta**. Si se falla una pregunta, se salta el resto de esa lección y queda pendiente. Así no hace falta guardar nada nuevo: la lección está completada por la misma regla de siempre.
- El recordatorio es un fichero de calendario y no una notificación push, que necesitaría un servidor.

### Días de estudio

- Un día cuenta como estudiado cuando respondes una pregunta, en una lección (aunque ya la hubieras respondido) o en el repaso. Abrir una lección no cuenta: no hay forma de saber si la leíste.
- Son un **conjunto de fechas que solo crece**. Para unir dos dispositivos basta con juntar ambos conjuntos: no hace falta `updated_at` y no hay conflictos posibles.
- La racha no se rompe hasta que acaba el día: si estudiaste ayer y hoy todavía no, sigue viva. La semana va de lunes a domingo.
- La primera vez, el servicio recupera días a partir del `updatedAt` de las tarjetas. Es una recuperación parcial, porque cada repaso pisa la fecha anterior.
- IndexedDB está en la **versión 2**. `onupgradeneeded` solo crea los almacenes que faltan, así que subir de versión no borra los datos. Un test abre una base v1 real y comprueba que las tarjetas siguen ahí.

### Módulo superado

- Un módulo está superado cuando los tests de su proyecto han pasado **alguna vez** en GitHub Actions, en cualquier rama. No depende de las lecciones, y un push posterior en rojo no lo quita.
- **Los proyectos viven en el repositorio de cada persona** (`tests.grader` en `module.json`). `LearnerRepoService` decide cuál: el que haya indicado o, si no, el de su cuenta de GitHub. Su workflow llama al de la rama `grader` de `helpdesk-ia-base`, que sustituye los tests por los originales. La app lo comprueba en `referenced_workflows` de la API de GitHub: un verde de otro workflow no cuenta. No impide copiar la solución de otra persona; es una ayuda para aprender, no un certificado.
- `module.json` declara el repositorio y el workflow. La app pregunta a la API pública de GitHub si ese workflow tiene ejecuciones correctas, sin token.
- Solo cuentan las ejecuciones de `push`: una de `pull_request` podría venir del fork de cualquiera.
- El límite anónimo es de 60 peticiones por hora e IP. Por eso «Superado» se guarda en `localStorage` y no se vuelve a consultar, y lo demás se consulta como mucho cada 10 minutos.
- Sin conexión, un módulo superado sigue superado y el resto muestra «No se pudo comprobar» en su página. Se reintenta al recuperar la conexión o al volver a la app. Ojo: sin red, el service worker de Angular responde un 504, no un error de red.
- No se sincroniza con Supabase: cada dispositivo puede preguntar a GitHub.

### Mapa de competencias

- Las habilidades, sus niveles y sus módulos **se leen en el build de la tabla de [SECTOR.md](SECTOR.md)** ([`compile-skills.ts`](../app/scripts/content/compile-skills.ts)). Así la revisión trimestral del sector actualiza también la app. El build falla si un módulo no existe o no aparece en la tabla.
- `track` en `roadmap.json` marca los módulos que solo son de una salida (`product` o `fde`). Los demás son de todos.
- Cuenta como prueba un proyecto superado o, si no tiene tests, una entrega: enlace público y todos los objetivos marcados. El mapa dice siempre cuál de las dos es. Una habilidad queda demostrada cuando la tienen todos sus módulos de la salida elegida.
- La salida elegida se guarda en `localStorage`, por cuenta y dispositivo.

### Entregas y reto a los 30 días

- `EvidenceService` junta las dos pruebas de un módulo y el estado de su reto. Lo usan el roadmap, la página del módulo, «Hoy» y el mapa.
- El reto se abre 30 días después de superar el módulo. El día sale de la ejecución correcta más antigua que devuelve GitHub, para que sea el mismo en todos los dispositivos, o de la entrega.
- Un reto cerrado con objetivos sin cumplir queda «por reforzar» y se propone otra vez a los 30 días.
- Proyecto, taller y reto comparten página (`features/project/`) y formato de guía. El progreso se guarda con la clave del módulo, con `<módulo>/taller` o con `<módulo>/reto`. Solo el proyecto decide «Superado»: así un taller añadido después no quita nada a quien ya lo tenía.
- Las entregas se guardan en `localStorage`, por cuenta, y van en la copia de seguridad.
- El botón «Preguntar a tu IA» solo copia texto: la app no llama a ninguna API.

### Buscar y reforzar

- El buscador recorre el texto en el navegador (`search.ts`, puro): con unos cientos de lecciones no hace falta un índice ni una librería. Ignora tildes y mayúsculas, y de las palabras largas solo compara el principio, para encontrar otras terminaciones.
- «Qué reforzar» solo muestra datos que llevan a una acción. Una tarjeta guarda su caja, no su historial, así que no hay gráficas de evolución.
- Las issues que se abren desde la app llevan el id del contenido y la página, nunca datos de quien estudia.

### Resultado del último push

- La guía de un ejercicio pregunta a la API pública de GitHub por la última ejecución **de la rama de trabajo** (`branch` en `module.json`). `main` no sirve: ahí el ejercicio siempre está sin resolver.
- El resultado de cada objetivo es el de su paso `Objetivo: <título>`. Los mensajes de los tests llegan como **anotaciones**, porque leer los logs exige un token.
- Son tres peticiones por resultado nuevo y una si no hay cambios. Al entrar se consulta como mucho cada 2 minutos; el botón pregunta siempre.
- La última respuesta se guarda en `localStorage` y se puede leer sin conexión.
- Si ningún objetivo llega a ejecutarse, lo más probable es que el código no compile, y la app lo dice así.
- Los objetivos que marca quien estudia se guardan en `localStorage`, separados por cuenta. No se sincronizan.

### Progreso por cuenta

- Cada cuenta tiene **su propia base IndexedDB**: `mi-academia:github:<id>`. La base original, `mi-academia`, guarda el progreso sin cuenta. Por eso, al publicar este cambio no hubo que migrar datos.
- La cuenta se identifica por el **id de GitHub**, no por el de Supabase. Supabase da un id nuevo a la misma persona en cada proyecto, así que cambiar de proyecto dejaría atrás el progreso local.
- **Cambiar de cuenta recarga la app.** Ningún servicio, escritura pendiente o sincronización en marcha de una cuenta llega a la siguiente.
- La cuenta activa se recuerda aparte de la sesión, en `localStorage`. Sin conexión, una sesión caducada no se puede renovar, y aun así tienes que ver tu progreso. Solo «Salir» la olvida.
- El progreso sin cuenta **se une solo si lo confirmas**. Primero se copia (gana la tarjeta más reciente) y al final se borra el original: si algo falla, no se pierde nada.
- Al salir, el progreso de la cuenta deja de verse, pero sigue en el dispositivo sin cifrar. Borrarlo es la tarea A4 del [plan](PLAN.md).

### Copia de seguridad y borrado

- La copia exportada es un JSON con versión: tarjetas, días, objetivos, repositorios y salida. Al recuperarla **se suma** a lo que haya con las mismas reglas que la sincronización. Un fichero con algo no válido se rechaza entero.
- Al borrar, primero se vacía la nube y después el dispositivo: si falla la nube, aquí no se ha perdido nada. Antes se para la sincronización, y al final la app se recarga, para que nada vuelva a subir.
- Sin política de borrado, RLS no da error: borra cero filas. Por eso se comprueba que no queda ninguna.
- **Límite conocido:** otro dispositivo con la misma cuenta conserva su copia y la vuelve a subir. La app lo avisa.

### Sincronización

- IndexedDB es la fuente de verdad offline; Supabase es la copia compartida.
- Cada cambio local lleva `updatedAt`. El merge es **por tarjeta y gana la versión más reciente**. Una tarjeta sin fecha (anterior a la sincronización) pierde siempre.
- Se sincroniza al entrar, 2 s después de cada cambio, al recuperar la conexión y al volver a la app. Solo hay una sincronización en marcha a la vez, más una en cola como máximo.
- Login con GitHub mediante **PKCE**: el token nunca aparece en la URL.
- `supabase-js` se carga de forma diferida (unos 49 KB comprimidos) y solo si hay configuración.
- La clave publicable va en el frontend; lo que protege los datos son las políticas **RLS** de [la migración](../supabase/migrations/20261030000000_review_cards.sql).

### PWA y offline

- `ngsw-config.json` precachea la app y **todo el contenido**: tras la primera visita, las lecciones se leen sin red.
- Al publicar, el service worker sirve primero la versión en caché y descarga la nueva; `UpdateService` muestra «Hay una versión nueva» con un botón para recargar.
- GitHub Pages no tiene fallback para SPA: el deploy copia `index.html` a `404.html` para que los enlaces directos funcionen.

## Diseño visual

Es un «papel técnico de ingeniero»:
- **Estructura:** fondo de rejilla, una hoja por página con marcas de esquina y esquinas rectas en todo.
- **Color:** un único acento naranja.
- **Tipografía, con un trabajo por familia** (alojadas en la app con `@fontsource-variable`):
  - Pixelify Sans: logo y títulos;
  - IBM Plex Sans: lectura;
  - JetBrains Mono: código y metadatos.

Los tokens y los estilos compartidos (`.sheet`, `.rows`, `.button`, `.prose`) están en [`styles.scss`](../app/src/styles.scss). El modo noche es un mixin con grises neutros, sin negro ni blanco puros.

Valores medidos en la auditoría de diseño:
- **Contraste:** todo el texto pasa 4.5:1 en los dos temas.
- **Foco:** el anillo usa `--accent-ink`, porque el naranja puro solo daba 2.6:1 sobre la hoja clara.
- **Longitud de línea:** unos 66 caracteres (`--measure: 31rem`, no en `ch`).
- **Áreas táctiles:** 44 px.

## Decisiones

| Decisión | Por qué | Alternativa descartada |
| --- | --- | --- |
| Contenido compilado en el build | Un error de formato rompe el build y no llega al móvil | Parsear Markdown en el navegador |
| Leitner de 7 cajas | Encaja con fácil, dudoso o fallado; es simple y fácil de razonar | SM-2 (más complejo para pocas preguntas) |
| Cajas 6 y 7 deducidas del intervalo al sincronizar | La sincronización no depende de una migración en una base compartida ni de que todos los dispositivos se actualicen a la vez | Ampliar a 7 el `check` de `review_cards.box` |
| Opciones barajadas al mostrar | El contenido tendía a poner la respuesta correcta en primer lugar | Confiar en el orden del JSON |
| Puertos para la persistencia | IndexedDB y Supabase cambian sin tocar la lógica, y los tests son rápidos | Llamar a IndexedDB desde los servicios |
| Progreso derivado de las tarjetas de repaso | Una sola fuente de verdad: sincroniza gratis y nunca contradice al repaso | Tabla `lesson_progress` con un botón «Marcar como terminada» |
| Días de estudio como conjunto que solo crece | La unión no tiene conflictos ni depende de los relojes | Deducirlos de `review_cards.updated_at`, que pierde días |
| «Superado» es definitivo y se guarda en el dispositivo | Gasta una sola petición, funciona sin conexión y no castiga experimentar después | Mostrar siempre el resultado del último push |
| Gana la última escritura, por tarjeta | Suficiente para una persona en pocos dispositivos | Marcas temporales del servidor o CRDT |
| Una base IndexedDB por cuenta | El aislamiento no depende de filtrar bien cada consulta, y la base existente no se toca | Añadir la cuenta a la clave de cada almacén, que obliga a migrar la única copia del progreso |
| PKCE en vez del flujo implícito | El token no queda en la URL ni en el historial | El valor por defecto de supabase-js |
| Fuentes alojadas en la app | Funcionan offline, sin CDN | Google Fonts |
| JUnit 6 en los proyectos Java | Es la versión actual y mantiene el mismo API que JUnit 5 | JUnit 5 (solo mantenimiento) |

## Tests

- **Extremo a extremo:** Playwright (`app/e2e/`) sobre el build de producción, con su service worker y bajo `/mi-academia/`. No sale a la red: GitHub y Supabase se simulan. Se ejecuta con `npm run build -- --base-href /mi-academia/` y `npm run e2e`.
- **Contenido:** `node:test` sobre el validador y el compilador, con ficheros temporales.
- **App:** Vitest con jsdom. Las páginas se prueban con `RouterTestingHarness` y `HttpTestingController`. Ojo: si `ContentService` deja una petición pendiente, `whenStable()` no resuelve, así que hay que responder también `index.json`.
- **Proyectos Java:** JUnit 6 + AssertJ; se entregan con los tests en rojo.
- **CI:** `deploy.yml` ejecuta `npm run test:all`. Los proyectos Java se corrigen en el repositorio de cada persona, con los workflows de la rama `grader` de `helpdesk-ia-base`.

## Entorno local: trampas conocidas

- **Node:** Angular 22 necesita Node ≥ 24.15. Con nvm-windows, instala la versión de `.nvmrc`.
- **Git Bash:** convierte `--base-href /mi-academia/` en una ruta de Windows. Usa `MSYS_NO_PATHCONV=1` si compilas a mano con base href.
- **Maven:** usa `JAVA_HOME`, no el `java` del `PATH`. Si `mvn -version` no dice Java 25, la compilación falla con `release version 25 not supported`.
- **Consola de Windows:** usa `Cp1252`. Para ver bien la salida de la CLI: `java -Dstdout.encoding=UTF-8 ...`.
- **Service worker:** está desactivado en `npm start`. Para probarlo, compila y sirve `dist/` bajo `/mi-academia/`.
- **Diagnóstico del service worker:** `<base>/ngsw/state` muestra versiones, clientes y la última comprobación.
