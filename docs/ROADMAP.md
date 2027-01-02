# Roadmap del producto

Estado de la plataforma, qué viene después y la deuda técnica conocida. El temario de estudio está en [DISENO.md](DISENO.md); esto trata de la **app**.

Última actualización: 2 de enero de 2027.

## Estado: MVP completo

| # | Paso | Estado |
| --- | --- | --- |
| 1 | Esqueleto Angular PWA | Hecho |
| 2 | Formato de contenido validado en el build | Hecho |
| 3 | Roadmap, módulos y lector de lecciones | Hecho |
| 4 | Despliegue en GitHub Pages | Hecho |
| 5 | Preguntas al final de cada lección | Hecho |
| 6 | Repaso espaciado (Leitner) | Hecho |
| 7 | Progreso offline en IndexedDB | Hecho |
| 8 | Login con GitHub y sincronización con Supabase | Hecho |
| 9 | Curso 0 completo y proyecto CLI | Hecho |

Además del plan original:
- **Rediseño visual con modo noche** y una auditoría de contraste, legibilidad y áreas táctiles.
- **Aviso de versión nueva.**
- **Keepalive de Supabase:** desde el 30 de diciembre de 2026, tres lecturas al día. Con una cada 3 días, el proyecto dejó de responder entre el 19 y el 22 de noviembre; ahora la app comparte el de studyplanner.
- **Progreso por lección** (feature 2): lecciones completadas con ✓, barra por módulo y botón «Continuar» en el roadmap.
- **Identidad de la PWA** (feature 3): iconos y favicon propios.
- **Módulos superados** (feature 4): el Curso 0 se marca como «Superado» cuando los tests de su proyecto pasan en GitHub Actions.
- **Ejercicios prácticos** (primera parte de C4): guía con finalidad real, objetivos que se van completando, qué falla en el último push y cómo llevarlo al portfolio. Hay un apartado propio en `/ejercicios`, y las lecciones avisan de lo que se hace fuera de la app.
- **Qué se hace a mano:** cada objetivo de un ejercicio dice si se escribe a mano, con la documentación oficial o con una guía de la academia, o si se encarga a un agente.
- **Días de estudio y racha** (feature 1): racha, «X de 5 días esta semana» y los siete días marcados en el roadmap.
- **Progreso por cuenta** (tarea A2 del [plan](PLAN.md)): cada cuenta ve y sincroniza solo lo suyo en un dispositivo compartido. El progreso guardado sin cuenta se une a la tuya cuando lo confirmas.
- **Repaso sostenible** (tarea B4 del [plan](PLAN.md)): intervalos de hasta 90 días y un máximo de 20 repasos al día, con opción de seguir.
- **Curso 0 en el repositorio de cada persona** (tarea A3 del [plan](PLAN.md)): el código y los tests de la CLI están en `helpdesk-ia-base`, y la app lee el resultado de la copia de quien estudia.
- **Mapa de competencias** (F1), en `/competencias`: qué pide el sector, qué has demostrado con un proyecto superado y qué falta para full stack, product engineer o FDE.
- **Tutor en tu agente de código** (F2): el `AGENTS.md` de `helpdesk-ia-base` pregunta y da pistas en lo que va a mano, sin dar la solución.
- **Respuestas abiertas y revisión de cambios** (C1 y C2): escribes y comparas con una respuesta modelo, o revisas un diff y la app separa fallos encontrados, omitidos y falsas alarmas. Lo que escribes no se guarda.
- **Módulo 1.2, Bases de datos:** 25 lecciones, proyecto corregido contra un PostgreSQL de verdad, taller sobre una base de datos heredada y reto a los 30 días.
- **Módulo 1.3, Spring Boot y persistencia:** 27 lecciones, taller sobre una aplicación heredada que no arranca, proyecto que pasa la API de la memoria a PostgreSQL, corregido con dos copias de la aplicación a la vez, y reto a los 30 días.
- **Módulo 1.4, Concurrencia y JVM:** 22 lecciones, taller sobre un servicio que se atasca, proyecto que reparte una avería general con un servicio de rutas lento, dos programas para diagnosticar y reto a los 30 días. No depende de los proyectos anteriores.
- **Módulo 1.5, Seguridad web:** 15 lecciones, proyecto que pone entrada, roles y limpieza de datos personales a la API de 1.3, corregido con dos servidores a la vez, y un reto que consiste en auditar un portal con fallos puestos a propósito.
- **Módulo 2.1, Angular moderno:** 15 lecciones, proyecto que hace la aplicación web de los avisos contra una API de mentira que tarda y falla cuando el test quiere, corregido en un navegador de verdad, y un reto con los horarios de un autobús.
- **Nivel profesional en 0.1 Java** (2 de enero de 2027): 17 lecciones más (trazas, depurador, refactor, Maven, dinero, logs, código antiguo) y el taller «La factura que no cuadra», sobre un programa heredado con siete fallos y un corrector propio. Las tareas que cubre están en [TAREAS.md](TAREAS.md).
- **Talleres:** un módulo puede tener, además del proyecto, una práctica sobre código que ya existe (`workshop` en `module.json`), y un proyecto puede ir a mitad de módulo (`after`).
- **Módulo 2.2, Tests de verdad:** 23 lecciones, proyecto sobre un programa heredado en el que los tests los escribe quien estudia y el corrector mete 82 fallos, uno a uno, para ver si los notan, y un reto con una suite que da siempre la razón.
- **Módulo 2.3, Observabilidad y despliegue:** 30 lecciones, proyecto sobre un programa heredado que se lleva a contenedores, se publica y se observa, con cuatro averías que diagnosticar, y un reto con un sistema pequeño que no arranca. El corrector arranca los contenedores de quien estudia y los pone a prueba: los para a mitad de una reserva, les quita la base de datos y mezcla dos versiones.
- **Módulo 2.4, Nube e infraestructura:** 31 lecciones, proyecto sobre una página de averías heredada a medio mover a Kubernetes y a AWS, y un reto con una taquilla que vende dos veces el mismo asiento. El corrector crea un clúster de tres máquinas, aplica lo de quien estudia, mata copias y vacía una máquina con gente entrando; y aplica su OpenTofu a una imitación de AWS. Todo sin cuenta ni coste.
- **Tus datos** (A4 y A5): exportar el progreso, recuperarlo en otro navegador y borrarlo, desde «Cuenta», y una página que explica qué se guarda y dónde.
- **Licencia abierta** (A5), elegida por Andrés el 2 de enero de 2027: MIT para el código y CC BY 4.0 para el contenido.
- **Tests de extremo a extremo** (A6): lección, repaso, sin conexión, copia de seguridad y cambio de cuenta. Si fallan, no se publica.
- **Saber qué estudiar cada día** (hito B): «Hoy» propone repaso, lecciones o proyecto según tus minutos. Hay diagnóstico por módulo, bienvenida, guía dentro de la app (`/guia`) y «Tu plan» (`/plan`), con salida, días por semana y recordatorio para el calendario.
- **Preguntar a tu propia IA** (C5): copia un texto con la lección o el ejercicio y la orden de guiar sin dar la solución.
- **Reto a los 30 días y entregas** (C6): un ejercicio corto sin ayuda un mes después de superar cada módulo. Los módulos sin tests se cierran con una entrega pública, que el mapa distingue como «valorado por ti».
- **Mantenerlo vivo** (E1 a E5): avisar de un error con una issue rellenada, comprobación mensual de enlaces y lecciones antiguas, «Qué reforzar» (`/reforzar`), buscador sin conexión (`/buscar`) y código con colores.
- **Practicar para el trabajo** (F3 a F5), en `/practica`: tres simulacros (una caída, un cliente y el cambio de un agente), un portfolio que se descarga en un solo fichero para publicarlo en tu GitHub, y un guion de entrevista para tu asistente que termina en tus puntos débiles.

**Congelación de features:** terminó el 22 de noviembre de 2026, con el periodo de prueba.

## Criterio de éxito (cumplido)

> Usar la plataforma al menos **5 días por semana durante 3 semanas seguidas**. Hasta entonces, no se genera más contenido.

Periodo de prueba: del **lunes 2 de noviembre** al **domingo 22 de noviembre de 2026**.

**Resultado:** cumplido, según confirmó Andrés el 30 de diciembre de 2026. Se retoma la generación de contenido con el módulo 1.1, «HTTP y APIs a fondo».

La app lo mide sola: la tabla `study_days` guarda cada día en que respondiste algo (feature 1), y el roadmap muestra la racha y «X de 5 días esta semana». No uses `review_cards.updated_at` para esto: cada repaso pisa la fecha anterior de la tarjeta.

## Siguientes features

Ordenadas por prioridad. Cada una tiene un criterio de terminado verificable.

### Ahora: apoyan el criterio de éxito

1. ~~**Registro de días de estudio y racha.**~~ Hecho el 31 de octubre de 2026. Un día cuenta como estudiado cuando respondes una pregunta, en una lección o en el repaso; abrir una lección sin responder no cuenta.
2. ~~**Progreso por lección.**~~ Hecho el 31 de octubre de 2026. Una lección cuenta como completada cuando todas sus preguntas tienen tarjeta de repaso.
3. ~~**Identidad de la PWA.**~~ Hecho: iconos y favicon con la mascota.

### Después del criterio de éxito (del diseño)

4. ~~**Proyecto por módulo con tests en GitHub Actions.**~~ Hecho el 30 de diciembre de 2026. Un módulo queda superado cuando los tests de su proyecto pasan una vez, en cualquier rama; no depende de las lecciones.
5. **Repo `helpdesk-ia`** (Spring Boot + Angular) como proyecto vivo a partir de la fase 1. Empezado el 30 de diciembre de 2026: averías y reclamaciones de un operador local de internet, con el ejercicio del módulo de HTTP. Cada persona trabaja en su copia de `helpdesk-ia-base`.
6. **Contenido de la fase 1:** bases de datos, Spring Boot y persistencia, concurrencia y seguridad. El módulo de HTTP (`http-apis`, 31 lecciones y el taller «Las recogidas que nadie encuentra», añadido el 2 de enero de 2027) y su proyecto práctico ya están escritos. El módulo 2.1 (Angular moderno) puede ir en paralelo.
7. ~~**Módulo 0.2, «Desarrollar con agentes»**~~ (`desarrollar-con-agentes`, 15 lecciones). Escrito el 30 de diciembre de 2026. La última lección es una práctica guiada sobre la CLI del Curso 0, sin corrección automática. El 2 de enero de 2027 se añadieron 12 lecciones y el taller «El programa que dejó otro», con dos objetivos corregidos por tests, para llegar al nivel profesional.

### Plan completo

Todo lo que falta, con su orden y su criterio de terminado, está en [PLAN.md](PLAN.md): base fiable, guía diaria, práctica, contenido, mantenimiento y demostrar lo aprendido. Las features 5 y 6 corresponden ahí a C3 y al hito D. Las antiguas «mejoras a valorar» son B6, E3, E4 y E5.

## Deuda técnica

| Tema | Impacto | Propuesta |
| --- | --- | --- |
| La sincronización usa los relojes de cada dispositivo («gana la última escritura»); se observaron unos 30 s de desfase | Un conflicto entre dos dispositivos con segundos de diferencia puede resolverse mal | Asignar `updated_at` en el servidor con un trigger y un contador de versión |
| Los fragmentos de código de las lecciones 02 a 11 usan nombres en español; la regla dice código en inglés | Inconsistencia con el proyecto CLI (en inglés) | Decidir la convención y, si toca, pasarlos al inglés |
| Los objetivos marcados a mano, las entregas, la salida y el ritmo solo se guardan en el dispositivo | En otro dispositivo hay que elegirlos otra vez, o importar la copia | Sincronizarlos con Supabase (tabla nueva) |
| Sin test del login real ni del aviso de versión | Un cambio de GitHub o de Supabase en el login no se detectaría hasta usarlo | Revisarlos a mano al tocarlos |
| Maven 3.8.6 en local | Avisos con JDK 25 | Actualizar a Maven 3.9 |

## Cómo iterar

1. **Elige** una tarea de [PLAN.md](PLAN.md) y pide un plan antes de programar.
2. **Escribe primero los tests** (TDD estricto) y después la implementación.
3. **Verifica:** `npm run test:all`, `npm run build` y una revisión en el móvil, en claro y en noche.
4. **Publica:** commit con conventional commits y push a `main`. El deploy publica solo si pasan los tests.
5. **Cierra:** actualiza este documento. Marca lo hecho, añade lo que hayas descubierto y ajusta las prioridades.

Para retomar con Claude Code: «Lee `docs/PLAN.md`, `docs/ROADMAP.md` y `docs/ARQUITECTURA.md` y propón cómo implementar la siguiente tarea».
