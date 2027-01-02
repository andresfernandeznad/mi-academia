# Tareas de trabajo de cada módulo

Qué sabe hacer en un empleo quien termina cada módulo, dónde se enseña y dónde se practica. Es la lista con la que se escribe y se audita el temario: la regla está en «Nivel profesional», en [CONTENIDO.md](CONTENIDO.md).

Una tarea está cubierta cuando tiene lección **y** práctica en el ordenador. Las que no lo están se dicen, con el sitio donde se aprenderán.

Los módulos que aún no aparecen aquí no se han auditado con esta regla.


## 0.1 Java esencial

Auditado el 2 de enero de 2027. «Proyecto» es la CLI de tickets y «taller», «La factura que no cuadra».

| Tarea en el trabajo | Lección | Práctica |
| --- | --- | --- |
| Leer una traza y llegar a la causa | 13 | Taller, avisos 1 y 2 |
| Encontrar con el depurador por qué un resultado está mal | 14 | Taller, avisos 3 y 4 |
| Convertir un aviso en un test que falla y arreglarlo | 16 | Taller, los siete avisos |
| Entender un programa de otro antes de tocarlo | 15 | Taller, «El mapa» |
| Refactorizar código antiguo sin cambiar lo que hace | 17 | Taller, «El refactor» |
| Añadir una función a un programa que ya existe | 15 y 17 | Taller, contrato `ANUAL` |
| Escribir tests con límites, ficheros y reloj | 12, 24 y 25 | Proyecto y taller |
| Modelar datos y estados con record, enum o sealed | 4 y 5 | Proyecto y taller |
| Escribir una clase que cumple sus reglas, con su `equals` | 3 y 21 | Taller, avisos y refactor |
| Recibir colaboradores para poder probar | 3 y 24 | Taller, «El refactor» |
| Ordenar, agrupar, indexar y sumar colecciones | 7, 9 y 22 | Proyecto, taller (aviso 6 y función nueva) y reto |
| Evitar y arreglar un `null` | 2, 8 y 13 | Taller, aviso 1 |
| Capturar, envolver y cerrar sin perder la causa | 10 | Proyecto y taller, aviso 2 |
| Registrar lo necesario para diagnosticar | 26 | Taller, «Deja rastro» |
| Fechas, zonas y convivir con `Date` | 11 y 28 | Taller, aviso 5 y refactor |
| Calcular dinero y redondear | 20 | Taller, aviso 7 |
| Leer ficheros de otros: codificación y líneas malas | 27 | Proyecto y taller, aviso 2 |
| Dependencias, conflictos y un build que falla | 18 y 19 | Taller, «El build roto» |
| Escribir y leer genéricos propios | 6 y 23 | Taller, lectores de ficheros |
| Trabajar en un proyecto de varios módulos, con padre y wrapper | 29 | Taller, «Varios módulos» |
| Actualizar código antiguo a un Java actual | 28 | Taller, refactor y build roto |
| Explicar un diagnóstico y revisar el cambio de otro | 16, 17 y 28; revisar, lección 9 de 0.2 | Taller, «Explica el cambio»; la revisión, en 0.2 |

No se practica aquí: los comodines de los genéricos, las expresiones regulares, `git bisect` y Gradle (solo preguntas), los conflictos de Git (0.2), Mockito (2.2), los logs de un servidor (2.3) y varios hilos a la vez (1.4).

## 0.2 Desarrollar con agentes

Auditado el 2 de enero de 2027. «Proyecto» es el de los tickets estancados y «taller», «El programa que dejó otro».

| Tarea en el trabajo | Lección | Práctica |
| --- | --- | --- |
| Hacer un encargo claro y una especificación corta | 4 y 5 | Proyecto y taller, «La regla nueva» |
| Orientarse en código ajeno con un agente y comprobar lo que dice | 2 y 16 | Taller, «Haz el mapa» |
| Escribir y mantener las instrucciones del repositorio | 3 y 16 | Proyecto y taller, «Poda el AGENTS.md» |
| Encontrar la causa de un fallo con ayuda de un agente | 17 | Taller, INC-09 |
| Cambiar código sin tests sin alterar lo que hace | 8 y 18 | Taller, «Cambia lo que nadie probó» |
| Parar, deshacer y reconducir a un agente | 19 | Taller, «Párale a tiempo» |
| Seguir una tarea varios días o pasarla a otra persona | 20 | Taller, el estado entre sesiones |
| Dar una comprobación ejecutable e imponerla | 7, 8 y 21 | Proyecto y taller, «No termina en rojo» |
| Saber qué código y qué datos se pueden dar a la herramienta | 11 y 17 | Solo una pregunta: depende de cada empresa |
| Limitar permisos y proteger secretos | 11 | Proyecto y taller, permisos en `data/` |
| Tratar lo que lee el agente como no fiable | 12 y 23 | Taller, las incidencias |
| Convertir un procedimiento en una skill | 13 y 22 | Taller, la reclamación |
| Conectar un servidor MCP y arreglarlo | 13 y 23 | Taller, `.mcp.json` roto |
| Repartir trabajo en paralelo y juntarlo, con conflictos | 6 y 24 | Taller, «Dos a la vez» |
| Aceptar o rechazar una dependencia | 10 | Taller, primera revisión |
| Revisar cambios de otros y comentar | 9 y 26 | Taller, «Revisa lo de otros» |
| Entregar un pull request y responder a su revisión | 25 y 26 | Taller, «Entrega» |
| Usar agentes sin supervisión con límites | 27 | Taller, «Para ir más lejos», opcional |
| Decidir qué no delegar | 14 | Las partes a mano de toda la academia |

No se practica aquí: los agentes en la nube y en CI (opcional, porque gastan cuota o dinero), construir un servidor MCP (4.2) y montar un pipeline de CI (2.3).

## 1.1 HTTP y APIs a fondo

Auditado el 2 de enero de 2027. «Proyecto» es la API de avisos y «taller», «Las recogidas que nadie encuentra».

| Tarea en el trabajo | Lección | Práctica |
| --- | --- | --- |
| Situar un fallo en el cliente, la red o el servidor | 21 | Taller, los ocho avisos |
| Averiguar por qué Spring responde un 4xx o un 5xx | 3 y 22 | Taller, avisos 1, 2 y 7 |
| Entrar en una API ajena y añadirle un campo | 23 | Taller, el mapa y la dirección |
| Crear rutas desde un contrato | 4, 13, 16 y 17 | Guía de Spring y proyecto |
| Validar la entrada y decir qué campo falla | 9 y 18 | Proyecto y taller, avisos 2 y 5 |
| Errores en un formato único, sin detalles internos | 9 y 18 | Proyecto y taller |
| Listados con filtros y páginas | 10 | Proyecto, parte 2; el SQL, en 1.2 y 1.3 |
| Evitar ediciones perdidas y envíos duplicados | 6, 8 y 19 | Proyecto y reto |
| Fechas, números, `null` y campos desconocidos en JSON | 7 y 25 | Taller, avisos 2, 4, 5 y 7 |
| Integrar una API externa | 11 y 26 | Taller, el transportista |
| Decidir tiempos, reintentos y qué se responde si falla | 11 y 27 | Taller, «Cuando falla» |
| Probar una integración sin el servicio real | 28 | Taller, tests propios |
| Seguir una petición por el registro | 24 | Taller, `X-Request-Id` |
| Cambiar una API en uso sin romper a nadie | 14 y 30 | Taller, la dirección |
| Mantener un contrato cierto | 13 y 30 | Taller, el contrato |
| Generar el cliente desde el contrato | 29 | Taller, la tienda |
| Subir y descargar ficheros | 31 | Taller, el albarán |
| Trabajos que no caben en una petición | 12 | Taller, la exportación |
| Escribir tests por HTTP, también de un fallo | 20 y 23 | Guía, proyecto y taller |
| Caché y peticiones condicionales | 5 y 6 | Proyecto |

No se practica aquí: CORS (1.5), iniciar sesión y permisos (1.5), *webhooks* (3.2), GraphQL, gRPC y WebSockets (3.3), trazas completas (2.3) y cortacircuitos, del que la lección 27 solo dice qué es.

## 1.2 Bases de datos

Auditado el 2 de enero de 2027. «Proyecto» es la base de avisos y «taller», «La base de datos que dejó otro equipo».

| Tarea en el trabajo | Lección | Práctica |
| --- | --- | --- |
| Entender un esquema ajeno y qué no protege | 16 | Taller, el mapa y las tres consultas |
| Modelar tablas y poner reglas | 2, 3 y 4 | Proyecto y reto |
| Consultas con uniones, nulos, grupos y ventanas | 6, 7 y 8 | Proyecto y reto |
| Añadir una columna con datos ya guardados | 5 | Proyecto |
| Migrar una tabla grande mientras se usa | 21 | Taller, el cambio en marcha |
| Sacar adelante una migración que falla | 17 | Taller, V5 |
| Encontrar la consulta lenta y corregirla | 10 y 19 | Taller, la carga; el plan, en el proyecto |
| Crear índices, justificarlos y quitar los que sobran | 9, 11 y 19 | Proyecto y taller |
| Averiguar quién bloquea a quién | 20 | Taller, el atasco |
| Corregir un interbloqueo | 15 y 20 | Taller, los traspasos |
| Evitar actualizaciones perdidas y reglas rotas | 12 a 15 | Proyecto y reto |
| Corregir datos reales y unir duplicados | 18 | Taller, la limpieza |
| Importar un fichero con errores y repetirlo | 22 | Taller, el catálogo |
| Informes por día y por mes, con huecos y acumulados | 23 | Taller, el informe |
| Consultar `jsonb` y decidir cuándo usarlo | 24 | Taller, el informe |
| Permisos justos para cada usuario | 25 | Taller, los permisos |
| Hacer una copia y restaurarla | 25 | Taller |
| Probar SQL contra PostgreSQL de verdad | 1 | Proyecto y taller, tests propios |
| Revisar una consulta o una migración de otra persona o de un agente | 14, 17 y 21 | Proyecto, parte 2; taller, V5, `traspasar` e índices |

No se practica aquí: el pool de conexiones, las consultas repetidas desde la aplicación y Testcontainers (1.3), paginar con cursor desde una API (1.1 y 1.3), y el servicio gestionado en la nube (2.4). Particionado, réplicas y ajuste de memoria o de *autovacuum* no entran: no son tareas habituales de este puesto.

## 1.3 Spring Boot y persistencia

Auditado el 2 de enero de 2027. «Proyecto» es la API de avisos con PostgreSQL y «taller», «El almacén que nadie mantiene».

| Tarea en el trabajo | Lección | Práctica |
| --- | --- | --- |
| Entrar en una aplicación ajena y seguir una petición | 16 | Taller, el mapa |
| Arreglar una aplicación que no arranca | 17 y 18 | Taller, los tres errores de arranque |
| Configurar entornos y secretos | 1 y 18 | Proyecto y taller |
| Añadir entidades, consultas y DTO | 3 a 7 y 10 | Proyecto y reto |
| Encontrar y quitar consultas de más en un listado | 11 y 19 | Proyecto y taller, incidencia 1 |
| Corregir una operación que se queda a medias | 8 y 9 | Taller, incidencia 2 |
| Encontrar un cambio que se guarda sin querer | 6 | Taller, incidencia 3 |
| Mantener una entidad con sus líneas | 19 | Taller, incidencia 4 |
| Diagnosticar una aplicación colgada | 20 | Taller, incidencia 5 |
| Llamar a otro sistema sin perder la coherencia | 23 | Taller, cambio 1 |
| Buscador con filtros, orden y páginas | 12 y 24 | Proyecto y taller, cambio 2 |
| Cambiar una columna en uso | 22 | Taller, cambio 3 |
| Cambiar o importar muchas filas | 21 | Taller, incidencia 2 y cambio 4 |
| Trabajo programado con varias copias | 25 | Taller, cambio 4 |
| Ediciones a la vez y duplicados | 13 y 14 | Proyecto y reto |
| Tests contra PostgreSQL | 15 | Proyecto y taller, tests propios |
| Revisar un cambio de persistencia | 9, 10, 11 y 19 | Taller, la revisión |
| Convivir con versiones antiguas y subir de la 3 a la 4 | 26 | Taller, el programa que se quedó atrás |
| Leer y ampliar entidades heredadas | 27 | Taller, las entidades de otro |

No se practica aquí: el envío garantizado de mensajes (3.2), las métricas del grupo de conexiones (2.3), los usuarios y permisos (1.5) ni los hilos virtuales (1.4). La caché de aplicación se ve en 3.2. La caché de segundo nivel, la herencia de entidades y Spring Batch no entran: se aprenden con la documentación cuando hacen falta.

## 1.4 Concurrencia y JVM

Auditado el 2 de enero de 2027. «Proyecto» es el repartidor de averías y «taller», «La aplicación que se atasca».

| Tarea en el trabajo | Lección | Práctica |
| --- | --- | --- |
| Encontrar y arreglar una carrera, con un test que la demuestre | 1 a 5 y 15 | Proyecto y taller, avería 1 |
| Pedir varias cosas a la vez, con plazo y fallo parcial | 7, 10 y 21 | Proyecto, reto y taller, cambio 1 |
| Limitar llamadas a otro sistema | 9 | Proyecto y taller, avería 2 |
| Leer un volcado de una aplicación parada | 11 y 18 | Proyecto (`Stuck`) y taller, avería 2 |
| Trabajo en segundo plano con tope y fallos visibles | 6 y 16 | Taller, averías 3 y 5 |
| Rechazar cuando no cabe más | 9 y 16 | Taller, avería 5 |
| Conservar usuario y traza al cambiar de hilo | 5 y 17 | Taller, averías 4 y 5 |
| Procesador al 100 % | 19 | Taller, avería 6 |
| Fuga de memoria | 12, 14 y 20 | Proyecto (`Leak`) y taller, avería 7 |
| Leer el log del recolector | 13 | Proyecto (`Leak`) |
| Apagar sin dejar trabajo a medias | 10 y 16 | Proyecto y taller, cambio 2 |
| Arreglar un test que falla a veces | 15 | Taller, `NoticeTest` |
| Medir con carga y decidir | 15 y 22 | Taller, la pregunta del jefe |
| Activar hilos virtuales en un servicio | 8 y 22 | Proyecto (en Java) y taller (en Spring) |
| Revisar concurrencia de otra persona | 1 a 15 | Proyecto (`ShiftPanel`) y taller, la revisión |

No se practica aquí: varias copias de la aplicación sobre los mismos datos (1.2 y 1.3), el grupo de conexiones agotado (1.3), la memoria de un contenedor y las métricas en producción (2.3), ni las colas de mensajes (3.2). `StampedLock`, `ForkJoinPool` propio, Reactor y el ajuste fino del recolector no entran: no son tareas habituales de este puesto.

## 2.2 Tests de verdad

El proyecto es `compensations`; «tu HelpDesk IA» son los tres objetivos que se hacen sobre los módulos 1.3, 1.5 y 2.1.

| Tarea de trabajo | Se enseña | Se practica |
| --- | --- | --- |
| Escribir los tests de una regla de negocio a partir de su texto, con sus fronteras, redondeos y fechas | `un-test-que-se-lee`, `elegir-los-casos` | Proyecto: «Las reglas del dinero». Reto |
| Decidir en qué nivel se prueba un cambio, y justificarlo | `la-piramide`, `dobles`, `spring-por-partes` | Proyecto: un objetivo por nivel y la tabla del portfolio |
| Probar consultas y restricciones contra PostgreSQL | `una-base-de-datos-de-verdad`, `datos-de-prueba` | Proyecto: «El SQL, contra PostgreSQL» |
| Probar código con JPA sin falsos verdes | `jpa-en-los-tests` | Tu HelpDesk IA: «Lo que guarda tu JPA» |
| Probar quién no puede hacer algo | `probar-los-permisos` | Tu HelpDesk IA: «Los permisos» |
| Probar la integración con un servicio ajeno que tarda, falla o repite | `servicios-de-fuera` | Proyecto: «El programa de otra empresa» |
| Probar una ruta de la API, también lo que contesta cuando algo está mal (400, 404, 409) | `spring-por-partes` | Proyecto: «Un acuerdo para los dos lados» |
| Evitar que la API y quien la usa se separen | `contratos` | Proyecto: «Un acuerdo para los dos lados» |
| Probar una pantalla de Angular: datos, errores, envíos, rutas y formularios | `probar-un-componente`, `probar-las-peticiones`, `rutas-y-formularios` | Proyecto: «La pantalla en cada momento». Tu HelpDesk IA: «Las rutas y el formulario», con la configuración desde cero |
| Escribir y mantener un viaje en el navegador | `de-extremo-a-extremo`, `mantener-los-viajes` | Proyecto: «Un viaje completo» |
| Cambiar código heredado sin tests, y encontrar sus fallos | `codigo-que-se-deja-probar`, `codigo-sin-tests` | Proyecto: «Tres fallos heredados». Reto |
| Averiguar por qué falla un test, también si es a veces, o qué cambio lo rompió | `tests-que-fallan-a-veces`, `diagnosticar-un-rojo` | Proyecto: «El test que falla a veces» y «El cambio que lo rompió». Reto |
| Poner la suite en integración continua y leer sus fallos | `la-suite-en-equipo` | Proyecto: «La suite se ejecuta sola» |
| Encargar tests a un agente, y revisar los de otra persona | `quien-prueba-a-los-tests`, `la-suite-en-equipo` | Proyecto: «Un fichero que se abre bien», «Mira qué se te escapa» y «Revisa al agente» |

**Fuera:** carga y rendimiento, y publicar desde la integración continua, en 2.3. Herramientas de contratos entre equipos (Pact, Spring Cloud Contract): se explica cuándo compensan y no se practican, porque con un repositorio basta un fichero compartido. Comparar capturas de pantalla y probar en varios navegadores no se enseña.

## 2.3 Observabilidad y despliegue

El proyecto es `oncall`; «tu HelpDesk IA» son los objetivos que se hacen sobre los módulos 1.5 y 2.1.

| Tarea de trabajo | Se enseña | Se practica |
| --- | --- | --- |
| Empaquetar un programa de Java, de Node o una web en una imagen pequeña y segura | `que-es-un-contenedor`, `escribir-un-dockerfile`, `java-en-un-contenedor`, `la-web-en-produccion` | Proyecto: «Una imagen que se puede publicar». Tu HelpDesk IA. Reto |
| Dejar el sistema entero listo para que otra persona lo arranque | `varios-contenedores`, `configuracion-y-secretos` | Proyecto: «Todo arranca con una orden». Reto |
| Averiguar por qué un contenedor no arranca o no está sano | `linux-de-guardia`, `un-contenedor-que-no-arranca` | Proyecto: «El fallo que no conoces». Reto |
| Escribir un pipeline que prueba, construye y publica, con los permisos justos | `integracion-continua`, `una-imagen-por-commit`, `un-pipeline-seguro` | Proyecto: «Un pipeline que publica» y «La imagen que sale del pipeline» |
| Arreglar un pipeline en rojo, y revisar cambios en él | `un-pipeline-en-rojo`, `un-pipeline-seguro` | Proyecto: «La imagen que sale del pipeline» y «El pipeline, revisado» |
| Publicar una versión sin cortar a nadie, y volver atrás | `vivo-y-listo`, `desplegar-sin-cortes`, `volver-atras` | Proyecto: «Dice si está vivo…», «Parar sin cortar a nadie» y «Volver atrás, ensayado» |
| Cambiar una tabla con el programa en marcha | `cambiar-tablas-sin-parar` | Proyecto: «Cambiar la tabla sin parar» |
| Dejar logs que sirvan a quien está de guardia, sin datos personales | `logs-que-se-buscan` | Proyecto: «Logs que se pueden buscar» |
| Instrumentar un programa: métricas del negocio, percentiles y trazas entre servicios | `metricas`, `trazas`, `opentelemetry-en-spring` | Proyecto: «Números que dicen cómo va» y «Un viaje que cruza los dos programas» |
| Montar un panel y una alerta que merezca la pena | `preguntar-a-las-metricas`, `objetivos-y-alertas` | Proyecto: «El panel y la alerta» |
| Encontrar la causa de una lentitud o de un atasco, y demostrarla | `diagnosticar-una-lentitud`, `llamar-a-otros-sin-caer` | Proyecto: avisos 1 y 2, con su informe. Reto |
| Encontrar una fuga de memoria en producción | `mirar-dentro-de-la-jvm` | Proyecto: aviso 3 |
| Llevar una incidencia y escribir su informe | `llevar-una-incidencia` | Proyecto: «Los informes de los avisos». Reto |
| Saber si un programa aguantará, y qué se llena primero | `cuanta-gente-aguanta` | Proyecto: «Cuánta gente aguanta» |
| Enterarse de lo que falla en el navegador de la gente, y llegar a la línea | `errores-del-navegador` | Tu HelpDesk IA: «Lo que falla en el navegador de otros» |
| Mantener al día bibliotecas, imágenes y acciones | `un-pipeline-seguro` | Proyecto: «El pipeline», con Dependabot |
| Publicar una aplicación en internet, con HTTPS, y poder recuperar sus datos | `una-direccion-publica` | Tu HelpDesk IA: «En una dirección pública». Proyecto: «Una copia que se restaura» |

**Fuera:** varias copias a la vez, Kubernetes, infraestructura como código, permisos y coste de la nube, en 2.4. Cortacircuitos y mensajes que no se pueden perder, en 3.2. El perfilado de CPU se enseña en 1.4. Administrar servidores Linux a fondo no es habitual en este puesto.

## 2.4 Nube e infraestructura

El proyecto es `storm`; «tu HelpDesk IA» es el objetivo que se hace sobre el módulo 1.5.

| Tarea de trabajo | Se enseña | Se practica |
| --- | --- | --- |
| Decidir dónde se pone un sistema, y defenderlo con su coste | `que-es-la-nube`, `elegir-donde-va`, `cuanto-cuesta`, `cuando-se-cae-la-region` | Proyecto: «Dónde va y cuánto cuesta». Reto |
| Averiguar por qué un pod no arranca o un servicio no contesta | `deployment-y-service`, `un-pod-que-no-arranca`, `un-servicio-que-no-contesta` | Proyecto: «Todo en pie», con ocho fallos heredados, y «El fallo que no conoces». Reto |
| Poner recursos y sondas con criterio | `cuanto-pide-y-cuanto-puede`, `tres-preguntas-a-cada-pod` | Proyecto: «Todo en pie» y «Cambiar de versión…». Reto |
| Publicar una versión y volver atrás sin cortar a nadie | `cambiar-de-version-en-marcha` | Proyecto: «Cambiar de versión sin cortar a nadie». Reto |
| Preparar un programa para varias copias: cachés, ficheros, sesiones y tareas programadas | `varias-copias-un-programa`, `una-sola-vez`, `un-almacen-de-ficheros` | Proyecto: «Varias copias, un solo programa». Tu HelpDesk IA. Reto |
| Que aguante una máquina menos y una hora punta | `cuando-falta-una-maquina`, `crecer-con-la-gente` | Proyecto: «Se apaga una máquina», «Crece cuando llega la gente» y «El ensayo general». Reto |
| Guardar datos sin perderlos, y entender lo que da una base de datos gestionada | `datos-dentro-del-cluster`, `una-base-de-datos-gestionada` | Proyecto: «Los datos siguen ahí» y «La nube, descrita» |
| Cerrar pods, red y secretos, y dar a cada uno solo su permiso en el clúster | `configurar-en-kubernetes`, `cerrado-por-defecto` | Proyecto: «Cerrado por defecto» y «Quien despliega no puede todo». Reto |
| Mantener varios entornos sin copiar ficheros | `un-sistema-varios-sitios` | Proyecto: «Un mismo sistema, dos sitios» |
| Exponer un programa con su nombre y HTTPS, y entender un `404` o un `503` de la puerta | `entrar-desde-fuera` | Proyecto: «La puerta de entrada, con Helm» |
| Instalar, cambiar y deshacer un programa ajeno con Helm | `un-sistema-varios-sitios` | Proyecto: «La puerta de entrada, con Helm» |
| Cambiar infraestructura descrita en ficheros sin destruir nada, y adoptar lo hecho a mano | `la-infraestructura-en-ficheros`, `cambiar-sin-destruir`, `el-estado-y-los-modulos` | Proyecto: «Nada se borra por sorpresa» y «La nube, descrita». Reto |
| Revisar el plan de otra persona o de un agente | `leer-un-plan` | Proyecto: «El cambio de otra persona» y «Una cola, propuesta por un agente» |
| Dar permisos mínimos y entender un «Access Denied» | `identidad-y-permisos`, `sin-claves-guardadas`, `redes-en-la-nube` | Proyecto: «Solo los permisos que hacen falta» y «Un “Access Denied”, visto y entendido» |
| Encontrar lo que sobra en una factura | `cuanto-cuesta` | Proyecto: «La factura» |
| Desplegar en un clúster desde un pipeline | `desplegar-desde-git` | Proyecto: «Un pipeline que lo pone en marcha» |
| Leer el diagrama de un sistema ajeno | `colas-funciones-y-caches` | Proyecto: «Una cola, propuesta por un agente» |

**Fuera:** una cuenta real de AWS, porque pide tarjeta: la imitación no cobra ni tarda como la de verdad, y la guía lo dice. Montar y actualizar un clúster de producción, mallas de servicios y operadores son de un equipo de plataforma. Argo CD y escribir *charts* de Helm para otros se explican y no se practican. Los CronJob, los gestores de secretos y las direcciones firmadas se enseñan, y la guía no los pide. Las colas por dentro, en 3.2. Publicar en una dirección pública ya se hace en 2.3.
