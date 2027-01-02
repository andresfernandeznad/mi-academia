# Escribir contenido

Todo el contenido vive en `content/` y se valida al compilar ([`validators.ts`](../app/scripts/content/validators.ts)). Si algo no cumple estas reglas, `npm start` y `npm run build` fallan y explican qué falta.

## Estructura

```text
content/
  roadmap.json                    Fases y módulos
  <id-del-módulo>/
    module.json                   Descripción y lista ordenada de lecciones
    lessons/NN-<id>.md            Lección
    questions/NN-<id>.json        Preguntas de esa lección
```

- Un módulo que aparece en `roadmap.json` sin carpeta se muestra como «Próximamente».
- `track` en un módulo de `roadmap.json` es opcional: `"product"` o `"fde"` si solo es de esa salida.
- Todo módulo tiene que aparecer en la tabla «Qué pide el sector y dónde se aprende» de [SECTOR.md](SECTOR.md): de ahí sale el mapa de competencias.
- El `id` de `module.json` tiene que coincidir con el nombre de la carpeta.
- `project`, `workshop` y `challenge` en `module.json` son opcionales: el ejercicio práctico del módulo, su taller y su reto. Están explicados en «Ejercicio práctico».
- `lessons` en `module.json` lista los nombres de fichero sin extensión, en orden: `"01-java-hoy"`.

## Lección

```markdown
---
id: java-hoy
title: "Java hoy: JDK, JShell y Maven"
minutes: 8
sources:
  - https://dev.java/learn/
---
## Por qué importa
## Idea central
## Error típico
## Fuentes
```

| Regla | Detalle |
| --- | --- |
| Nombre de fichero | `NN-<id>.md`, con el mismo `id` que en el frontmatter (kebab-case) |
| `minutes` | Entero entre 5 y 10 |
| `sources` | Entre 1 y 3 URLs `https`, oficiales y libres |
| Secciones | Las cuatro, con esos títulos exactos |

Criterios de redacción, del [diseño](DISENO.md):
- **Por qué importa:** 2 o 3 frases con un problema real de negocio, a ser posible de HelpDesk IA.
- **Idea central:** la explicación, con un fragmento de código corto o una tabla como máximo. Las guías para seguir en el ordenador pueden llevar los fragmentos que hagan falta, y marcan cada parte como «A mano, con la guía de la academia» o «A mano, con la documentación oficial».
- **Error típico:** cómo falla en la práctica, **incluido cómo lo suele fallar una IA**.
- **Fuentes:** las mismas URLs del frontmatter, con un texto descriptivo.
- **Tono:** español con «tú», frases cortas, sin relleno.

### Cuando la lección pide hacer algo fuera de la app

Añade `outside` al frontmatter. La app muestra un aviso antes de las preguntas:

```yaml
outside:
  open: "Una terminal en tu ordenador."          # qué abrir
  how: "Ejecuta «java -version»."                # cómo hacerlo
  learn: "A distinguir qué JDK ejecuta."         # qué se aprende
  project: true                                   # opcional: enlaza a la guía del ejercicio del módulo
```

Es obligatorio siempre que la lección mande abrir una terminal, un editor, una web o cualquier otra herramienta. Los tres textos van sin Markdown. Las fuentes no lo necesitan: la app ya avisa de que son opcionales y se abren fuera.

## Ejercicio práctico

**Regla para todos, presentes y futuros:** cada ejercicio parte de una idea de negocio o de una finalidad real, y termina en algo que se puede enseñar en un portfolio. Si la empresa o los datos son un supuesto, el enunciado lo dice y el portfolio también.

El README del ejercicio es la **única** copia de la guía: se lee en GitHub y en la app (`/m/<módulo>/proyecto`). Se declara en `module.json`:

```json
"project": {
  "brief": "proyectos/curso-0-tickets-cli/README.md",
  "time": "3–6 h",
  "tests": { "repo": "helpdesk-ia", "workflow": "curso-0.yml", "branch": "curso-0", "grader": "andresfernandeznad/helpdesk-ia-base" }
}
```

- `brief`: ruta del README **en este repositorio**, aunque el código esté en otro.
- `time`: duración estimada.
- `tests`: solo si hay corrección automática. `repo` tiene que ser público y `branch` es la rama en la que trabaja quien estudia. Cuando los tests pasan, la app marca el módulo como «Superado».
- `tests.grader`: para los proyectos que cada persona tiene en su propio repositorio, como HelpDesk IA. Es el `propietario/nombre` del repositorio con los tests originales, y entonces `repo` lleva solo el nombre (`"helpdesk-ia"`). La app busca ese nombre en la cuenta de quien estudia y solo cuenta las ejecuciones corregidas por un workflow de `grader`. El build no puede comparar los títulos de los objetivos con ese workflow: revísalos a mano.

El build exige un título `# …` en la primera línea, enlaces `https` (los relativos solo funcionan en GitHub) y estas secciones. Puede haber otras, con el formato, las reglas o los ejemplos:

| Sección | Qué cuenta |
| --- | --- |
| `## Para qué sirve` | Quién tiene el problema, qué le cuesta y qué cambia con la solución |
| `## Qué vas a aprender` | Lo que sabrás hacer al terminar |
| `## Qué necesitas` | Programas y cuentas, con enlaces y cómo comprobarlos |
| `## Cómo empezar` | Pasos y comandos desde cero |
| `## Objetivos` | La lista que se va completando |
| `## Para tu portfolio` | Cómo publicarlo y qué contar, incluido qué venía dado |

**Objetivos.** Van en una o dos listas, con estos títulos exactos. Cada objetivo tiene una línea y, debajo, cómo se hace:

```markdown
## Objetivos

### Los comprueban los tests

- [ ] **Leer prioridades y estados.** Qué hay que conseguir, qué tests lo comprueban y qué lecciones ayudan.
  - **A mano, con la guía de la academia:** la lección o la sección de la guía que hay que seguir.

### Los compruebas tú

- [ ] **Prueba con datos tuyos.** Qué hacer y cómo saber que está terminado.
  - **A mano, con la documentación oficial:** [la página concreta](https://dev.java/learn/).
  - **Con un agente:** qué se le encarga.
```

- Escribe resultados que se puedan comprobar, no tareas («el informe dice qué corregir», no «hacer el informe»), y nunca la solución.
- La app guarda los marcados por el título: si lo cambias, se desmarcan.

**Qué se hace a mano y con qué apoyo.** Cada objetivo lleva debajo al menos una línea con sangría de dos espacios y una de estas etiquetas exactas. El build lo exige:

| Etiqueta | Cuándo se usa | Qué lleva |
| --- | --- | --- |
| `**A mano, con la documentación oficial:**` | La documentación basta por sí sola y conviene aprender a leerla | El enlace a la página concreta, no a la portada. Obligatorio |
| `**A mano, con la guía de la academia:**` | Hace falta una explicación paso a paso, o la documentación está dispersa | La lección, con su enlace completo a la app, o la sección de la propia guía |
| `**Con un agente:**` | La persona ya domina la parte a mano | Qué se encarga y qué no puede tocar |

- «A mano» significa que la IA no escribe código. Puede aclarar un concepto.
- Si un objetivo mezcla las dos formas, lleva una línea por cada una, en el orden en que se hacen.
- La especificación, los tests y la revisión de lo que hace un agente van siempre a mano.
- Alterna los dos apoyos dentro de un ejercicio: si todo lleva guía, no se practica resolver algo solo con la documentación.
- «Cómo empezar» termina con el párrafo «Qué haces a mano», que explica las etiquetas. Cópialo de otro ejercicio.

**Sin corrección automática.** Si el proyecto no lleva `tests`, el módulo se cierra con una entrega: un enlace público y todos los objetivos marcados. Cuenta en el mapa como «Entregado, valorado por ti», así que los objetivos hacen de rúbrica: cada uno se tiene que poder contestar con sí o no.

**Taller.** Una segunda práctica sobre **código que ya existe**: entenderlo, encontrar fallos contados como los cuenta un usuario, cambiarlo y dejarlo mejor. Se declara como `workshop`, con los mismos campos que `project`, y la app lo enseña en `/m/<módulo>/taller`. Su guía es `proyectos/<nombre>/TALLER.md`, con las mismas secciones que cualquier ejercicio. No cuenta para «Superado», para no quitárselo a quien ya lo tenía cuando se añade a un módulo publicado.

- `after`, opcional en `project` y `workshop`, es la lección tras la que toca hacerlo (`"after": "12-tests"`). Sin él, va después de la última.
- Una lección manda al taller con `workshop: true` en su `outside`. Ninguna lección puede llamarse `taller`, `proyecto` ni `reto`: son páginas del módulo.
- Ni la guía ni las lecciones dicen la causa de un fallo puesto a propósito.

**Reto a los 30 días.** Cada módulo con proyecto lleva un reto corto, de 1 a 3 horas, en `proyectos/<nombre>/RETO.md`. Se declara junto a `project` y la app lo abre un mes después de superar el módulo, en `/m/<módulo>/reto`:

```json
"challenge": { "brief": "proyectos/curso-0-tickets-cli/RETO.md", "time": "1–2 h" }
```

- Mismo formato y mismas secciones que un ejercicio, sin `tests`: se valora quien lo hace.
- Otro problema, que mida lo mismo. No una ampliación del original.
- Sin lecciones, sin la solución anterior y sin IA. Solo la documentación enlazada. Si el módulo trata de agentes, el agente solo construye lo que ya está especificado.
- Si hace falta algo que no se enseñó, se da hecho en la guía.
- Un tiempo máximo y una sección «Qué no comprueba». Si contiene una respuesta, va dentro de `<details>`.
- La rama se llama `reto-<módulo>`, como `reto-1-1`: el `AGENTS.md` del repositorio de prácticas no ayuda en las que empiezan así.

**Corrección automática.** El workflow tiene un paso `Compile` y un paso `Objetivo: <título>` por cada objetivo con tests; el build comprueba que coinciden si el workflow está en este repositorio. Todos se ejecutan aunque falle uno anterior. `report-test-failures.py`, en la rama [`grader`](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader) de `helpdesk-ia-base`, publica cada test fallido como anotación, y la app la muestra junto a su objetivo. Usa `grade-curso-0.yml`, de esa misma rama, como plantilla.

**Tutor.** El `AGENTS.md` de `helpdesk-ia-base` hace que el agente de código de cada persona guíe en lo que va a mano sin dar la solución. Lee las etiquetas de la guía. Al añadir un ejercicio, agrega a su tabla la rama, la carpeta y la dirección de la guía.

Ninguna lección puede tener el id `proyecto`, `reto` o `diagnostico`: son direcciones de la app.

## Preguntas

Un array JSON con **al menos 3 preguntas**. Los `id` tienen que ser **únicos en todo el contenido**, porque son la clave del repaso: si cambias uno, se pierde el progreso de esa pregunta. Por convención: `<id-lección>-N`.

| Tipo | Campos | `answer` |
| --- | --- | --- |
| `quiz` | `options` (2 o más) | Índice de la opción correcta (desde 0) |
| `find-the-bug` | `code` (obligatorio) | Número de línea del fallo (desde 1) |
| `design-decision` | `options` (2 o más) | Índice de la opción recomendada; se autoevalúa |
| `open-answer` | `criteria` (de 2 a 5) | La respuesta modelo, en texto. Se escribe, se compara y se marca qué criterios cumple |
| `review-change` | `code` (un diff) e `issues` | No lleva. Los fallos van en `issues` |

Todos llevan `id`, `type`, `prompt` y `explanation`. `code` es opcional en `quiz` y `design-decision`.

**Respuesta abierta (`open-answer`).** Al menos una por lección nueva. Pregunta por un porqué o por qué harías en un caso, no por una definición. Cada criterio se contesta con sí o no («dice que el servidor puede haber guardado ya el aviso»), y `explanation` cuenta qué se suele olvidar.

```json
{ "id": "idempotency-key-4", "type": "open-answer", "prompt": "…", "answer": "…", "criteria": ["…", "…"], "explanation": "…" }
```

**Revisar un cambio (`review-change`).** Al menos una por módulo, dentro de las preguntas de una lección. `prompt` dice qué se encargó y qué tenía que cumplir. En `code`, cada línea empieza por `+`, `-` o un espacio; que sean cortas y entre 15 y 40. Las líneas de `issues` se cuentan desde 1 dentro de `code`, y marcar cualquiera de las de un fallo vale. Si el cambio está bien, `issues` es `[]`: hazlo a veces, o se aprende que siempre hay algo que marcar.

```json
{
  "id": "revisar-cambios-4", "type": "review-change", "prompt": "…", "code": "+…\n …\n-…",
  "issues": [{ "lines": [4, 5], "explanation": "qué falla y cómo se nota" }], "explanation": "…"
}
```

Las opciones se **barajan** al mostrarlas, así que da igual en qué posición pongas la correcta. Aun así, no escribas siempre la correcta primero: cualquiera que lea el JSON aprendería el patrón. Que tampoco se reconozca por ser la más corta o la más larga, ni porque las demás sean absurdas. Y que ninguna pregunta o lección resuelva lo que el ejercicio pide decidir.

## Simulacros y entrevistas

**Simulacro** `content/simulacros/<id>.json`: un caso de trabajo que se resuelve sin ayuda. Lleva `id` (igual que el fichero), `kind` (`incident`, `client` o `change`), `title`, `minutes`, `modules` (los que conviene tener antes), `situation`, `steps`, `debrief` y `lessons` (a dónde volver).

- Cada paso tiene una `question` con el mismo formato que las de las lecciones y, si hace falta, `intro` (qué ha pasado desde el paso anterior) y `evidence` (registros, tablas o notas, con `title` y `text`).
- Un paso no puede delatar la respuesta de otro: cada uno aparece al responder el anterior.
- Las pruebas tienen que cuadrar entre sí: horas, totales y porcentajes se recalculan antes de publicar.
- Si pide algo que todavía no se enseña, lo dice.
- Lo revisa una persona, además del subagente.

**Entrevistas** `content/entrevistas.json`: un guion por salida, con rondas. `ask` es lo que hace el asistente, y cada criterio se puede comprobar citando una frase y lleva al módulo donde se aprende. Tienen que servir para cualquier proyecto, también una CLI.

## Antes de dar una lección por buena

1. **Verifica cada afirmación técnica** contra la fuente oficial y, si se puede, **ejecútala**: el Curso 0 se comprobó con JDK 25.
2. Comprueba que las URLs responden: `curl -s -o /dev/null -w '%{http_code}' <url>`.
3. Usa versiones comprobadas en npm o en Maven Central (`maven-metadata.xml`), nunca supuestas.
4. Valida con `npm run content` (en `app/`) y revisa la lección en el móvil: las tablas y el código largo deben desplazarse dentro de su bloque, no la página entera.
5. Nada de cursos de pago ni de vídeos como fuente: solo documentación oficial, especificaciones y repos abiertos.

## Añadir un módulo

1. Crea `content/<id>/module.json` con el mismo `id` que tiene en `roadmap.json`.
2. Añade las lecciones y sus preguntas.
3. Comprueba que cubre sus tareas de trabajo (ver «Nivel profesional»).
4. Si tiene proyecto práctico, créalo en `proyectos/<id>-<nombre>/` con su guía (ver «Ejercicio práctico»), tests en rojo y una solución de referencia **fuera del repo** que demuestre que los tests se pueden cumplir. Antes de publicarlo:
   - resuélvelo solo con las lecciones y los enlaces de la guía, y anota cada concepto que hayas tenido que traer de fuera: es un hueco;
   - prueba varias soluciones equivocadas, sobre todo el «Error típico» de cada lección. Si alguna pasa, falta un test;
   - lo que el ejercicio no practica, lo dice su guía.
5. Pasa la validación de «Validación de lo que se añade al roadmap».

## Nivel profesional

Regla pedida por Andrés el 2 de enero de 2027, para todos los módulos, publicados y futuros: **la teoría y la práctica de un módulo bastan para ser productivo en un trabajo con ese tema.**

**Qué significa ser productivo.** Recibir una tarea normal de ese tema, en un proyecto que ya existe, y entregarla bien con la supervisión habitual de un equipo: entender el código de otros, hacer el cambio, probarlo, encontrar por qué falla y explicar la decisión. No significa tener años de experiencia, y ningún texto de la app lo promete.

**Cómo se aplica al escribir un módulo:**

1. Empieza por las **tareas de trabajo**, no por los temas: entre 8 y 15 cosas que alguien de ese puesto hace en sus primeros meses. Salen de ofertas, de la documentación oficial y de los fallos frecuentes. Van en [TAREAS.md](TAREAS.md).
2. Cada tarea se **enseña** en una lección y se **practica** en el ordenador: en la guía, en el proyecto o en el reto. Una pregunta en el móvil no cuenta como práctica.
3. Al menos una práctica parte de **código que ya existe** y otra consiste en **diagnosticar un fallo** con las herramientas del oficio: depurador, registros, traza de una excepción o plan de ejecución.
4. Se dice qué queda fuera y dónde se aprende. «Fuera» vale si lo cubre otro módulo o si no es habitual, no porque el módulo sea ya largo.

**La cantidad no tiene límite.** Se escriben las lecciones y las prácticas que hagan falta. Lo que sí se mantiene es el tamaño de cada lección, de 5 a 10 minutos: un tema grande son más lecciones, no lecciones más largas. Tampoco se rellena: cada lección tiene que servir a una tarea. Las horas del módulo se recalculan en `roadmap.json`, [DISENO.md](DISENO.md) y [PLAN.md](PLAN.md).

**Al ampliar un módulo publicado** no se pierde lo estudiado: no cambian los `id` de lecciones ni de preguntas, ni los títulos de los objetivos, y el proyecto ya empezado sigue valiendo. Lo nuevo va en lecciones y prácticas añadidas.

## Mantener el contenido al día

El día 1 de cada mes, [`check-content.yml`](../.github/workflows/check-content.yml) abre todos los enlaces y busca lecciones sin revisar en 180 días. Lo que encuentra va a una sola issue, «Contenido por revisar», que se actualiza o se cierra sola. A mano: `npm run check:content` en `app/`.

- **Enlace roto** (404, 410 o dominio que no existe): busca la página nueva en la misma fuente oficial. Los sitios que no dejan entrar a un script van aparte, como no comprobados.
- **Lección caducada:** vuelve a comprobarla contra sus fuentes y añade `reviewed: 2027-07-01` a su frontmatter, con la fecha del día. Sin ese campo cuenta el día en que se escribió. Corregir una errata no es revisarla.

## Validación de lo que se añade al roadmap

Cada vez que se añade algo al roadmap (un módulo, lecciones, un ejercicio o una entrada del plan), **un subagente que no lo ha escrito** hace una vuelta nueva de validación y verificación. Responde a una pregunta: **¿quien complete esto sabrá hacer lo que la plataforma promete?**

**Qué recibe:** lo añadido, lo que promete el módulo en [DISENO.md](DISENO.md) y [SECTOR.md](SECTOR.md), y el perfil de entrada de [PLAN.md](PLAN.md). No recibe las conclusiones de quien lo escribió.

**Qué comprueba:**

1. **Promesa.** Cada cosa que se promete aprender se explica en una lección, se pregunta y se practica en el ejercicio. Lista lo que falte en alguna de las tres.
2. **Lecciones.** Las afirmaciones técnicas coinciden con su fuente oficial, abierta de nuevo, y se entienden con el perfil de entrada, sin dar el backend por sabido.
3. **Preguntas.** La respuesta marcada es la correcta, las demás no lo son, y miden comprensión y no memoria.
4. **Ejercicio.** Se puede terminar con las lecciones y el apoyo que indica cada objetivo, y deja claro qué va a mano.
5. **Encaje.** No depende de algo que se enseña después ni repite otro módulo.
6. **Nivel profesional.** El subagente escribe su propia lista de tareas de trabajo del tema **antes** de leer la de [TAREAS.md](TAREAS.md) y las compara. Para cada una dice dónde se enseña, dónde se practica y si quien termina podría hacerla en un trabajo. Si falta una habitual, no se cumple, aunque el módulo ya sea largo.

**Qué entrega:** «Se cumple» o «No se cumple», con las pruebas de cada punto y los huecos con su fichero. Tiene que poder decir que no, y lo que no haya podido comprobar lo dice.

- Si no se cumple, se corrige y **se valida otra vez** hasta que se cumpla. Mientras tanto no está terminado.
- Una entrada del plan sin lecciones se valida con lo que hay: objetivos, encaje y huecos. La vuelta completa se hace al escribir el contenido.
- El veredicto y lo que se corrigió van en la descripción del PR.

Es una revisión del contenido, no una garantía: que alguien ha aprendido lo demuestran su proyecto y el reto a los 30 días.
