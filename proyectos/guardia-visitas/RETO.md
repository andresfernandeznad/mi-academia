# La biblioteca que se queda sin turno

Un programa pequeño presta los libros de una biblioteca. Ayer lo metieron en contenedores con prisa: no acaba de arrancar, pierde los préstamos y, cuando alguien pide un libro antiguo, deja de contestar a todo el mundo. Lo dejas funcionando y cuentas qué pasaba. Es el reto de «Observabilidad y despliegue»: otro problema, sin corrector y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes hacer un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

La bibliotecaria apunta los préstamos en un ordenador del mostrador. Cada vez que se cuelga, hay cola. Quien hizo el cambio está de vacaciones y ha dejado una nota: «en mi portátil iba». Llegar a un sistema pequeño, ajeno y roto, y dejarlo bien en una mañana, es un encargo muy corriente.

La biblioteca es un supuesto.

## Qué vas a aprender

- Si sabes averiguar por qué un contenedor no está bien, sin probar cosas al azar.
- Si distingues un programa que trabaja de uno que espera.
- Si dejas un sistema que se puede parar, actualizar y volver a levantar.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia` y [Docker](https://docs.docker.com/get-started/get-docker/) en marcha. Con [JDK 25](https://adoptium.net/temurin/releases/?version=25) vas más cómodo, pero no es obligatorio.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

En Windows, usa Git Bash. Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-2-3
mkdir -p retos/prestamos
cd retos/prestamos
```

Copia ahí los tres ficheros de la sección «El programa» y haz un *commit* antes de tocar nada. Después, `docker compose up -d --build --wait`.

**Las reglas del reto.** Sin lecciones, sin mirar tu proyecto de HelpDesk IA y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Arranca, y sano.** `docker compose up -d --build --wait` termina bien desde cero, y se puede prestar el libro 12. El README dice cada causa que has encontrado y **qué orden te la enseñó**.
  - **A mano, con la documentación oficial:** [`docker inspect`](https://docs.docker.com/reference/cli/docker/inspect/) y [servicios en Compose](https://docs.docker.com/reference/compose-file/services/).
- [ ] **No se pierde nada.** Los préstamos de hoy siguen ahí después de `docker compose down` y `up`, y «hoy» es el día de Madrid a cualquier hora.
  - **A mano, con la documentación oficial:** [volúmenes](https://docs.docker.com/engine/storage/volumes/) en Docker.
- [ ] **Un libro antiguo no deja a nadie sin turno.** Con seis personas pidiendo libros del 900 en adelante, ver los préstamos de hoy contesta en menos de medio segundo, y quien pide el libro antiguo recibe una respuesta en unos 2 segundos. **Antes** de arreglarlo has sacado la prueba de qué estaban haciendo los hilos, y está en el README.
  - **A mano, con la documentación oficial:** [`HttpRequest`](https://docs.oracle.com/en/java/javase/25/docs/api/java.net.http/java/net/http/HttpRequest.Builder.html) en Java.
- [ ] **Una imagen decente.** No es root, no lleva compilador, se para en menos de 5 segundos con un código que no es 137, y la memoria de Java depende del contenedor.
  - **A mano, con la documentación oficial:** [buenas prácticas](https://docs.docker.com/build/building/best-practices/) en Docker.
- [ ] **Nada que no deba verse.** Ni la contraseña en Git, ni los nombres de los lectores en los logs. Cuando el catálogo falla, el log dice por qué.
  - **A mano, con la guía de la academia:** la sección «El programa» de esta página.
- [ ] **El informe.** Media página para la bibliotecaria y el ayuntamiento: qué pasaba, desde cuándo, qué se ha cambiado y qué puede volver a pasar. Después abre «Cuántos problemas hay» y añade cuáles no viste.
  - **A mano, con la guía de la academia:** la sección «Cuántos problemas hay» de esta página, cuando tengas los demás.
- [ ] **Publicado y explicado.** La rama está en GitHub, con su README.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## El programa

`Loans.java` son dos programas en uno. Sin nada más, los préstamos. Con `catalog`, el catálogo del ayuntamiento, que dice el título de un libro. **El catálogo no es tuyo:** el método `title` no se toca, y los libros a partir del 900 tardan un minuto porque están en un sistema viejo.

- `GET /loans`: los préstamos de hoy.
- `POST /loans?member=ana&book=12`: presta un libro. `201` con su título. Si el catálogo no contesta, `503`, y el préstamo no se apunta.
- `GET /health`: `ok`.

`Loans.java`:

```java
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.Executors;

/** The loans of a library. "java Loans.java catalog" runs the catalogue, which belongs to somebody else. */
public class Loans {
  static final HttpClient http = HttpClient.newHttpClient();
  static final Path file = Path.of(System.getenv().getOrDefault("DATA", "data"), "loans.txt");
  static final String catalog = System.getenv().getOrDefault("CATALOG_URL", "http://localhost:9001");

  public static void main(String[] args) throws Exception {
    boolean isCatalog = args.length > 0 && args[0].equals("catalog");
    HttpServer server = HttpServer.create(new InetSocketAddress(isCatalog ? 9001 : 9000), 0);
    server.setExecutor(Executors.newFixedThreadPool(4));
    if (isCatalog) {
      server.createContext("/title", Loans::title);
    } else {
      Files.createDirectories(file.getParent());
      server.createContext("/health", exchange -> answer(exchange, 200, "ok"));
      server.createContext("/loans", Loans::loans);
    }
    Runtime.getRuntime().addShutdownHook(new Thread(() -> {
      server.stop(5);
      System.out.println("adiós");
    }));
    server.start();
    System.out.println("listo");
  }

  /** GET: the loans of today. POST /loans?member=ana&book=12: lends a book. */
  static void loans(HttpExchange exchange) throws IOException {
    String today = LocalDate.now().toString();
    if (exchange.getRequestMethod().equals("GET")) {
      List<String> all = Files.exists(file) ? Files.readAllLines(file) : List.of();
      answer(exchange, 200, String.join("\n", all.stream().filter(line -> line.startsWith(today)).toList()));
      return;
    }
    String query = exchange.getRequestURI().getQuery();
    System.out.println("préstamo " + query);
    String book = query.replaceAll(".*book=(\\d+).*", "$1");
    try {
      String title = http.send(HttpRequest.newBuilder(URI.create(catalog + "/title?book=" + book)).build(), BodyHandlers.ofString()).body();
      Files.writeString(file, today + " " + query + " " + title + "\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);
      answer(exchange, 201, title);
    } catch (Exception e) {
      System.out.println("error");
      answer(exchange, 500, "error");
    }
  }

  /** The titles. Those of the books from 900 on are in an old system, which takes a minute. */
  static void title(HttpExchange exchange) throws IOException {
    int book = Integer.parseInt(exchange.getRequestURI().getQuery().replaceAll(".*book=", ""));
    if (book >= 900) {
      try {
        Thread.sleep(60_000);
      } catch (InterruptedException e) {
        return;
      }
    }
    answer(exchange, 200, "Libro " + book);
  }

  static void answer(HttpExchange exchange, int status, String text) throws IOException {
    byte[] body = text.getBytes();
    exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
    if (body.length > 0) exchange.getResponseBody().write(body);
    exchange.close();
  }
}
```

`Dockerfile`:

```dockerfile
FROM eclipse-temurin:25-jdk
WORKDIR /app
COPY . .
RUN javac Loans.java
ENTRYPOINT java -Xmx512m Loans
```

`compose.yaml`:

```yaml
services:
  loans:
    build: .
    environment:
      CATALOG_URL: http://localhost:9001
      DATA: /data
      ADMIN_PASSWORD: biblioteca2026
    ports: ["9000:9000"]
    depends_on: [catalog]
    mem_limit: 256m
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/health"]
      interval: 3s
  catalog:
    build: .
    command: catalog
```

Para provocar el atasco:

```bash
for n in 1 2 3 4 5 6; do curl -s -X POST "localhost:9000/loans?member=ana&book=95$n" & done
sleep 1; time curl -s localhost:9000/loans
```

## Cuántos problemas hay

<details>
<summary>Ábrelo cuando creas que están todos</summary>

Son doce, contando los que solo se ven el día malo:

1. Con `ENTRYPOINT` sin corchetes, `command: catalog` se ignora: el segundo contenedor también es el de los préstamos.
2. Por lo mismo, hay un intérprete en medio de la señal de parar.
3. `CATALOG_URL` apunta a `localhost`, que es el propio contenedor.
4. El `healthcheck` usa `curl`, y esa imagen no lo tiene.
5. Java puede usar 512 MB en un contenedor de 256.
6. `/data` no es un volumen.
7. «Hoy» es el de la zona del sistema, que en el contenedor es UTC.
8. La llamada al catálogo no tiene plazo.
9. Solo hay cuatro hilos, y los de los libros antiguos se quedan con todos.
10. La contraseña está escrita en `compose.yaml`.
11. El log escribe quién se lleva cada libro, y del fallo solo dice «error».
12. Es root, lleva el JDK entero, copia todo lo que haya en la carpeta y publica el puerto a toda la red.

</details>

## Qué no comprueba

El pipeline, las métricas, las trazas, los cambios de tablas ni la dirección pública. Tampoco la parte con agente: aquí todo va a mano.

## Para tu portfolio

En `retos/prestamos/README.md`: la lista de causas con la orden que te enseñó cada una, el volcado de hilos del atasco recortado a lo que importa, los tiempos de antes y después, el informe y **qué te costó sin ayuda**. Di que la biblioteca es un supuesto.

Desde la raíz del repositorio:

```bash
git add retos/prestamos
git commit -m "fix: keep the library open when the catalogue is slow"
git push -u origin reto-2-3
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
