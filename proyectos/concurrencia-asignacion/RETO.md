# Comprobar las webs de 300 tiendas

Un programa de consola que mira si responden muchas webs a la vez, sin molestar a los servidores y sin quedarse colgado. Es el reto de «Concurrencia y JVM»: otro problema, sin tests preparados y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes decidir un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

Una agencia mantiene las webs de 300 tiendas. Cada mañana, alguien abre unas cuantas para ver si funcionan. El programa que hizo un becario las mira de una en una y tarda 25 minutos. Si una no contesta, se queda ahí parado hasta que alguien lo nota.

La agencia quiere el resultado en menos de un minuto y poder pararlo a mitad sin perder lo que ya ha mirado.

La agencia es un supuesto. No compruebes webs de otros: el reto trae un servidor de mentira.

## Qué vas a aprender

- Si sabes hacer muchas esperas a la vez con un límite y un plazo.
- Si sabes cerrar un programa sin dejar trabajo a medias.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con el proyecto de este módulo terminado, y JDK 25.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

En Windows, usa Git Bash. Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-1-4
mkdir -p retos/comprobador/src/main/java/dev/miacademia/checker
mkdir -p retos/comprobador/src/test/java/dev/miacademia/checker
cp assignment/pom.xml retos/comprobador/pom.xml
```

Copia también el servidor de mentira de la sección «El servidor de mentira». Trabaja solo en `retos/comprobador`.

**Las reglas del reto.** Sin lecciones, sin mirar tu código del reparto y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Trescientas en menos de un minuto.** El programa comprueba las 300 direcciones del servidor de mentira y escribe cuántas van bien, cuántas dan error y cuántas no contestan: 270, 20 y 10.
  - **A mano, con la guía de la academia:** la sección «Las normas» de esta página.
  - **A mano, con la documentación oficial:** [hilos virtuales](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html) y [`HttpClient`](https://docs.oracle.com/en/java/javase/25/docs/api/java.net.http/java/net/http/HttpClient.html) en Java.
- [ ] **Nunca más de diez a la vez.** El servidor de mentira escribe el máximo que ha visto, y no pasa de 10.
  - **A mano, con la documentación oficial:** [`Semaphore`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Semaphore.html) en Java.
- [ ] **Se puede parar.** Un límite de tiempo para todo el trabajo: al cumplirse, el programa enseña lo que ya sabe, dice cuántas quedan sin mirar y termina en menos de dos segundos. Lo has probado con cinco segundos.
  - **A mano, con la documentación oficial:** [`ExecutorService`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html) y [`Future`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Future.html) en Java.
- [ ] **Un test que lo demuestra.** Un test lanza muchos resultados a la vez contra la clase que los cuenta y comprueba que no falta ninguno. Lo has visto fallar quitando la protección.
  - **A mano, con la documentación oficial:** [`CountDownLatch`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CountDownLatch.html) en Java y los [plazos de JUnit](https://docs.junit.org/6.1.3/writing-tests/timeouts.html).
- [ ] **Encuentra dónde espera.** Has sacado un volcado con el programa en marcha y el README dice, con tres líneas del volcado, a qué esperan la mayoría de los hilos.
  - **A mano, con la documentación oficial:** [`jcmd`](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html) y [cómo ver los hilos virtuales](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html) en Java.
- [ ] **Publicado y explicado.** La rama está en GitHub y el README del reto dice qué datos comparten los hilos, qué los protege y cuánto debería tardar según tu cuenta.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Las normas

1. Las direcciones van de `http://localhost:8099/1` a `http://localhost:8099/300`.
2. Una web va **bien** si responde `200`. Con otro código da **error**. Si tarda más de dos segundos, **no contesta**.
3. Como mucho, diez peticiones en marcha a la vez.
4. Los contadores cuadran siempre: bien, error, no contesta y sin mirar suman 300.
5. Al terminar no queda ningún hilo ni ninguna petición en marcha.

## El servidor de mentira

No es lo que se evalúa, así que va dado. Guárdalo como `retos/comprobador/FakeShops.java` y arráncalo en otra terminal con `java FakeShops.java`. Cada vez que bate su récord, escribe cuántas peticiones tiene a la vez.

```java
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

public class FakeShops {
    public static void main(String[] args) throws Exception {
        var now = new AtomicInteger();
        var max = new AtomicInteger();
        var server = HttpServer.create(new InetSocketAddress("localhost", 8099), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/", exchange -> {
            int running = now.incrementAndGet();
            if (running > max.getAndAccumulate(running, Math::max)) System.out.println("Máximo a la vez: " + running);
            int shop = Integer.parseInt(exchange.getRequestURI().getPath().substring(1));
            try {
                Thread.sleep(shop % 30 == 0 ? 3_000 : 400);
                now.decrementAndGet();
                exchange.sendResponseHeaders(shop % 15 == 1 ? 500 : 200, -1);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                exchange.close();
            }
        });
        server.start();
        System.out.println("300 tiendas en http://localhost:8099");
    }
}
```

Una petición que tú abandonas sigue unos instantes en el servidor, así que con las que no contestan el máximo puede pasar un poco de 10. Para comprobar el límite, mira solo las 29 primeras, que contestan todas.

## Qué no comprueba

El reparto por capacidad, las fugas de memoria ni la parte con agente: aquí todo va a mano. Tampoco un límite de ritmo, como «diez por segundo».

## Para tu portfolio

Escribe un `README.md` en `retos/comprobador` con el problema en dos frases, cómo demuestras cada norma y **qué hiciste sin ayuda y qué tuviste que buscar**. Di que las tiendas son inventadas.

Desde la raíz del repositorio:

```bash
git add retos/comprobador
git commit -m "feat: add the shop checker challenge"
git push -u origin reto-1-4
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
