# Cita previa sin colas dobles

Una API pequeña para reservar una hora en una oficina municipal, en la que dos personas nunca se quedan con la misma. Es el reto de «HTTP y APIs a fondo»: otro problema, sin contrato, sin tests preparados y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes decidir un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

Un ayuntamiento da cita para el padrón por teléfono. Con la web nueva, dos vecinos se presentan a la misma hora, y quien tiene mala cobertura pulsa «Reservar» varias veces y ocupa varias horas sin saberlo. El ayuntamiento quiere que cada hora sea de una sola persona y que repetir un envío no tenga consecuencias.

El ayuntamiento es un supuesto.

## Qué vas a aprender

- Si sabes diseñar un contrato desde cero, con sus errores.
- Si sabes resolver dos peticiones simultáneas y demostrarlo con un test.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con el proyecto de HTTP terminado.
- Git, el JDK 25 y Maven, como en ese proyecto.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-1-1
mkdir -p retos/cita-previa/src/main/java retos/cita-previa/src/test/java
cp backend/pom.xml retos/cita-previa/
cd retos/cita-previa
```

En el `pom.xml` copiado, cambia el `artifactId` por `cita-previa`. Los datos van en memoria, como en el proyecto.

**Las reglas del reto.** Sin lecciones, sin mirar tu código de la API de avisos y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Contrato antes que código.** `openapi.yaml` describe reservar, consultar y anular una cita, con cada respuesta posible y el formato de los errores.
  - **A mano, con la guía de la academia:** la sección «Las reglas» de esta página. Los códigos de estado los eliges tú.
  - **A mano, con la documentación oficial:** [rutas](https://learn.openapis.org/specification/paths.html), [parámetros](https://learn.openapis.org/specification/parameters.html), [cuerpos](https://learn.openapis.org/specification/content.html) y [componentes](https://learn.openapis.org/specification/components.html) en OpenAPI.
- [ ] **Reservar, consultar y anular.** Funciona como dice tu contrato. Anular libera la hora, y anular dos veces no es un problema para quien llama.
  - **A mano, con la documentación oficial:** [controladores](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html) y [validación](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html) en Spring MVC, [tests con MockMvcTester](https://docs.spring.io/spring-framework/reference/testing/mockmvc/assertj.html) y [métodos idempotentes](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods).
- [ ] **Errores que se entienden.** Una hora ocupada, una hora que no existe, un dato que falta y una clave que falta o que llega con otros datos se distinguen por el código y por el cuerpo, con el formato estándar.
  - **A mano, con la documentación oficial:** [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) y [respuestas de error](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html) en Spring MVC.
- [ ] **Una hora, una persona.** Un test lanza 20 reservas a la vez para la misma hora, con 20 personas distintas: una se acepta y 19 se rechazan. Comprueba que el test sirve: separa a propósito la comprobación y el guardado con una espera de 50 ms, mira cómo falla y deshazlo.
  - **A mano, con la guía de la academia:** la sección «Lanzar peticiones a la vez» de esta página.
  - **A mano, con la documentación oficial:** [`ExecutorService`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html) y [`ConcurrentHashMap`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html).
- [ ] **Repetir no reserva dos veces.** Otro test envía la misma reserva cinco veces a la vez con la misma clave: hay una sola cita y las cinco respuestas dan el mismo identificador.
  - **A mano, con la guía de la academia:** la regla 5 de «Las reglas», en esta página.
  - **A mano, con la documentación oficial:** [leer una cabecera](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestheader.html) en Spring MVC.
- [ ] **Publicado y explicado.** La rama está en GitHub y el README del reto cuenta qué pasa cuando dos personas pulsan a la vez.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Las reglas

1. Hay citas de lunes a viernes, de 9:00 a 13:45, cada 15 minutos. Otra hora no existe. No tengas en cuenta festivos ni fechas pasadas.
2. Para reservar hacen falta el día, la hora y un nombre.
3. Una hora ocupada no se puede reservar hasta que se anula.
4. Al reservar se obtiene un identificador para consultar y anular. Quien no lo tiene no puede ver la cita.
5. Quien reserva envía una clave única en la cabecera `Idempotency-Key`. La misma clave con los mismos datos devuelve la misma cita. Sin clave, o con la misma clave y otros datos, es un error. Qué pasa si se repite la clave de una cita anulada lo decides tú, y lo dice el contrato.
6. Sin usuarios, sin pantallas y sin base de datos.

## Lanzar peticiones a la vez

No es lo que se evalúa, así que va dado. `atOnce` llama `times` veces a lo que le pases, sin que ninguna empiece antes de que estén todas listas, y devuelve los resultados:

```java
static <T> List<T> atOnce(int times, IntFunction<T> call) throws Exception {
    var ready = new CyclicBarrier(times);
    try (var threads = Executors.newFixedThreadPool(times)) {
        var results = new ArrayList<Future<T>>();
        for (int i = 0; i < times; i++) {
            int number = i;
            results.add(threads.submit(() -> {
                ready.await();
                return call.apply(number);
            }));
        }
        var values = new ArrayList<T>();
        for (var result : results) values.add(result.get());
        return values;
    }
}
```

Está en `java.util.concurrent`, salvo `IntFunction` (`java.util.function`), `List` y `ArrayList` (`java.util`). Aunque salgan a la vez, el fallo puede no aparecer casi nunca: por eso el objetivo pide provocarlo.

## Qué no comprueba

La caché, los cambios parciales, la paginación, el consumo de otras API, las operaciones largas ni las versiones de HTTP. Para eso está el repaso diario, y las usarás en los módulos siguientes.

## Para tu portfolio

Escribe un `README.md` en `retos/cita-previa` con el problema en dos frases, una demo con `curl`, cómo evitas la doble reserva y qué alternativa descartaste, y **qué hiciste sin ayuda y qué tuviste que buscar**. Di que los datos viven en memoria y se pierden al reiniciar. Usa solo nombres inventados.

Desde la raíz del repositorio:

```bash
git add retos/cita-previa
git commit -m "feat: add the appointments challenge"
git push -u origin reto-1-1
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
