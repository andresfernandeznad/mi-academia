# La aplicación que se atasca

Una aplicación de envíos que funciona en la demo y se cae los lunes. Siete averías sin causa, dos cambios y las mismas herramientas que usarías en producción. Es el taller de «Concurrencia y JVM»: en el proyecto escribes concurrencia desde cero; aquí arreglas la de otros.

**Se hace en el ordenador, no en la app.** Es independiente del proyecto del módulo: otra carpeta, `taller-jvm/`, y otra rama. No hace falta Docker ni base de datos.

## Para qué sirve

Cuarenta tiendas pequeñas envían sus paquetes con esta aplicación: pone la etiqueta, compara el precio de tres transportistas, avisa al cliente y enseña por dónde va el paquete. Con una tienda va de maravilla. Con cuarenta a la vez se repiten etiquetas, los precios no salen y cada tres días hay que reiniciarla.

La empresa es un supuesto y los datos son inventados. Las averías son las que se encuentran en servicios Java de cualquier empresa.

## Qué vas a aprender

- Saber qué está haciendo una aplicación parada, lenta o sin memoria, con las herramientas del JDK.
- Reproducir con un test un fallo que solo ocurre con mucha gente a la vez.
- Configurar trabajo en segundo plano que no se pierde, no llena la memoria y dice cuándo falla.
- Medir con carga antes y después de un cambio, y decidir con los números.

## Qué necesitas

- Haber terminado el [proyecto del módulo](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/proyecto) o tener soltura con ejecutores, límites y plazos. De Spring, lo del módulo [Spring Boot y persistencia](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia).
- Tu repositorio `helpdesk-ia`, [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `jcmd` y `jfr` vienen con el JDK.
- [Eclipse Memory Analyzer](https://eclipse.dev/mat/) o [VisualVM](https://visualvm.github.io/), gratis, para una de las averías.
- Entre 18 y 22 horas, en varios días. Cada avería cabe en una tarde.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Trae el punto de partida a `main` y crea tu rama,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- taller-jvm .github/workflows/taller-jvm.yml
git add -A
git commit -m "chore: add concurrency workshop starting point"
git push
git switch -c taller-jvm
```

Si Git dice que `base` ya existe, sigue con la línea siguiente. Si dice que no hay nada que guardar, tu repositorio ya traía el taller: sigue.

**2. Arranca a los transportistas de mentira,** que se quedan en su terminal. Con `curl` puedes hacer que fallen o que tarden: al principio del fichero están las órdenes.

```bash
cd taller-jvm
java lab/Partners.java
```

**3. Arranca la aplicación** en otra terminal, también en `taller-jvm`, y pruébala:

```bash
mvn spring-boot:run
```

```bash
curl -X POST localhost:8080/parcels -H "Content-Type: application/json" -H "X-User: marta" \
  -d '{"customer": "Ana", "phone": "600000001", "address": "Calle Mayor 1, Lugo"}'
curl "localhost:8080/quotes?zip=27001&grams=500"
```

**4. Para ponerla bajo carga** está `lab/LoadTest.java`: dirección, personas a la vez y segundos. `{n}` es un número distinto en cada petición. Cuenta aparte las respuestas **incompletas**, que te harán falta después del cambio 1.

```bash
java lab/LoadTest.java "http://localhost:8080/quotes?zip={n}&grams=500" 5 10
```

**5. Sube tu trabajo** con `git push -u origin taller-jvm`. GitHub ejecuta tests que no están en tu copia y la app te enseña qué objetivos pasan. No los busques: contienen la pista de cada fallo.

No cambies de nombre ni de sitio la clase `ParcelsApplication`, las rutas ni los campos del JSON. Lo demás es tuyo.

**Qué haces a mano.** Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces.
- **A mano, con la guía de la academia:** escribes tú, con la lección o la sección indicada.
- **Con un agente:** lo encargas y después lo compruebas.

Si usas un agente como tutor, no le pegues una avería para que encuentre la causa: es justo lo que se aprende aquí.

## Objetivos

### Los comprueban los tests

- [ ] **Dos paquetes con la misma etiqueta.** Avería 1. Lo comprueba `LabelTest`.
  - **A mano, con la guía de la academia:** la lección [Atómicos y colecciones concurrentes](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/atomicos-y-colecciones).
- [ ] **Los precios no salen nunca.** Avería 2, sin preguntar más de prisa a los transportistas. Lo comprueba `QuoteLoadTest`.
  - **A mano, con la guía de la academia:** la lección [Parada y sin interbloqueo](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/leer-un-volcado).
- [ ] **El panel que no se mueve.** Avería 3. Lo comprueba `TrackingTest`.
  - **A mano, con la guía de la academia:** la lección [Trabajo en segundo plano con Spring](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/trabajo-en-segundo-plano).
- [ ] **Marta, en su día libre.** Avería 4. Lo comprueba `AuditTest`.
  - **A mano, con la guía de la academia:** la lección [Lo que se pierde al cambiar de hilo](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/contexto-entre-hilos).
- [ ] **El fichero de los lunes.** Avería 5, la primera mitad. Lo comprueba `BatchTest`.
  - **A mano, con la guía de la academia:** las lecciones [Trabajo en segundo plano con Spring](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/trabajo-en-segundo-plano) y [Poner un límite y frenar](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/limitar-llamadas).
- [ ] **Avisos que se pierden sin dejar rastro.** Avería 5, la segunda mitad. Lo comprueba `FailedNoticeTest`.
  - **A mano, con la guía de la academia:** las mismas dos lecciones de «Marta, en su día libre» y «El panel que no se mueve».
- [ ] **Al cien por cien.** Avería 6. Lo comprueba `AddressSearchTest`.
  - **A mano, con la guía de la academia:** la lección [El procesador al 100 %](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/procesador-al-maximo).
- [ ] **Cada tres días hay que reiniciarla.** Avería 7. Lo comprueba `QuoteCacheTest`.
  - **A mano, con la guía de la academia:** la lección [Leer un volcado de memoria](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/volcado-del-heap).
- [ ] **Un precio aunque falte uno.** Cambio 1. Lo comprueba `MissingCarrierTest`.
  - **A mano, con la guía de la academia:** las lecciones [Plazos, cancelación e interrupciones](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/cancelacion-y-plazos) y [Leer CompletableFuture](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/leer-completablefuture).
- [ ] **Apagar sin perder avisos.** Cambio 2. Lo comprueba `ShutdownTest`.
  - **A mano, con la documentación oficial:** [Graceful Shutdown](https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html).

### Los compruebas tú

- [ ] **Un diagnóstico por avería.** En `DIAGNOSTICO.md`, para cada una de las siete: cómo la has reproducido, la prueba guardada, la causa y el arreglo que has descartado.
  - **A mano, con la guía de la academia:** la sección «Las averías» de esta guía, que dice qué prueba se guarda en cada una.
- [ ] **Un test tuyo para las averías 1, 2 y 4.** Los has visto fallar antes del arreglo y vuelven a fallar si lo deshaces.
  - **A mano, con la guía de la academia:** la lección [Probar y medir código concurrente](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/probar-y-medir).
- [ ] **El test que falla a veces.** `NoticeTest` falla de vez en cuando, y alguien propone subir el `sleep` a un segundo. Déjalo en cien ejecuciones seguidas en verde, sin ningún `sleep` en el test y más rápido que ahora.
  - **A mano, con la guía de la academia:** la lección [Probar y medir código concurrente](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/probar-y-medir).
- [ ] **¿Activamos los hilos virtuales?** La sección «La pregunta del jefe» de esta guía: una tabla con medidas y una decisión.
  - **A mano, con la guía de la academia:** las lecciones [Medir un servicio con carga](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/medir-con-carga) e [Hilos virtuales](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/hilos-virtuales).
- [ ] **Revisa un cambio de otra persona.** `revision/cambio.diff` pasa los tests. Escribe tus comentarios antes de abrir la lista de «La revisión».
  - **A mano, con la guía de la academia:** la lección [Revisar un cambio que no has escrito](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios).
- [ ] **Explica el cambio.** Un pull request de `taller-jvm` a `main` con lo que pide «Para tu portfolio». Antes, pide a un agente que lo revise buscando solo problemas de concurrencia, y contesta a cada comentario: arreglado, o por qué no.
  - **A mano, con la guía de la academia:** la lección [Entregar un pull request fácil de revisar](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/entregar-pull-request).

## El orden

Las averías 1, 2 y 3 en ese orden, de la más fácil de ver a la más callada. Después, el cambio 1, que se apoya en la 2. Luego las averías 4, 5, 6 y 7 y el cambio 2. La pregunta del jefe y la revisión, al final.

**Haz la avería 7 antes de arreglar nada en los precios** si quieres ver el volcado tal como estaba. O guárdalo el primer día: se hace en diez minutos.

## Las averías

Llegan como las escribe la gente. Ninguna dice la causa, y a veces se equivocan al suponerla.

Trabaja siempre igual: reproducir, **guardar la prueba antes de tocar nada**, una hipótesis, el arreglo y volver a medir. La prueba es lo que enseñarías a quien no te cree.

1. **«Han llegado dos paquetes con la misma etiqueta.** Y el contador de envíos del panel da menos de los que hay.» `POST /parcels` y `GET /stats`. **Prueba:** un test que lo demuestre.
2. **«A media mañana los precios se quedan pensando y ya no salen más hasta que reiniciamos.** El resto de la aplicación va bien. Con una sola tienda no pasa.» `GET /quotes`, con `LoadTest` y veinte personas. **Prueba:** tres volcados de hilos, separados unos segundos, con la línea que se repite.
3. **«Desde el martes, el panel de seguimiento está congelado.** No hay ningún error en el log de hoy.» `GET /parcels/{label}`, campo `tracking`. El martes, el transportista tuvo diez minutos malos: `curl -X POST "localhost:9393/lab?tracking=500"`. **Prueba:** el estado del hilo que debería estar trabajando.
4. **«En el registro sale que Marta dio de alta envíos en su día libre.** Y los avisos de las demás salen a nombre de cualquiera.» `GET /audit`. Las llamadas de otros programas llegan sin la cabecera `X-User`. **Prueba:** la lista de entradas equivocadas, con el hilo que las escribió. El registro no lo guarda: añade un momento una línea de log en `AuditLog`.
5. **«Los lunes, la tienda grande sube su fichero y la aplicación se muere. Y otros días hay clientes a los que nunca les llegó el aviso, y en el log no pone nada.»** `POST /parcels/batch`. Este fichero tiene 20.000 líneas; arranca la aplicación con 256 megas para verlo pronto:

   ```bash
   for i in $(seq 20000); do echo "Ana;600000001;Calle Mayor $i, Lugo"; done > target/lunes.txt
   mvn spring-boot:run -Dspring-boot.run.jvmArguments=-Xmx256m
   curl -X POST localhost:8080/parcels/batch -H "Content-Type: text/plain" --data-binary @target/lunes.txt
   ```

   **Prueba:** qué ocupa la memoria, con `jcmd <pid> GC.class_histogram`.
6. **«El servidor está al 100 % desde ayer y nadie ha desplegado nada.** Será por el fichero del lunes.» Una clienta buscó «avenida de la constitucion numero cuarenta y tres bajo derecha #». `GET /parcels?address=…`. **Prueba:** una grabación de Flight Recorder y el método que sale primero.
7. **«Cada tres días hay que reiniciarla porque va lentísima.** Ya le hemos dado el doble de memoria y ahora aguanta seis.» Deja `LoadTest` pidiendo precios un minuto, con la aplicación a `-Xmx256m` y cinco personas. **Prueba:** un volcado de memoria y el camino que sujeta los objetos.

Cómo tiene que quedar:

- **Las etiquetas** no se repiten ni se saltan números, con el mismo formato. Los contadores cuadran.
- **Los precios** salen para treinta tiendas a la vez, sin más de **ocho preguntas simultáneas** a los transportistas, que es lo que admite el contrato.
- **El panel** sigue aunque el transportista falle un rato, y un envío que él no conoce no estropea el seguimiento de los demás.
- **El registro** apunta cada alta a quien la hizo, o a `sistema` si la petición llega sin usuario. El aviso que sale después va a nombre de quien dio de alta el envío.
- **Un fichero de 20.000 líneas** se acepta con un 202, sin esperar a que salgan los avisos. Con los avisos pendientes, la memoria no crece más de 60 megas. Cuando no cabe otro fichero, la respuesta es un **503** con `Retry-After` y **no se da de alta ninguno** de sus envíos. En la cola cabe un fichero entero, no tres.
- **Un aviso que no sale** deja el envío con `notice` a `FAILED`, y en el log un error con su etiqueta y el mismo `requestId` que la petición que lo dio de alta. Ese identificador ya se escribe entre corchetes en cada línea.
- **Una búsqueda** acepta y rechaza lo mismo que ahora, en menos de un segundo, escriban lo que escriban.
- **El mismo precio,** para el mismo código postal y el mismo peso, se pregunta una vez cada diez minutos. Lo guardado tiene un tope, pregunten lo que pregunten.

Más memoria, más hilos y reiniciar por las noches no cuentan como arreglo.

**Los tests no lo comprueban todo.** Que los precios guardados tienen un tope y caducan, y que la numeración vuelve a 1 cada día, lo demuestras tú, con un test.

## Los cambios

**1. Un precio aunque falte uno.** Si un transportista no contesta, la tienda recibe los demás:

- la respuesta llega en menos de 2,9 segundos, y lleva un campo nuevo, `missing`, con los nombres de los que faltan. Si no falta nadie, es una lista vacía;
- lo que se ha dejado de esperar no sigue ocupando una de las ocho preguntas;
- una respuesta incompleta no se guarda diez minutos.

Se prueba con `curl -X POST "localhost:9393/lab?carrier=verde&delay=8000"`.

**2. Apagar sin perder avisos.** En cada despliegue se pierden avisos. Al apagar, la aplicación termina los que ya había aceptado, con un límite razonable: nunca más de 20 segundos. Escribe en `DIAGNOSTICO.md` qué pasa con los que no quepan en ese tiempo, y qué haría falta para no perder ninguno nunca.

## La pregunta del jefe

«He leído que con `spring.threads.virtual.enabled=true` va todo más rápido. ¿Lo ponemos?»

Con las averías arregladas, mide con `LoadTest` los precios y otra ruta que no llame a nadie, con 20 y con 300 personas, sin esa propiedad y con ella. Haz cada medida dos veces.

Mira también las **incompletas**: desde el cambio 1, una respuesta sin todos los precios es un 200, y contestar deprisa que no hay precio no es ir más rápido. Compara las buenas por segundo con lo máximo que permiten ocho preguntas a la vez de 120 ms. Los percentiles son solo de las buenas: con muchas incompletas, un p95 mejor no dice nada.

Después, comprueba qué ha pasado con el límite de avisos pendientes y cuántos se envían a la vez: busca en la [documentación de Spring Boot](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html) qué ejecutor se usa en cada caso.

En `DIAGNOSTICO.md`: la tabla, una decisión de media página y qué límites habría que poner si la respuesta es sí.

## La revisión

Una compañera pide que revises `revision/cambio.diff`. Los tests pasan y con diez envíos va bien. Para cada problema: qué línea, qué pasará con cuarenta tiendas y qué propones.

<details>
<summary>Ábrelo solo cuando hayas escrito tus comentarios</summary>

1. **`lines.add` dentro de `parallelStream().forEach`.** Varios hilos escriben en un `ArrayList`: se pierden líneas, aparecen nulos o salta una excepción. Con diez envíos no se ve. Mejor `map(…).toList()`.
2. **`synchronized` con llamadas a otra empresa dentro.** Mientras una tienda calcula el resumen, las otras treinta y nueve esperan en fila. Con 2.000 envíos son minutos, sin plazo.
3. **`SimpleDateFormat` compartido.** No admite varios hilos. `today` está protegido, pero `dayOf` usa el mismo objeto sin el cerrojo: fechas mezcladas de vez en cuando. `DateTimeFormatter` sí se puede compartir.
4. **Se traga la interrupción.** Devuelve `"?"` y nadie se entera de que se ha pedido parar. Hay que volver a marcar el hilo con `Thread.currentThread().interrupt()` y terminar.

Otras cosas que valen la pena decir: `parallelStream` usa un grupo de hilos común a toda la aplicación, así que estas esperas frenan a otros; un solo envío que falle tira el resumen entero; la fecha es la del servidor y la etiqueta usa UTC; y el seguimiento ya lo tiene cada envío, así que quizá no haya que preguntar nada.

</details>

## Para tu portfolio

Un pull request en tu repositorio con:

- un **informe de incidencia** de una página para dos averías: qué se veía, qué prueba lo demostró, la causa, el arreglo y la medida de después;
- la tabla de los precios con 20 y 300 personas, antes y después;
- tu decisión sobre los hilos virtuales, con los números.

**Para contarlo en dos minutos:** «Heredé un servicio que se atascaba cada lunes. En lugar de darle más memoria y más hilos, saqué volcados, encontré qué retenía a cada uno y lo reproduje con un test. Lo que más me enseñó fue…». Termina tú la frase con una de las averías.
