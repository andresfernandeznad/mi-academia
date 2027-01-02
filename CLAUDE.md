# Mi Academia — instrucciones para Claude Code

Plataforma personal de aprendizaje (PWA) para Andrés, desarrollador full stack Java + Angular (~7 años) que quiere ser un full stack del futuro con IA y poder pivotar a product engineer o a forward deployed engineer. También debe poder usarla por su cuenta otra persona con un perfil similar.

Antes de proponer cambios, lee:
- `docs/COMO-ESTUDIAR.md`: lo que lee quien estudia, también dentro de la app;
- `docs/DISENO.md`: el diseño aprobado y el temario;
- `docs/PLAN.md`: lo que falta para completar la app, en orden y con criterios de terminado;
- `docs/SECTOR.md`: qué pide el sector y en qué módulo se aprende;
- `docs/ROADMAP.md`: el estado y la deuda técnica;
- `docs/ARQUITECTURA.md`: cómo está construida la app y por qué.

## Reglas del proyecto

- **Coste 0 €.** Nada que requiera pagar: sin API de IA en tiempo de ejecución, alojamiento en GitHub Pages, base de datos en el plan gratuito de Supabase.
- **El contenido se genera en sesiones de Claude, no en la app.** La app solo lee ficheros estáticos de `content/`.
- **Idioma:** contenido y UI en español; código, nombres de variables y commits en inglés.
- **Simple antes que completo.** El MVP está terminado. Las nuevas features salen de `docs/PLAN.md`; no amplíes el alcance sin preguntar.
- **El temario no se limita al proyecto práctico.** Si un tema es interesante o indispensable de aprender, se añade al roadmap aunque HelpDesk IA no lo use.
- **Todo ejercicio práctico tiene una idea de negocio o una finalidad real** y termina en algo presentable en un portfolio. Sin excepciones, tampoco para los futuros. Lleva una guía con objetivos que se van completando.
- **Cada objetivo de un ejercicio dice qué se hace a mano y con qué apoyo:** solo la documentación oficial, con el enlace concreto, o una guía de la academia. También dice qué se hace con un agente. El formato está en `docs/CONTENIDO.md` y el build lo exige.
- **Todo lo que se añade al roadmap lo valida un subagente** antes de darlo por terminado. Dice si con esas lecciones, preguntas, ejercicio y fuentes se aprende lo que la app promete. Si concluye que no, se corrige y se valida otra vez. Cómo se hace: «Validación de lo que se añade al roadmap» en `docs/CONTENIDO.md`.
- **Cada módulo da nivel para trabajar.** Con su teoría y su práctica, quien lo completa resuelve las tareas habituales de ese tema en un trabajo: en código que ya existe, depurando lo que falla y revisando lo de otros. La cantidad de temario no tiene límite: si hace falta uno extenso, se escribe. Se tiene en cuenta al crear un módulo y al auditarlo: «Nivel profesional» en `docs/CONTENIDO.md`.
- **Si algo se hace fuera de la app, la app lo dice:** qué abrir, cómo hacerlo y qué se aprende con ello.
- **El backend no se da por sabido.** Las lecciones parten de los fundamentos y explican el porqué. En los proyectos, la parte a mano va siempre antes que la parte con agente.
- **Cada lección cita fuentes oficiales y libres** (documentación oficial, RFC, repos open source). Nunca copiar contenido de cursos de pago ni de vídeos.
- Antes de usar una versión concreta de una librería, compruébala con `npm view` o en Maven Central (`maven-metadata.xml` del repositorio, no el buscador); no la supongas.

## Stack

- **App:** Angular 22 (standalone, signals, sin Zone.js, `OnPush`), `@angular/pwa`, Vitest. Mobile first. Fuentes alojadas en la app con `@fontsource-variable`.
- **Contenido:** compilado en el build por `app/scripts/build-content.ts` (Node 24 con type stripping, `node:test`, `yaml`, `marked`).
- **Progreso:** IndexedDB local (fuente de verdad offline) + sincronización automática con Supabase (proyecto compartido con `studyplanner`; login con GitHub mediante PKCE, tabla `review_cards` con Row Level Security). La clave publicable de Supabase va en el frontend; la seguridad la dan las políticas RLS.
- **Despliegue:** GitHub Actions ejecuta los tests, compila con el `base-href` del repositorio y publica en GitHub Pages en cada push a `main`.
- **Keep-alive:** `keepalive.yml` consulta Supabase tres veces al día para que el plan gratuito no se pause (misma URL y clave publicable que la app, sin secretos).
- **Proyecto de práctica de la web (2.1):** Angular 22 y Playwright con axe, en `frontend/` de `helpdesk-ia-base`, contra una API de mentira en Node con las reglas de la de 1.5.
- **Proyecto de práctica de tests (2.2):** Spring Boot, Angular y Playwright en `compensations/` de `helpdesk-ia-base`, con tres fallos puestos a propósito. El corrector mete fallos uno a uno (`2-2/faults.json`, en `grader`).
- **Proyecto de práctica de operación (2.3):** dos programas en `oncall/` de `helpdesk-ia-base`, con cuatro averías puestas a propósito. El corrector (`2-3/check.py`, en `grader`) construye y arranca los contenedores de quien estudia; necesita Docker.
- **Proyecto de práctica de nube (2.4):** `storm/` de `helpdesk-ia-base`, con Kubernetes y OpenTofu heredados y rotos a propósito. El corrector (`2-4/check.py`, en `grader`) crea un clúster con kind y una nube de imitación con Moto.
- **Proyectos de práctica (Java):** Java 25, Maven, JUnit 6 (Jupiter, mismo API que JUnit 5) + AssertJ. Están aparte, también el del Curso 0: `helpdesk-ia-base` tiene la plantilla (`main`), con el tutor en `AGENTS.md`, y los tests originales (`grader`), y cada persona trabaja en su `helpdesk-ia`. Nunca subas la solución a `helpdesk-ia-base`.

## Estructura del repositorio

```
app/                      Angular PWA
  scripts/                Pipeline de contenido (validación + compilación a JSON)
  src/app/                content, features, quiz, review, sync, theme, update
content/                  roadmap.json y un directorio por módulo (module.json, lessons/, questions/)
proyectos/                Guías de los proyectos de práctica; su código y sus tests están en helpdesk-ia-base
supabase/migrations/      SQL de tablas y políticas RLS
.github/workflows/        deploy.yml, keepalive.yml
docs/                     DISENO, PLAN, SECTOR, TAREAS, ARQUITECTURA, CONTENIDO, ROADMAP, SUPABASE
```

## Formato del contenido

Las reglas completas están en `docs/CONTENIDO.md`, y el validador las aplica en el build. En resumen:

- **Lección** `lessons/NN-<id>.md`: frontmatter con `id`, `title`, `minutes` (5–10) y `sources` (1–3 URLs https), `outside` opcional (qué se hace fuera de la app), y las secciones `## Por qué importa`, `## Idea central`, `## Error típico` y `## Fuentes`.
- **Preguntas** `questions/NN-<id>.json`: 3 o más, cada una con `id` único en todo el contenido, `type` (`quiz` | `find-the-bug` | `design-decision` | `open-answer` | `review-change`), `prompt`, `code` (opcional, obligatorio en `find-the-bug`), `options`, `answer` y `explanation`.
  - En `quiz` y `design-decision`, `answer` es el índice de la opción.
  - En `find-the-bug`, `answer` es la línea del fallo, contando desde 1.
  - Las de `design-decision` son de autoevaluación.
  - En `open-answer`, `answer` es la respuesta modelo y `criteria`, lo que se comprueba. En `review-change` no hay `answer`: los fallos del diff van en `issues`.

- **Ejercicio práctico** `proyectos/<nombre>/README.md`: la única copia de la guía, que también se lee en la app. El validador exige `## Para qué sirve`, `## Qué vas a aprender`, `## Qué necesitas`, `## Cómo empezar`, `## Objetivos` y `## Para tu portfolio`.

## Estado

MVP completo y publicado en <https://andresfernandeznad.github.io/mi-academia/>.

Criterio de éxito cumplido: Andrés la usó al menos 5 días por semana durante 3 semanas (del 2 al 22 de noviembre de 2026). Publicados: 0.1, 0.2, 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3 y 2.4. El orden de lo que falta está en `docs/PLAN.md`.

## Comandos (en `app/`)

- `npm start`: servidor de desarrollo (compila el contenido antes).
- `npm run test:all`: tests del contenido y de la app.
- `npm run build`: build de producción.

## Entorno local

- **Node:** ≥ 24.15 (`.nvmrc`: 24.22.2). Con nvm-windows, si el Node del sistema es más antiguo, antepón `$NVM_HOME/v24.22.2` al `PATH` en cada comando.
- **Maven:** usa `JAVA_HOME`; para los proyectos Java tiene que apuntar al JDK 25.
- **Git Bash:** convierte rutas como `/mi-academia/`; usa `MSYS_NO_PATHCONV=1` al compilar a mano con `--base-href`.

## Forma de trabajar

- Planifica antes de programar y enseña el plan; trabaja en pasos pequeños con commits frecuentes.
- TDD estricto: el test primero, verlo fallar y después la implementación.
- Explica brevemente las decisiones técnicas no obvias: Andrés también aprende del propio proyecto.
- Ejecuta build y tests antes de dar algo por terminado, y revisa los cambios visuales en el móvil, en claro y en noche.
- Al terminar una feature, actualiza `docs/ROADMAP.md` (y `docs/ARQUITECTURA.md` si cambia una decisión).
