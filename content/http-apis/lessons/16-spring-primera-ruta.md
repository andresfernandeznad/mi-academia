---
id: spring-primera-ruta
title: "Guía de Spring Boot 1: tu primera ruta"
minutes: 8
sources:
  - https://docs.spring.io/spring-boot/tutorial/first-application/index.html
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html
outside:
  open: "Una terminal (en Windows, Git Bash) y tu editor, en el ordenador. Necesitas Git, JDK 25 y Maven."
  how: "A mano, siguiendo esta guía y sin pedir código a una IA. Después, el reto con la documentación oficial. Unos 25 minutos."
  learn: "A arrancar una aplicación Spring Boot y a saber qué método tuyo atiende cada petición."
---
## Por qué importa

El proyecto de este módulo te pide programar una API a mano. Estas cinco lecciones te dan lo justo de Spring Boot para empezarlo sabiendo qué hace cada pieza, en lugar de copiar anotaciones. Usan otro problema, los **cortes programados** del operador, para no resolverte el proyecto.

## Idea central

**A mano, con la guía de la academia.** `mvn -version` debe decir `Java version: 25`; si no, mira [qué necesitas instalar](https://andresfernandeznad.github.io/mi-academia/m/http-apis/proyecto). Trabaja en una copia de usar y tirar, no en tu repositorio:

```bash
git clone https://github.com/andresfernandeznad/helpdesk-ia-base guia-spring
cd guia-spring/backend
mvn spring-boot:run
```

Cuando veas `Started HelpDeskApplication`, hay un servidor en el puerto 8080. Lo ha arrancado `SpringApplication.run`. `@SpringBootApplication` hace dos cosas que conviene conocer:

- **Autoconfiguración:** mira qué dependencias tienes y prepara lo habitual. Como está Spring MVC, arranca un servidor web.
- **Búsqueda de componentes:** registra tus clases anotadas, pero solo las de **su paquete y los de dentro**.

Para el servidor con `Ctrl+C`. Crea el paquete `dev.miacademia.helpdesk.outages` y, en él, dos ficheros:

```java
// Outage.java
public record Outage(String id, String town, LocalDate date) {}

// OutageController.java
@RestController
@RequestMapping("/outages")
class OutageController {

    @GetMapping
    List<Outage> findAll() {
        return List.of(new Outage("1", "Villar", LocalDate.of(2027, 3, 1)));
    }
}
```

Tu editor te ofrecerá los `import`; los de Spring empiezan por `org.springframework`. Arranca de nuevo y, en otra terminal:

```bash
curl -i localhost:8080/outages
```

Ha pasado esto: Spring busca un método para `GET /outages`, lo llama y, por ser un `@RestController`, convierte lo que devuelve en JSON. Prueba también `curl -i -X POST localhost:8080/outages`: responde `405` con `Allow: GET`, sin que hayas escrito nada.

**A mano, con la documentación oficial.** Haz que `/outages?town=Villar` filtre por municipio y que sin `town` salgan todos. Busca [`@RequestParam`](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestparam.html) y cómo hacerlo opcional.

## Error típico

Crear el controlador fuera del paquete de la aplicación, por ejemplo en `dev.miacademia.outages`. Compila, arranca sin errores y responde `404`, porque Spring nunca lo ha visto.

Ante ese 404, una IA suele proponer añadir `@ComponentScan`. Funciona, pero tapa la causa: basta con mover la clase.

## Fuentes

- [Spring Boot: Developing Your First Application](https://docs.spring.io/spring-boot/tutorial/first-application/index.html)
- [Spring Framework: Mapping Requests](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html)
