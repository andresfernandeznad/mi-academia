# Plataforma de aprendizaje personal — Diseño del primer roadmap

Versión del 30 de octubre de 2026. Documento original: https://claude.ai/artifact/DtpzLxscy2LRTSA3TAdpog

> **Estado (2/1/2027):** el MVP está construido y hay tres módulos publicados: 0.1, 0.2 y 1.1. El estado de la app y las siguientes features están en [ROADMAP.md](ROADMAP.md), y cómo está construida en [ARQUITECTURA.md](ARQUITECTURA.md). Desviación respecto a este documento: los proyectos Java usan JUnit 6, que es el sucesor de JUnit 5 con el mismo API.

## Objetivo y perfil destino

El roadmap 1 te lleva de full stack Java + Angular a **full stack del futuro con IA**: criterio de arquitecto, IA integrada en productos de negocio y dominio de los agentes de código. Encima de esa base hay dos salidas: **product engineer** y **forward deployed engineer** (FDE). Los datos del sector que lo justifican están en [SECTOR.md](SECTOR.md). No se trata de cambiar de stack, sino de añadir encima tres capas que la IA no sustituye con facilidad.

| Capa | Qué significa en la práctica | Por qué es difícil de reemplazar |
| --- | --- | --- |
| Fundamentos | HTTP, bases de datos, concurrencia, seguridad, patrones | Sin ellos no puedes juzgar si el código generado por una IA es correcto |
| Diseño de sistemas | Elegir arquitectura, modelar el dominio, gestionar compromisos | Es criterio y contexto de negocio, no generación de código |
| Ingeniería de producto con IA | LLMs dentro del backend: salida estructurada, RAG, herramientas, evaluación | Es la competencia que más crece y la menos cubierta por perfiles clásicos |
| Full stack actual | Angular moderno + Java moderno + calidad (tests, observabilidad) | Tu experiencia es la ventaja, pero el backend no se da por sabido: se trabaja desde los fundamentos |

La decisión clave es **quedarte en Java para la parte de IA** en lugar de cambiar a Python. Spring AI y LangChain4j ya cubren salida estructurada, RAG, tool calling y MCP. HelpDesk IA usará Spring Boot, así que Spring AI será el framework principal de la fase 4 y LangChain4j queda como comparación.

## Principios

1. **Toda lección cita su fuente oficial.** Documentación, especificaciones o repos abiertos. Si una afirmación no tiene fuente, no entra.
2. **Solo fuentes libres.** Documentación oficial, artículos abiertos y repos open source. Los cursos de pago y vídeos sirven solo para decidir qué temas importan, nunca como contenido.
3. **Móvil para entender y repasar, ordenador para construir.** Cada módulo tiene ambas partes; ninguno se da por superado solo con la del móvil.
4. **Un proyecto vivo atraviesa todo el roadmap.** Cada módulo añade algo a la misma aplicación de negocio, en lugar de ejercicios sueltos. Todo ejercicio tiene una finalidad real y acaba en algo presentable en un portfolio.
5. **Un solo roadmap hasta que se demuestre útil.** Criterio de éxito: estudiar al menos 5 días por semana durante 3 semanas seguidas.
6. **El contenido es código.** Se escribe en ficheros versionados en Git; corregir un error es un commit, no una base de datos.
7. **Lo que merece la pena aprender entra en el temario.** Si un tema es interesante o indispensable para el perfil destino, se añade al roadmap aunque HelpDesk IA no lo use.
8. **Cada módulo da nivel para trabajar.** Su teoría y su práctica bastan para resolver las tareas habituales de ese tema en un empleo. La extensión se ajusta a eso, no al revés. Cómo se comprueba: «Nivel profesional» en [CONTENIDO.md](CONTENIDO.md).

## Temario del roadmap 1

Son 7 fases (de la 0 a la 6), con 25 módulos y unas 599 horas estimadas. El **tronco común** son las fases 0 a 4 y el módulo 5.1: unas 519 horas, entre 15 y 20 meses a 6–8 horas por semana. El resto de la fase 5 es la salida a product engineer (35 horas) y la fase 6, la salida a FDE (45 horas). El proyecto vivo es **HelpDesk IA**, que gestiona averías y reclamaciones de un operador local de internet. Cada módulo le añade una pieza.

| Fase | Módulo | Qué aprendes | Qué añade a HelpDesk IA | Horas aprox. | Fuente principal |
| --- | --- | --- | --- | --- | --- |
| 0. Arranque | 0.1 Java esencial | Java moderno y el trabajo diario con él: leer trazas, depurar, probar, refactorizar, Maven y código antiguo. Ver sección siguiente | CLI que importa tickets desde CSV. Aparte, el taller «La factura que no cuadra», sobre un programa antiguo | 34 | [dev.java](https://dev.java/learn/) |
| 0. Arranque | 0.2 Desarrollar con agentes | Dar contexto, especificar, dividir el trabajo, verificar, revisar y saber cuándo no delegar. Trabajar así en código ajeno: diagnosticar, cambiar sin tests, hooks, skills, MCP, conflictos y pull requests | Primera ampliación hecha con un agente. Aparte, el taller «El programa que dejó otro», sobre un programa heredado | 26 | [Claude Code: buenas prácticas](https://code.claude.com/docs/en/best-practices) |
| 1. Fundamentos | 1.1 HTTP y APIs a fondo | Métodos, códigos, caché, idempotencia, REST bien hecho, consumo de APIs, operaciones largas, versiones de HTTP. Diagnosticar peticiones, API heredada, JSON, ficheros e integrar servicios que fallan | API de tickets en Spring Boot con contrato OpenAPI. Aparte, el taller «Las recogidas que nadie encuentra», sobre una API heredada | 40 | [MDN HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP) |
| 1. Fundamentos | 1.2 Bases de datos | Arrancar PostgreSQL con Docker, solo lo necesario; modelado y restricciones, migraciones, escribir SQL (joins, agregación, ventanas), índices y leer `EXPLAIN`, transacciones, niveles de aislamiento y bloqueos. Mantener una base ajena: entenderla, encontrar lo lento, bloqueos en vivo, migrar en uso, corregir e importar datos, informes, `jsonb`, permisos y copias | Esquema PostgreSQL y migraciones, consultas e índices; taller sobre una base heredada | 36 | [PostgreSQL docs](https://www.postgresql.org/docs/current/) |
| 1. Fundamentos | 1.3 Spring Boot y persistencia | Repaso breve de inyección, capas y validación (ya vistas en la guía de 1.1); configuración, perfiles y secretos; JPA y Hibernate: ciclo de vida de una entidad, entidad frente a DTO, relaciones, ver el SQL que genera y detectar un N+1, *open-in-view*, consultas con filtros y paginación, bloqueo optimista y cuándo usar SQL directo; `@Transactional` y sus trampas; ejecutar al arrancar las migraciones que se escriben en 1.2; errores de `UNIQUE`; un primer test contra PostgreSQL real, con lo mínimo para arrancarlo (la estrategia de tests es de 2.2 y Docker, de 2.3). Mantener una aplicación ajena: seguir una petición, arranques fallidos, conexiones agotadas, colecciones de hijos, cambios masivos, cambiar una columna en uso, avisar tras confirmar, filtros combinables, tareas programadas, entidades heredadas y subir de Spring Boot 3 a 4 | Los avisos pasan de la memoria a PostgreSQL; taller sobre una aplicación heredada | 45 | [Spring Boot](https://docs.spring.io/spring-boot/reference/index.html) y [Spring Data JPA](https://docs.spring.io/spring-data/jpa/reference/index.html) |
| 1. Fundamentos | 1.4 Concurrencia y JVM | Hilos, virtual threads, java.util.concurrent, memoria y GC. Arreglar una aplicación ajena que se atasca: trabajo en segundo plano con Spring, contexto entre hilos, volcados de hilos y de memoria, procesador al 100 %, `CompletableFuture` y pruebas de carga | Servicio de asignación concurrente; taller sobre un servicio que se atasca | 40 | [dev.java](https://dev.java/learn/) y [Java SE 25: concurrencia](https://docs.oracle.com/en/java/javase/25/core/concurrency.html) |
| 1. Fundamentos | 1.5 Seguridad web | OWASP Top 10 y API Security Top 10, CORS, Spring Security, OAuth2/OIDC, datos personales: qué guardar y cuánto tiempo | Login y roles | 15 | [OWASP Top 10](https://top10.owasp.org/2025/) y [Spring Security](https://docs.spring.io/spring-security/reference/) |
| 2. Full stack actual | 2.1 Angular moderno | Signals, standalone, change detection sin Zone.js, rutas, formularios, consumo de la API con sus estados de carga y error, y sesión: entrar, salir, proteger rutas y tratar un 401 y un 403 | Frontend de tickets, con entrada y pantallas según el rol | 15 | [angular.dev](https://angular.dev) |
| 2. Full stack actual | 2.2 Tests de verdad | Elegir casos desde una regla, pirámide de tests, dobles, tests que fallan a veces, rodajas de Spring, permisos, PostgreSQL con Testcontainers, trampas de JPA, servicios ajenos que tardan o fallan, contratos, tests de Angular (componentes, peticiones, rutas y formularios), viajes en el navegador, mutación, código heredado, diagnosticar un rojo y llevar la suite en equipo | Suite de un programa heredado que calcula abonos, corregida al revés: se le meten fallos y los tests tienen que notarlos. Corre en CI, con un workflow mínimo ya dado que se amplía (CI/CD es de 2.3). Después, tests de permisos, de JPA y de la pantalla en HelpDesk IA | 32 | [Testcontainers](https://testcontainers.com/guides/), [Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html), [Playwright](https://playwright.dev/docs/best-practices) y [Angular: tests](https://angular.dev/guide/testing) |
| 2. Full stack actual | 2.3 Observabilidad y despliegue | Linux para cuando algo no va, contenedores e imágenes, Java y la web en producción, Compose, configuración y secretos, integración continua y su seguridad, desplegar sin cortes, cambiar tablas con dos versiones en marcha, volver atrás, logs, métricas y trazas, objetivos y alertas, diagnosticar una lentitud, un atasco y una fuga, llevar una incidencia, dominio, HTTPS y copias, errores del navegador y pruebas de carga | Un programa heredado de visitas, puesto en contenedores, publicado por un pipeline y observado, con cuatro averías que se diagnostican desde fuera y se corrigen con los contenedores en marcha. Después, HelpDesk IA en una dirección pública con datos inventados | 45 | [OpenTelemetry](https://opentelemetry.io/docs/), [Docker](https://docs.docker.com/get-started/), [GitHub Actions](https://docs.github.com/en/actions) y [Google SRE](https://sre.google/sre-book/table-of-contents/) |
| 2. Full stack actual | 2.4 Nube e infraestructura | Qué se alquila y dónde poner cada cosa, redes, identidad y permisos, desplegar sin claves, almacenes de ficheros, bases de datos gestionadas y coste; Kubernetes desde la avería hasta el autoescalado: pods que no arrancan, recursos, sondas, cambios de versión, varias copias, tareas una sola vez, máquinas que faltan y cerrado por defecto; Kustomize y Helm; e infraestructura como código: leer un plan, cambiar sin destruir, estado y módulos | La página de averías de un operador, heredada a medio mover: se arregla en un clúster local de tres máquinas, se vacía una sin que nadie lo note, se entra por HTTPS con un controlador instalado con Helm, y se ordena y cierra su nube con OpenTofu contra una imitación de AWS, sin cuenta ni coste. Con una factura y un cambio ajeno que revisar | 46 | [Kubernetes docs](https://kubernetes.io/docs/concepts/overview/), [OpenTofu](https://opentofu.org/docs/) y [AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 3. Diseño de sistemas | 3.1 Arquitectura y dominio | Capas, hexagonal, DDD táctico, cuándo no usar microservicios | Refactor a arquitectura hexagonal y un registro breve de decisiones: qué se eligió, qué alternativas se descartaron y por qué | 20 | [Hexagonal Architecture, de su autor](https://alistair.cockburn.us/hexagonal-architecture) y [Martin Fowler: DDD](https://martinfowler.com/bliki/DomainDrivenDesign.html) |
| 3. Diseño de sistemas | 3.2 Escalabilidad y mensajería | Colas, eventos, entrega duplicada, *outbox*, webhooks, consistencia eventual, cachés | Notificaciones por eventos y una consulta con caché, medida con carga antes y después | 20 | [System Design Primer](https://github.com/donnemartin/system-design-primer) y [Spring AMQP](https://docs.spring.io/spring-amqp/reference/) |
| 3. Diseño de sistemas | 3.3 Más allá de REST | GraphQL, gRPC y WebSockets: cómo funcionan y cuándo elegir cada uno, también frente a SSE y a preguntar cada pocos segundos | El estado de un aviso se actualiza en pantalla sin recargar, con WebSockets: solo lo recibe quien puede ver ese aviso y se recupera tras un corte. GraphQL y gRPC, con una comparación corta sobre código dado, y una nota que razona si aquí habría bastado SSE | 10 | [Spring for GraphQL](https://docs.spring.io/spring-graphql/reference/), [Spring gRPC](https://docs.spring.io/spring-grpc/reference/) y [WebSockets en Spring](https://docs.spring.io/spring-framework/reference/web/websocket.html) |
| 4. Producto con IA | 4.1 LLMs para ingenieros | Tokens, contexto, prompts, salida estructurada, coste | Clasificación automática de tickets | 20 | [Spring AI docs](https://docs.spring.io/spring-ai/reference/) |
| 4. Producto con IA | 4.2 RAG y herramientas | Embeddings, búsqueda vectorial, tool calling, MCP y la interfaz de un asistente: respuesta por partes, fuentes y errores | Asistente que responde con la base de conocimiento, cita de dónde sale cada respuesta y consulta el estado de un aviso con una herramienta, que también se ofrece como servidor MCP | 25 | [Spring AI docs](https://docs.spring.io/spring-ai/reference/) |
| 4. Producto con IA | 4.3 Evaluación y producción | Evals, guardrails, observabilidad de LLMs, revisar código generado por IA | Suite de evals y panel de calidad; al menos 3 personas usan la aplicación con datos inventados, aunque sea en tu ordenador, y los fallos que encuentran pasan a ser casos de las evals | 20 | [Spring AI docs](https://docs.spring.io/spring-ai/reference/) |
| 4. Producto con IA | 4.4 Agentes y seguridad de LLM | Agentes con herramientas, permisos, aprobación humana, inyección de prompts, límites de coste | Agente que propone acciones sobre un ticket y pide aprobación | 15 | [OWASP Top 10 para LLM 2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) y [para agentes](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) |
| 5. Producto | 5.1 Descubrir qué construir | Entrevistas, problema frente a solución, priorizar, definir la versión mínima, y negocio: quién paga, cuánto vale el problema, cuánto cuesta resolverlo y cómo se escribe una propuesta | Entrevistas con usuarios y una propuesta de una página, con quién paga, cuánto vale el problema, alcance, lo que queda fuera, precio razonado y cómo se sabrá si ha funcionado | 15 | [GOV.UK: user research](https://www.gov.uk/service-manual/user-research), [medir beneficios](https://www.gov.uk/service-manual/measuring-success/measuring-service-benefits) y [Gobierno de Queensland: qué incluye un presupuesto](https://www.business.qld.gov.au/running-business/marketing-sales/sales/preparing-quote/include) |
| 5. Producto | 5.2 UX y accesibilidad | Flujos, estados de error y vacío, pruebas de usabilidad, WCAG | Prueba con usuarios y correcciones | 10 | [W3C WAI](https://www.w3.org/WAI/fundamentals/accessibility-intro/) |
| 5. Producto | 5.3 Métricas y experimentos | Eventos, embudos, retención, feature flags, experimentos y cuándo no hacerlos | Plan de medición, eventos de un embudo y una función publicada tras un feature flag; un experimento analizado con datos simulados, porque con pocos usuarios no se puede hacer uno real, y una decisión razonada | 15 | [PostHog: experiments](https://posthog.com/docs/experiments) |
| 5. Producto | 5.4 React para quien viene de Angular | Componentes, estado, hooks y diferencias con Angular | Una pantalla de tickets rehecha en React | 10 | [react.dev](https://react.dev/learn) |
| 6. Trabajo con clientes | 6.1 Python para IA y datos | Python para quien viene de Java, tipos, entornos, APIs, datos tabulares y scripts de evaluación | Evals y carga de datos en Python | 15 | [Tutorial de Python](https://docs.python.org/3/tutorial/) y [pandas](https://pandas.pydata.org/docs/getting_started/index.html) |
| 6. Trabajo con clientes | 6.2 Integrar sistemas de un cliente | APIs heredadas, ficheros, datos sucios, SSO, permisos, reintentos y trazabilidad | Conector con un sistema externo, su importación de datos y la entrada con un proveedor de identidad de prueba | 15 | [Spring Integration](https://docs.spring.io/spring-integration/reference/overview.html) |
| 6. Trabajo con clientes | 6.3 Llevar un despliegue con un cliente | Descubrir, acotar, prototipar, hacer demos, decir que no, desplegar, formar y medir el resultado | Despliegue de HelpDesk IA, o de otra solución con IA o datos, para un cliente real (un negocio pequeño, una asociación o un conocido con un problema propio), con propuesta y resultados. Si no aparece ninguno, otra persona hace de cliente con un guion de la academia. El portfolio dice si el cliente fue real o simulado y, si fue simulado, no presenta los resultados como impacto real | 15 | [GOV.UK: agile delivery](https://www.gov.uk/service-manual/agile-delivery) |

Las horas son una estimación sin calibrar: las lecciones y el ejercicio de los tres primeros módulos suman entre 4 y 14 horas, sin contar repaso, fuentes ni portfolio, y no 15. Se ajustarán con el tiempo real de quien los complete. Se estudia en el orden de la tabla, con una excepción: **5.1 se hace al terminar la fase 2 y antes de la 3**, para decidir con usuarios qué hará la IA de la fase 4. El detalle está en [PLAN.md](PLAN.md). 2.1 puede empezarse al terminar 1.1, en paralelo al resto de la fase 1; su parte de sesión y roles necesita 1.5.

## Curso 0: Java esencial

Son 29 lecciones y unas 34 horas, con Java 25 (LTS) como referencia. Las 12 primeras van de lo que ya usas a lo que Java añadió en las últimas versiones, y se cierran con el proyecto. Las 17 siguientes enseñan a trabajar sobre código que ya existe y acompañan al taller.

1. **Java hoy:** JDK, JShell, Maven y estructura de un proyecto
2. **Tipos y texto:** primitivos vs objetos, var, String, text blocks
3. **POO bien hecha:** interfaces, composición frente a herencia, equals y hashCode
4. **Records e inmutabilidad:** cuándo usar un record y cuándo una clase
5. **Enums, sealed y pattern matching:** modelar estados con switch moderno
6. **Genéricos sin miedo:** comodines y la regla PECS
7. **Colecciones:** List, Set, Map, cuál elegir y su coste
8. **Lambdas y Optional:** interfaces funcionales y referencias a métodos
9. **Streams:** map, filter, collect y groupingBy en casos reales
10. **Excepciones:** checked frente a unchecked, try-with-resources
11. **Fechas:** java.time y zonas horarias sin sustos
12. **Tests:** JUnit y AssertJ, base para todo el roadmap
13. **Leer una traza:** de la excepción a la causa
14. **El depurador:** condiciones, evaluar y avanzar con una hipótesis
15. **Entender código ajeno:** seguir un dato, usos, tests e historial
16. **Del aviso al test que falla:** reproducir, reducir y `git bisect`
17. **Refactorizar con red:** tests de lo que hace hoy y pasos pequeños
18. **Dependencias de Maven:** transitivas, ámbitos y conflictos
19. **El build falla:** fases, primer error y un `.jar` que arranca
20. **Dinero:** `BigDecimal` y cuándo redondear
21. **Clases con estado:** encapsular, compartir referencias, `equals` a mano
22. **Ordenar e indexar:** `Comparator`, `toMap`, `flatMap`, sumar por grupo
23. **Genéricos propios:** declarar `<T>` y leer firmas largas
24. **Colaboradores y dobles:** constructor, `Clock` y separar cálculo de entrada y salida
25. **Tests que aguantan:** límites, `@TempDir` y tests intermitentes
26. **Logs con SLF4J:** niveles, causa y datos personales
27. **Ficheros y texto:** codificación, ficheros grandes y expresiones regulares
28. **Java antiguo:** leerlo, convertir `Date` y subir de versión
29. **Varios módulos:** padre, `-pl` y `-am`, wrapper y equivalencias con Gradle

Proyecto de cierre: una CLI que lee un CSV de tickets, los valida y saca estadísticas por estado y prioridad. Se corrige con tests. Después va el **taller**, «La factura que no cuadra»: siete avisos de usuarios, un refactor, una función nueva, un build roto y un proyecto de varios módulos, sobre un programa que escribió otro.

## Formato de una lección

Cada lección dura entre 5 y 10 minutos, se lee cómoda en el móvil y termina con 3 preguntas. Un módulo tiene las lecciones que necesite para dar nivel de trabajo, sin máximo, y un proyecto de ordenador. Si el proyecto necesita una herramienta que aún no se ha enseñado, puede añadir una guía corta para hacer en el ordenador, como la de Spring Boot en 1.1.

1. **Por qué importa** (2–3 frases): un problema real de negocio que este concepto resuelve.
2. **Idea central**: la explicación, con un diagrama o un fragmento de código corto como máximo.
3. **Error típico**: cómo suele fallar en la práctica, incluido cómo lo suele fallar una IA que genera código.
4. **Comprueba**: 3 preguntas que alimentan el repaso espaciado.
5. **Fuentes**: 1–3 enlaces a la documentación oficial donde verificar lo leído.

## Formato de ejercicios

| Tipo | Dónde | Duración | Corrección | Ejemplo |
| --- | --- | --- | --- | --- |
| Test conceptual | Móvil | 1 min | Automática | ¿Qué método HTTP no es idempotente por defecto? |
| Encuentra el fallo | Móvil | 3 min | Automática (eliges la línea) | Un endpoint Java generado por IA con una inyección SQL |
| Decisión de diseño | Móvil | 5 min | Autoevaluación con respuesta razonada | ¿Cola o llamada síncrona para enviar notificaciones? |
| Repaso espaciado | Móvil | 5 min al día | Autoevaluación (fácil / dudoso / fallado) | Las preguntas de lecciones anteriores vuelven según tus fallos |
| Proyecto HelpDesk IA | Ordenador | 3–9 h por módulo | Tests automáticos en GitHub Actions | Implementar Idempotency-Key en POST /tickets |

El proyecto de cada módulo se entrega con tests que fallan, en una plantilla que cada persona copia. El trabajo es dejarlos en verde. Cuando GitHub Actions pasa, la plataforma marca el módulo como superado.

## Arquitectura técnica a 0 €

```
Claude (genera contenido) --> Repo de contenido (Markdown + JSON) --> GitHub Actions (build PWA) --> GitHub Pages
                                                                                                        |
                                                                                                        v
Repo HelpDesk IA (tests que fallan) --> GitHub Actions (ejecuta tests) --> PWA en móvil y PC <--> Supabase (progreso)
        ^                                                                       |
        +------------------------- haces push con tu solución ------------------+
```

- **Frontend:** Angular como PWA instalable. Funciona sin conexión.
- **Contenido:** lecciones en Markdown y preguntas en JSON, en el mismo repositorio que la web.
- **Progreso:** primero en el navegador (IndexedDB) para funcionar sin conexión; se sincroniza solo con Supabase (Postgres gratuito, login con GitHub) al recuperar conexión. El plan gratuito pausa el proyecto tras 7 días con poca actividad; un workflow programado de GitHub Actions lo evita.
- **Proyecto HelpDesk IA:** repositorio aparte en Spring Boot + Angular; la PWA consulta el estado de sus tests en la API pública de GitHub.
- **IA dentro de HelpDesk (fase 4):** con un modelo local gratuito (por ejemplo, Ollama) para no pagar API.
