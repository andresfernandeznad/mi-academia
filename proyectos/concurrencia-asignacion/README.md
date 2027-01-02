# Repartir una avería general

Cae un nodo y llegan 600 avisos en dos minutos. Este servicio decide qué técnico va a cada uno, preguntando a la vez a un servicio de rutas que va lento y a veces no contesta, sin cargar a nadie de más. Es el proyecto del módulo de concurrencia y una pieza nueva de **HelpDesk IA**.

**Se hace en el ordenador, no en la app.** Es Java sin Spring ni base de datos, en una carpeta propia, `assignment/`, así que no necesitas los proyectos anteriores. La parte 1 la programas tú. En la parte 2 escribes los tests y un agente programa.

## Para qué sirve

Un operador local de internet tiene doce técnicos. En un día normal, una persona reparte los avisos mirando el mapa. Cuando cae un nodo, no da abasto: la última vez tardó hora y media, a un técnico le tocaron once visitas y dos fueron a la misma casa.

El primer intento de automatizarlo fue peor. Preguntaba las rutas de una en una, y repartir tardaba veinte minutos. Alguien lo cambió para preguntar todo a la vez, y el proveedor de mapas les cortó el acceso.

El operador pide un reparto **rápido, sin saturar al proveedor y que nunca pase de lo que cada técnico puede hacer**, también si el mapa falla.

El operador es un supuesto y los datos son inventados, pero el problema es el de cualquier programa que depende de un servicio lento.

## Qué vas a aprender

- Proteger una regla de negocio cuando muchos hilos cambian los mismos datos.
- Hacer a la vez lo que espera, sin bloquear a los demás mientras tanto.
- Limitar cuántas llamadas recibe otro servicio.
- Poner un plazo, parar de verdad lo que sobra y cerrar sin dejar nada en marcha.
- Averiguar por qué se ha parado un programa y por qué no deja de crecer.
- Encargar código concurrente a un agente y comprobar que lo es.

## Qué necesitas

- Tu repositorio `helpdesk-ia`. Si aún no lo tienes, créalo desde [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base) con «Use this template».
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `mvn -version` debe decir `Java version: 25`, y `jcmd -h` debe responder.
- Soltura con las colecciones y los `record` de Java, como en el Curso 0.
- Para la parte 2, un agente de código, el que prefieras. Mi Academia no usa ni paga ninguno.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama y trae el punto de partida,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c modulo-1-4
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- assignment .github/workflows/modulo-1-4.yml
git add -A
git commit -m "chore: add module 1.4 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente.

**2. Mira qué hay** en `assignment/`:

| Dónde | Qué es |
| --- | --- |
| `Dispatcher.java` | Lo que programas tú. Los métodos ya están declarados |
| `ShiftPanel.java` | La parte 2, también vacía |
| `RouteService.java` | El servicio de rutas. Solo la interfaz: los tests ponen uno de mentira |
| `Technician`, `Ticket`, `Assignment` | Los datos. No hace falta tocarlos |
| `src/test/…/grading/` | Los tests de la parte 1 |
| `src/test/…/own/` | Tus tests |
| `lab/` | Dos programas con un problema cada uno, para diagnosticar |

**3. Ejecuta los tests.** Tienen que fallar: es el punto de partida.

```bash
cd assignment
mvn test -Dtest=CapacityTest
```

**4. Trabaja objetivo a objetivo,** en el orden de la lista. Una versión que pregunta las rutas de una en una cumple el primero: empieza por ahí y hazla rápida en el segundo.

**5. Sube tu trabajo** cuando quieras, aunque queden tests en rojo:

```bash
git add -A
git commit -m "feat: assign tickets within capacity"
git push -u origin modulo-1-4
```

Cada push a `modulo-1-4` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples y qué falla.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Nadie por encima de su capacidad.** Cientos de avisos a la vez llenan el equipo justo, ni uno más, y el mismo aviso repetido ocupa una sola plaza. Tests: `CapacityTest`. Lecciones 1 a 5.
  - **A mano, con la guía de la academia:** la sección «Las reglas del reparto» y las lecciones [3](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/synchronized-y-locks) y [5](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/compartir-menos).
- [ ] **Muchas llamadas lentas a la vez.** La avería general se reparte en segundos, sin pasar nunca del límite de llamadas y sin bloquear a quien consulta la carga. Tests: `SlowRoutesTest`. Lecciones 6 a 9.
  - **A mano, con la documentación oficial:** [hilos virtuales](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html) y [`Semaphore`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Semaphore.html) en Java.
- [ ] **Cuando la ruta no llega.** Una ruta que falla o no contesta no detiene el reparto, y al parar no queda ninguna llamada en marcha. Tests: `BrokenRoutesTest`. Lecciones 7 y 10.
  - **A mano, con la guía de la academia:** la sección «Plazos y paradas», para las reglas.
  - **A mano, con la documentación oficial:** [`Future`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Future.html) y [`ExecutorService`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html) en Java.
- [ ] **Tests propios del panel.** Parte 2. Están en el paquete `own` y comprueban las reglas del panel, también con varios hilos.
  - **A mano, con la guía de la academia:** la sección «Parte 2» y la [lección 15](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/probar-y-medir). La corrección solo ve que existen y pasan: si prueban algo lo compruebas tú, rompiendo el panel a propósito.
- [ ] **Panel del turno.** Parte 2. Cuenta bien con muchos hilos y no guarda más memoria por llevar meses encendido. Tests: `ShiftPanelTest`. Lecciones 4 y 14.
  - **Con un agente:** escribe él `ShiftPanel`, sin permiso para tocar tus tests ni los métodos que ya están declarados.

### Los compruebas tú

- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código.
  - **A mano, con la guía de la academia:** la sección «Parte 1: a mano». Preguntar un concepto sí vale.
- [ ] **Quita el cerrojo.** Has quitado la protección del reparto, has escrito en `assignment/NOTAS.md` qué esperabas y qué test lo ha detectado, y cuántas veces de diez. Después la has vuelto a poner.
  - **A mano, con la guía de la academia:** las lecciones [1](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/hilos) y [15](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/probar-y-medir).
- [ ] **Diagnostica un programa parado.** En `NOTAS.md` está el fragmento del volcado de `lab/Stuck.java` que lo demuestra, qué hilo espera a cuál y qué cambio lo evita. Lo has hecho y ahora termina.
  - **A mano, con la guía de la academia:** la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/deadlocks).
- [ ] **Diagnostica una fuga.** En `NOTAS.md` están tres líneas del log del recolector, los dos histogramas y qué se acumula en `lab/Leak.java`. Has puesto un límite y, en tres histogramas separados por medio minuto, `Leak$Session` deja de crecer.
  - **A mano, con la documentación oficial:** [diagnosticar fugas de memoria](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html) en Java.
- [ ] **Mide tu decisión.** Has repartido la misma avería de una en una y a la vez, tres veces cada forma, y `NOTAS.md` dice cuánto tarda cada una y por qué.
  - **A mano, con la guía de la academia:** la sección «Medir el reparto».
- [ ] **Revisa al agente.** Has leído el cambio entero, sabes qué datos comparten los hilos y qué los protege, y has apuntado qué corregiste y por qué.
  - **A mano, con la guía de la academia:** la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios), del módulo «Desarrollar con agentes».
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: qué pasa, paso a paso, cuando llegan 600 avisos, el límite son 40 llamadas y cinco no contestan nunca.
  - **A mano, con la guía de la academia:** repasa antes las lecciones [9](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/limitar-llamadas) y [10](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/cancelacion-y-plazos). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con su propio README en `assignment/`.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

Una sola copia de `Dispatcher` recibe peticiones de muchos hilos a la vez. Los nombres y los parámetros de sus métodos no cambian; lo de dentro es tuyo. Solo con lo que trae Java: no hace falta ninguna biblioteca.

### Las reglas del reparto

| Método | Qué hace |
| --- | --- |
| `assign(aviso)` | Pregunta la ruta de cada técnico y se lo da al que tarda menos **de los que tienen hueco**. Si empatan, al de `id` menor en orden alfabético. Si nadie tiene hueco, `Optional.empty()` |
| `assignAll(avisos)` | Reparte muchos, varios a la vez. Devuelve solo los que han encontrado técnico, en el orden en que llegaron |
| `release(idAviso)` | La visita ha terminado y el técnico recupera un hueco. Si nadie tiene ese aviso, no hace nada: repetirlo no da otro hueco |
| `load()` | Cuántos avisos lleva cada técnico, también los que llevan cero. Es una foto: no cambia después ni se puede usar para cambiar el reparto |

- Nadie pasa de su `capacity`, ni un instante.
- Un aviso ya repartido devuelve **el mismo** técnico, aunque llegue muchas veces a la vez, y ocupa una plaza.
- Un aviso que no encontró hueco se puede volver a intentar más tarde.
- A nadie se le dice que no hay sitio si todavía queda.

Mientras preguntas las rutas, otros hilos ocupan huecos. Decide en qué momento se mira si hay sitio.

### Plazos y paradas

El constructor recibe `maxCalls`, cuántas llamadas al servicio de rutas puede haber **en marcha** a la vez, y `routeTimeout`, cuánto se espera cada una.

- El límite es de todo el `Dispatcher`, no de cada aviso.
- El plazo cuenta desde que empieza la llamada. Esperar turno no gasta plazo: en una avería general, la mayoría espera.
- Si una ruta falla o no llega a tiempo, ese técnico va **detrás de todos los conocidos**, pero sigue siendo una opción. Mejor una visita lejana que ninguna.
- Una llamada que pasa de su plazo se para y deja su sitio a otra. `RouteService` se detiene cuando lo interrumpen. Mientras acaba de detenerse puede coincidir un instante con la siguiente: eso se admite.
- Si interrumpen a quien espera en `assign`, sale `InterruptedException`, no se reparte ese aviso y no queda ninguna llamada suya en marcha. Con `assignAll` pasa lo mismo, pero lo que ya se había repartido se queda repartido.
- `close()` para las llamadas en marcha y no deja a nadie esperando. Después de cerrar, el objeto ya no se usa.

### Medir el reparto

Escribe un `main` pequeño en `lab/` o en `src/test`. Necesita un `RouteService` de mentira que duerma 50 ms y devuelva un número, doce técnicos con sitio para todos y 100 avisos. Mide desde que empiezas hasta que tienes la lista:

1. Con un bucle que llama a `assign` uno por uno y `maxCalls` a 1.
2. Con `assignAll` y `maxCalls` a 40.

Antes de ejecutarlo, calcula cuánto debería tardar cada uno: son 1.200 llamadas de 50 ms. Si el resultado no se parece a tu cuenta, averigua por qué.

## Parte 2: con un agente

**El encargo:** «En la sala de atención al cliente hay una pantalla siempre encendida. Quiero que diga cuántos avisos ha terminado cada técnico en la última hora».

Con eso solo, un agente entregará algo que funciona en una demo. Estas son las reglas de `ShiftPanel`:

- `finished(idTécnico, cuándo)` apunta un aviso terminado. Lo llaman muchos hilos.
- `recent(ahora)` devuelve cuántos lleva cada técnico en la ventana que se dio al crearlo, en minutos enteros. Cuenta **por minutos**: con una hora, el minuto de `ahora` y los 59 anteriores.
- Lo que termina en un minuto posterior al de `ahora` no cuenta.
- Un aviso puede llegar con retraso. Cuenta en el minuto en que terminó, si todavía está en la ventana.
- Quien no ha terminado ninguno no sale.
- No se pierde ninguno y se puede leer mientras otros apuntan.
- La aplicación lleva meses encendida: la memoria **no crece con el número de avisos**, ni con los de un año ni con los de una hora con mucho trabajo.

Cómo hacerlo:

1. **Instrucciones.** Añade a tu `AGENTS.md`, en «Mi proyecto», cómo se ejecutan los tests de `assignment/` y qué exiges al código que usan varios hilos.
2. **Tests.** Escribe los tuyos en el paquete `own`, a partir de las reglas. Decide qué casos del borde importan y cómo compruebas que no se pierde ninguno. Míralos fallar.
3. **Construcción.** Encárgaselo al agente en una sesión limpia. Que te explique qué datos se comparten y qué los protege.
4. **Revisión.** Lee el cambio. Pregúntate qué queda guardado dentro de un mes. Después, rómpelo a propósito: si tus tests siguen en verde, faltan casos.

Los tests oficiales de esta parte no vienen en tu copia, para que pienses primero los tuyos. Están en la [rama del corrector](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader/1-4): míralos solo después.

## Qué no practica

**Varios servidores.** Aquí la carga está en la memoria de un proceso. Con dos copias, cada una creería tener los huecos libres: la decisión final tendría que tomarla la base de datos, como en el módulo 1.2. Lo que aprendes sobre llamadas lentas, límites y plazos vale igual.

Tampoco hay `CompletableFuture`, recolectores distintos de G1 ni Flight Recorder. Están en las lecciones porque te los encontrarás. El reparto es sencillo a propósito: mejorar las rutas es otro problema, y no es de concurrencia.

**Código de otros.** Aquí lo escribes todo tú, en Java sin Spring. Arreglar una aplicación ajena que se atasca, con sus volcados, sus grabaciones y sus pruebas de carga, se practica después, en el taller [La aplicación que se atasca](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/taller).

## Para tu portfolio

Escribe un `README.md` en `assignment/` con:

1. **El problema** en dos frases: por qué repartir de uno en uno es lento y por qué hacerlo todo a la vez es peor.
2. **Una demo** de un minuto: la avería general con unas rutas lentas, unas que fallan y otras que no contestan. Enseña la carga final.
3. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, qué protege el cerrojo y qué se queda fuera.
4. **El antes y el después medido,** con la máquina y las condiciones.
5. **Un diagnóstico:** cómo encontraste el programa parado o la fuga, con las líneas que lo demuestran.
6. **Cómo trabajaste con el agente:** qué entregó que parecía bien y no lo estaba.
7. **Hasta dónde llega:** un solo proceso, y qué cambiarías para tener dos. También qué venía dado: las clases vacías, los programas de `lab/` y los tests de corrección. El operador es un supuesto.

Usa solo datos inventados.

Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain concurrent assignment"
git switch main
git merge modulo-1-4
git push
```
