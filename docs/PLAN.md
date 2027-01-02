# Plan para completar Mi Academia

Todo lo que falta para que Andrés, u otra persona con un perfil parecido, pueda prepararse por su cuenta usando esta app. El objetivo es ser un **desarrollador full stack del futuro, con IA**, que además pueda pivotar a **product engineer** o a **forward deployed engineer** (FDE).

Versión del 2 de enero de 2027. Este documento dice **qué falta y en qué orden**. Lo ya hecho y la deuda técnica están en [ROADMAP.md](ROADMAP.md), el temario, en [DISENO.md](DISENO.md), y los datos del sector que lo justifican, en [SECTOR.md](SECTOR.md).

## Para quién y qué significa «terminado»

**Perfil de entrada:** desarrollador con experiencia (unos 3 años o más) en Java, Angular o un stack parecido, que lee español, tiene cuenta de GitHub y un ordenador donde programar. No es un curso para empezar a programar desde cero.

**El backend no se da por sabido.** Es habitual llevar años en proyectos full stack y haber tocado el servidor solo para mantener o ampliar lo que ya existía, a menudo guiado por una IA. Por eso, en Java, la fase 1, los tests y la arquitectura:
- las lecciones parten de los fundamentos y explican el porqué, no solo la receta;
- la parte a mano va siempre antes que la parte con agente, y no se delega hasta tenerla en verde;
- el diagnóstico permite saltarse lecciones, pero no la parte a mano del proyecto.

**La app está completa cuando** una persona con ese perfil, sin ayuda de Andrés:

1. entra, entiende el método y sabe qué hacer ese día;
2. se salta lo que ya demuestra saber;
3. estudia, repasa y practica en **su propio** repositorio, con sus proyectos corregidos por tests;
4. conserva su progreso, puede llevárselo y puede borrarlo;
5. elige salida (full stack, product engineer o FDE) y ve qué le falta para ella;
6. termina con HelpDesk IA publicado, usado por personas reales y explicado por ella.

**Cómo se comprueba:** alguien que no sea Andrés completa un módulo entero, con su proyecto, sin preguntarle nada. Cada duda que tenga es una tarea pendiente.

## Qué falla hoy

Comprobado en el código el 30 de diciembre de 2026 y actualizado el 2 de enero de 2027.

| Qué pasa | A quién afecta | Se arregla en |
| --- | --- | --- |
| La sincronización se ha movido al proyecto de Supabase de `studyplanner`; falta confirmarla con un segundo dispositivo | A todos | A1 |
| ~~El progreso del navegador no está separado por cuenta. Si entra otra persona en el mismo dispositivo, se sube a su cuenta el progreso de la anterior~~ | A quien comparta dispositivo | A2, hecho |
| ~~«Superado» del Curso 0 consulta siempre el repositorio de Andrés~~ | A cualquier otra persona | A3, hecho |
| No hay bienvenida, ni explicación del método, ni prueba de nivel | A quien llega nuevo | B1, B2, B7 |
| Solo hay contenido y ejercicio para 5 de los 25 módulos; el de 0.2 no tiene corrección automática | A todos | C3, D |

## El método que la app tiene que apoyar

En cada módulo se sigue el mismo ciclo:

1. **Diagnóstico.** Respondes sin leer. Te saltas las lecciones que ya dominas, no el proyecto.
2. **Entender.** Lecciones cortas en el móvil, respondiendo con tus palabras antes de ver opciones.
3. **Construir a mano.** El núcleo del proyecto lo escribes tú. La IA solo resuelve dudas de concepto.
4. **Construir con un agente.** Escribes la especificación y los tests, delegas la ampliación, revisas el cambio completo y explicas por qué lo aceptas.
5. **Repasar.** Repaso espaciado, con un límite diario.
6. **Demostrar.** Un mes después, un reto corto del módulo sin ayuda.

**En qué se apoya:**
- Practicar recordando y espaciar el repaso están entre las técnicas con mejor resultado en un [metaanálisis de 242 estudios](https://www.frontiersin.org/articles/10.3389/feduc.2021.581216/full). La mayoría midió conocimientos de superficie y a corto plazo, así que no sustituyen al proyecto.
- Recordar una respuesta [ayuda más que reconocerla](https://pubmed.ncbi.nlm.nih.gov/25150680/).
- En un [ensayo con 52 programadores](https://www.anthropic.com/research/AI-assistance-coding-skills), quienes aprendieron una librería con IA sacaron un 50 % en el examen posterior, frente al 67 % del resto. Quienes la usaron para entender conservaron mejor lo aprendido. La muestra es pequeña, no usó agentes y es de Anthropic, que vende estas herramientas.
- Los desarrolladores con experiencia observados en [otro estudio](https://arxiv.org/html/2512.14012v2) planifican, dividen el trabajo y revisan lo que hace el agente. Es una muestra de 13 observados y 99 encuestados.

El ciclo completo es una decisión de diseño razonada, no un método demostrado. Por eso el paso 6 mide si funciona.

## Hitos

Los hitos A a E van en orden de prioridad. El F son funciones de la plataforma y empieza cuando estén `helpdesk-ia` (C3) y el repaso nuevo (B4). El tamaño es relativo: **S** (un cambio acotado), **M** (varias piezas) y **L** (conviene dividirlo).

### Hito A. Base fiable

Sin esto no se debe invitar a nadie más.

| Id | Qué | Tamaño | Hecho cuando |
| --- | --- | --- | --- |
| A1 | **Recuperar la sincronización** (PR 1 y su configuración manual) | S | El progreso aparece en un segundo dispositivo |
| A2 | **Hecho.** **Separar el progreso por cuenta** en el dispositivo. El progreso anónimo se une a la primera cuenta que entra, previa confirmación | M | Con dos cuentas en un navegador, ninguna ve ni sube datos de la otra, y nadie pierde progreso al actualizar |
| A3 | **Hecho.** **«Superado» por persona:** consultar el repositorio de prácticas de quien estudia, no uno fijo | M | Dos personas con resultados distintos ven cada una el suyo |
| A4 | **Hecho.** **Exportar, importar y borrar** el progreso desde «Cuenta» | M | Se recupera todo en un navegador limpio desde el fichero; al borrar, desaparecen las filas de Supabase y los datos locales |
| A5 | **Hecho.** **Licencia y aviso de privacidad:** qué se guarda, dónde y cómo borrarlo | S | Hay `LICENSE` y una página enlazada desde «Cuenta» |
| A6 | **Hecho.** **Tests de extremo a extremo** de lección, repaso, sin conexión y cambio de cuenta | M | Se ejecutan antes de publicar y un fallo lo impide |

### Hito B. Saber qué estudiar cada día

| Id | Qué | Tamaño | Hecho cuando |
| --- | --- | --- | --- |
| B1 | **Hecho.** **Bienvenida y «Cómo estudiar»:** objetivo, ciclo, ritmo y preparación del ordenador (JDK, Node, Docker, Git, agente de código) | S | Una persona nueva llega a su primera lección y tiene el entorno listo solo con la guía |
| B2 | **Hecho.** **Diagnóstico por módulo** con las preguntas de sus lecciones. Solo los aciertos crean tarjeta, así que las lecciones ya sabidas quedan completadas y el resto sigue pendiente | M | Acertar todas las preguntas de una lección la completa; fallar una la deja pendiente |
| B3 | **Hecho.** **Pantalla «Hoy»:** repaso pendiente, siguiente lección y paso del proyecto, según el tiempo disponible | M | Al abrir la app hay una sola acción principal y el plan cabe en los minutos elegidos |
| B4 | **Hecho.** **Repaso sostenible:** intervalos más largos y límite diario | M | Ver «Carga de repaso» |
| B5 | **Hecho, sin sincronizar:** se guarda en cada dispositivo y va en la exportación. **Objetivo semanal ajustable** (hoy son 5 días fijos) | S | La racha y la semana usan el objetivo elegido y se sincroniza |
| B6 | **Hecho;** falta importarlo en un móvil real. **Recordatorio por calendario:** descargar un `.ics` recurrente, sin servidor ni coste | S | El evento se importa en el calendario del móvil y enlaza al repaso |
| B7 | **Hecho.** **Documentación dentro de la app:** objetivo, salidas, método, temario con lo que se aprende en cada módulo y situación del sector, generada desde estos mismos documentos | M | Se entiende todo sin abrir GitHub, funciona sin conexión y no hay texto duplicado que mantener |
| B8 | **Hecho.** **Elegir salida:** tronco común más product engineer, FDE o ambas. Se puede cambiar sin perder progreso | M | El roadmap y «Hoy» muestran solo lo que toca, y las horas totales se ajustan |

**Carga de repaso (B4).** El intervalo máximo era de 16 días. Con 25 módulos de unas 13 lecciones y 3 preguntas serían unas 975 tarjetas y, con todas en la última caja, unas 61 preguntas al día. Añadir cajas de 35 y 90 días lo baja a unas 11, más las que se fallen. El límite es de 20 repasos al día, con opción de seguir. La base de datos solo admite cajas de 1 a 5, pero no ha hecho falta migrarla: las dos nuevas se deducen del intervalo (ver [ARQUITECTURA.md](ARQUITECTURA.md)). Se empieza ampliando Leitner; FSRS queda para cuando haya historial con el que ajustar algo.

### Hito C. Practicar como se trabaja hoy

| Id | Qué | Tamaño | Hecho cuando |
| --- | --- | --- | --- |
| C1 | **Hecho,** en todas las lecciones publicadas. **Respuesta abierta:** escribes, ves la respuesta modelo con sus criterios y te autoevalúas | M | El validador admite el tipo y cada lección nueva incluye al menos una |
| C2 | **Hecho,** con una por módulo publicado. **Revisar un cambio completo:** un diff con varios fallos o ninguno, y marcas dónde está cada uno | L | Distingue fallos encontrados, omitidos y falsas alarmas, y es usable a 390 px |
| C3 | **Empezado: módulo 1.1.** **Repositorio `helpdesk-ia`** (Spring Boot + Angular) con el proyecto de cada módulo, sus tests y su workflow | L | Otra persona lo copia, resuelve un módulo y la app se lo marca como superado |
| C4 | **Guía de ejercicio en dos partes:** a mano y con un agente. **Hecho:** la guía con finalidad, objetivos, resultado del último push y portfolio, en todos los módulos con ejercicio. Las dos partes, en 1.1. **Falta:** comprobar que otra persona las sigue | M | El módulo 1.1 tiene sus dos partes y se siguen sin leer el repositorio entero |
| C5 | **Hecho.** **Preguntar a tu propia IA:** botón que copia un prompt con la lección y la orden de guiar sin dar la solución | S | Funciona con cualquier asistente y la app no llama a ninguna API |
| C6 | **Hecho en la app,** con los retos de 0.1, 0.2, 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2 y 2.3; cada módulo nuevo trae el suyo. **Reto a los 30 días:** ejercicio corto sin ayuda, distinto del original, que propone la pantalla «Hoy» | M | La página del módulo muestra si está superado, demostrado o por reforzar |

**Regla de todos los ejercicios, también los de los retos (C6):** parten de una idea de negocio o de una finalidad real, tienen una guía con objetivos y terminan en algo presentable en un portfolio. Cuando hay que salir de la app, se dice qué abrir, cómo hacerlo y qué se aprende. Cada objetivo indica si va a mano, con la documentación oficial o con una guía de la academia, o con un agente. El formato está en [CONTENIDO.md](CONTENIDO.md) y el build lo exige.

**Cómo se copia `helpdesk-ia` (A3 y C3).** Decidido el 30 de diciembre de 2026: cada persona, también Andrés, crea su `helpdesk-ia` desde la plantilla [`helpdesk-ia-base`](https://github.com/andresfernandeznad/helpdesk-ia-base). Se descartó el fork porque sus commits no cuentan en el perfil de GitHub y porque la solución de Andrés quedaría junto a los enunciados. La rama `grader` de la base guarda los tests originales y el workflow que corrige cada copia. Los módulos nuevos se traen con `git fetch` de la base y `git checkout base/main -- <carpetas del módulo>`: cada módulo va en ficheros propios, así que no toca lo que ya está escrito. Falta probar la corrección con una copia resuelta.

### Hito D. Contenido completo

El temario pasa a **25 módulos y unas 543 horas**, repartidas en un tronco común y dos salidas. El detalle está en [DISENO.md](DISENO.md). Las horas son estimaciones y bajan con lo que se salte en el diagnóstico.

| Camino | Módulos | Horas | A 6–8 h por semana |
| --- | --- | --- | --- |
| Tronco común: full stack con IA | Fases 0 a 4 y 5.1 | 463 | 13–18 meses |
| Tronco + product engineer | + 5.2, 5.3 y 5.4 | 498 | 14–19 meses |
| Tronco + FDE | + 6.1, 6.2 y 6.3 | 508 | 15–20 meses |
| Todo | Los 25 | 543 | 16–21 meses |

| Orden | Módulos | Estado |
| --- | --- | --- |
| 1 | 0.1 Java esencial | 29 lecciones, proyecto, taller sobre código heredado y reto publicados. Su parte con agente es el ejercicio de 0.2 |
| 2 | 1.1 HTTP y APIs | 31 lecciones, guía de Spring Boot, proyecto, taller sobre una API heredada y reto publicados |
| 3 | **0.2 Desarrollar con agentes** (nuevo) | 27 lecciones, proyecto sobre la CLI del Curso 0, taller sobre un programa heredado y reto publicados. Caduca antes que el resto: revisarlo en marzo de 2027 |
| 4 | 1.2 Bases de datos, **1.3 Spring Boot y persistencia** (nuevo), 1.4 Concurrencia, 1.5 Seguridad web | 1.2: 25 lecciones, proyecto, taller sobre una base heredada y reto. 1.3: 27 lecciones, proyecto, taller sobre una aplicación heredada y reto. Los demás: 15 lecciones, proyecto y reto cada uno |
| 5 | 2.1 Angular, 2.2 Tests, 2.3 Observabilidad y despliegue, **2.4 Nube e infraestructura** (nuevo) | 2.1, 2.2 y 2.3 publicados, con proyecto y reto. El siguiente es 2.4 |
| 6 | **5.1 Descubrir qué construir** (nuevo) | Pendiente; se adelanta para decidir con usuarios qué hace la IA de la fase 4 |
| 7 | 3.1 Arquitectura, 3.2 Mensajería, 3.3 Más allá de REST | Pendiente |
| 8 | 4.1 LLMs, 4.2 RAG, 4.3 Evaluación, **4.4 Agentes y seguridad de LLM** (nuevo) | Pendiente |
| Salida product engineer | **5.2 UX y accesibilidad, 5.3 Métricas y experimentos, 5.4 React para quien viene de Angular** (nuevos) | Pendiente |
| Salida FDE | **6.1 Python para IA y datos, 6.2 Integrar sistemas de un cliente, 6.3 Llevar un despliegue con un cliente** (nuevos) | Pendiente |

Es el orden en que se escribe. Se estudia en el orden de los módulos en la app, salvo 5.1, que va antes de la fase 3. Antes de publicar 5.1, «Hoy» tiene que respetar ese orden; entonces se quita el aviso de [COMO-ESTUDIAR.md](COMO-ESTUDIAR.md).

**Por qué 1.3 va después de Bases de datos.** JPA genera SQL por ti: para saber si lo hace bien hay que entender antes tablas, índices y transacciones. Además, el proyecto de HTTP guarda los avisos en memoria a propósito. En 1.2 se diseña el esquema y en 1.3 la aplicación empieza a usarlo.

**Un módulo está terminado cuando** tiene:
- lecciones y preguntas verificadas contra sus fuentes, con al menos una respuesta abierta por lección y una revisión de cambios por módulo;
- proyecto en dos partes, con finalidad real, objetivos y salida al portfolio, y una solución de referencia probada fuera del repositorio;
- un criterio de superación: tests o, si no se puede corregir con tests, una entrega pública valorada con sus objetivos;
- reto a los 30 días;
- sus tareas de trabajo enseñadas y practicadas, sin límite de extensión ([nivel profesional](CONTENIDO.md#nivel-profesional));
- validación de un subagente con veredicto «Se cumple» ([cómo se hace](CONTENIDO.md#validación-de-lo-que-se-añade-al-roadmap));
- revisión de una persona, no solo de la IA que lo escribió.

**Ritmo:** se escriben todos los módulos seguidos, en este orden, y cada uno se publica cuando está terminado y validado (pedido por Andrés el 2 de enero de 2027; antes se preparaba solo uno por delante). El riesgo es que los últimos envejezcan antes de estudiarse: por eso cada uno se revisa contra sus fuentes antes de empezarlo (E2 y E6).

### Hito E. Mantenerlo vivo

| Id | Qué | Tamaño | Hecho cuando |
| --- | --- | --- | --- |
| E1 | **Hecho.** **Avisar de un error** desde la lección o la pregunta, con una issue ya rellenada | S | La issue incluye el id del contenido |
| E2 | **Hecho.** **Caducidad del contenido:** fecha de revisión por lección y comprobación mensual de enlaces | M | Un enlace roto o una lección sin revisar en 6 meses aparece en una lista |
| E3 | **Hecho.** **Estadísticas para decidir:** qué fallas más y qué módulo reforzar | M | Cada dato lleva a una acción |
| E4 | **Hecho.** **Búsqueda** en las lecciones, también sin conexión | M | Encuentra por título y contenido |
| E5 | **Hecho** en lecciones y guías; el código de las preguntas sigue sin color. **Resaltado de sintaxis** en el build | S | No añade JavaScript a la app |
| E6 | **Revisión trimestral del temario** con ofertas y fuentes actuales | S | [SECTOR.md](SECTOR.md) tiene fecha nueva y queda anotado qué se añade, qué se quita y por qué |

### Hito F. Demostrar lo que sabes hacer

Son **funciones de la plataforma, no temario**: no añaden módulos ni horas de estudio. Van en este orden, después de C3 y B4, porque sin proyectos ni repaso no habría nada que demostrar.

| Id | Qué | Se apoya en | Tamaño | Hecho cuando |
| --- | --- | --- | --- | --- |
| F1 | **Hecho** con proyectos superados, entregas valoradas por quien estudia (módulos sin tests) y retos demostrados. Las revisiones (C2) no cuentan como prueba: son preguntas de una lección. **Mapa de competencias con pruebas:** cada habilidad de la tabla de [SECTOR.md](SECTOR.md), enlazada a lo que la demuestra, y lo que falta para full stack, product engineer o FDE | A3, B8, C2, C3, C6 | L | Cada habilidad demostrada enlaza a un proyecto superado, un reto sin ayuda o una revisión acertada. Leer lecciones no cuenta como prueba, y lo que no la tiene aparece como pendiente |
| F2 | **Hecho; falta probarlo con un segundo agente.** Está en el `AGENTS.md` de `helpdesk-ia-base` y se probó con un agente de Claude. **Tutor en tu propio asistente:** instrucciones para tu agente de código, incluidas en el repositorio de prácticas, que conocen el ejercicio, hacen preguntas y revisan sin dar la solución. Amplía C5, que solo copia un prompt de la lección | C3, C5 | M | Probado en el módulo 1.1 con dos agentes distintos: ante «dame la solución», ambos responden con preguntas o pistas. La app no llama a ninguna API |
| F3 | **Hecho; falta que los revise una persona.** Están en `/practica`, uno de cada tipo, y los ha validado un subagente. No cuentan como prueba en el mapa. **Simulacros de trabajo real:** una caída con sus logs, un cliente que pide algo ambiguo o un cambio de un agente con fallos escondidos. Decides y comparas con una decisión razonada. El tercer tipo reutiliza C2 | C1, C2 | L | Hay un simulacro de cada tipo, se hacen sin ayuda y la comparación usa criterios visibles, revisados por una persona |
| F4 | **Hecho; falta publicar uno de verdad.** `/portfolio` genera un `index.html` con los proyectos superados o entregados que elijas, y lo subes tú a GitHub Pages. **Portfolio generado:** página pública con tus proyectos, el problema que resuelven y las decisiones que tomaste | C3, F1 | M | Se genera con lo que ya hay en la app y en tu repositorio, se publica en tu GitHub a 0 € y solo incluye lo que eliges, tras verlo antes |
| F5 | **Hecho; falta probar el guion con un asistente.** Está en `/entrevistas`. **Entrevistas de práctica:** defender tu proyecto y tu diseño ante las preguntas de tu asistente | F2, F4 | M | Hay un guion con criterios para cada salida, las preguntas se basan en tu proyecto y terminas con una lista de puntos débiles enlazados a su módulo |

**Límite de F2 y F5.** La app no puede comprobar lo que pasa en tu asistente. Por eso el tutor y las entrevistas sirven para practicar, pero no cuentan como prueba en el mapa (F1).

## Cuándo se puede usar

| Momento | Qué hace falta |
| --- | --- |
| **Andrés sigue estudiando** | Ya: Curso 0, «Desarrollar con agentes» y HTTP |
| **Andrés estudia con el método nuevo** | A1, B4, C1, C3, C4 y el módulo 0.2 |
| **Invitar a otra persona** | Hitos A y B, C3, C4 y las fases 0 y 1 con contenido |
| **Completa** | Hitos A a D y F, y la comprobación con otra persona. El hito E no termina: es mantenimiento |

**Siguientes pasos, en orden:** confirmar la sincronización (A1), probar el proyecto de HTTP con una copia resuelta (C3), escribir 2.4 y los módulos siguientes con sus proyectos, y probar F2 con un segundo agente. El resto sigue el orden de los hitos, con F3 a F5 a continuación de las tareas en las que se apoyan.

## Decisiones pendientes

| Decisión | Propuesta | Hace falta antes de |
| --- | --- | --- |
| Licencia | MIT para el código y CC BY 4.0 para el contenido | A5 |
| Base de datos compartida con `studyplanner` | Aceptable solo para Andrés. Antes de invitar a alguien, un proyecto propio: hoy las cuentas de las dos apps son las mismas | Invitar a otra persona |
| Dónde publicar HelpDesk IA a 0 € | Propuesta en la guía de 2.3, comprobada en sus páginas en enero de 2027: Render para el programa y Neon para PostgreSQL, sin tarjeta. Crear las cuentas es de cada persona, y se puede cambiar. Con un modelo local, la parte de IA solo funciona en el ordenador | 2.3 y 5.1 |
| Quién prueba HelpDesk IA | Entre 3 y 5 personas que atiendan peticiones en su trabajo | 5.1 |
| Cliente real para la salida FDE | Un negocio pequeño, una asociación o un conocido con un problema y datos propios, sin coste y con alcance cerrado. Si no aparece ninguno, otra persona hace de cliente con un guion de la academia, y el portfolio lo dice | 6.3 |

## Lo que no entra

- **Corrección con IA dentro de la app:** requiere pagar una API. Se usa el asistente de cada uno (C5, F2 y F5).
- **Foros, clasificaciones o pagos:** no ayudan al objetivo.
- **Más salidas** (ciencia de datos, móvil, DevOps): primero hay que demostrar que estas dos funcionan.
- **Certificados:** la prueba es el proyecto publicado y saber defenderlo.
- **Garantía de empleo o de estar «preparado para todo»:** el temario cubre una base amplia y se revisa cada trimestre.
