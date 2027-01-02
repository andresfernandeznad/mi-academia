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
