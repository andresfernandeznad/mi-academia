---
id: spring-servicio
title: "Guía de Spring Boot 2: crear recursos y separar capas"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html
  - https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html
outside:
  open: "La carpeta guia-spring de la lección anterior, en tu editor, y una terminal (en Windows, Git Bash)."
  how: "A mano, siguiendo esta guía y sin pedir código a una IA. Después, el reto con la documentación oficial. Unos 30 minutos."
  learn: "A recibir datos, guardarlos en memoria y entender quién crea tus objetos y cuántas peticiones los comparten."
---
## Por qué importa

Si el controlador lee la petición, decide y guarda, cada cambio toca todo. Y en el proyecto varias personas avisan a la vez: necesitas saber qué objetos comparten sus peticiones antes de guardar nada.

## Idea central

**A mano, con la guía de la academia.** Separa dos trabajos: el **controlador** traduce HTTP y el **servicio** contiene las reglas, sin saber nada de HTTP.

```java
// OutageService.java
@Service
class OutageService {
    private final Map<String, Outage> outages = new ConcurrentHashMap<>();

    Outage schedule(String town, LocalDate date) {
        var outage = new Outage(UUID.randomUUID().toString(), town, date);
        outages.put(outage.id(), outage);
        return outage;
    }

    Optional<Outage> find(String id) {
        return Optional.ofNullable(outages.get(id));
    }
}
```

`@Service` convierte la clase en un **bean**: un objeto que crea y guarda Spring. El controlador no hace `new`; lo pide en su constructor y Spring se lo entrega. Eso es la **inyección de dependencias**.

Crea `record NewOutage(String town, LocalDate date)` para lo que llega y cambia el interior del controlador por esto. La clase y sus dos anotaciones se quedan; `findAll` ya no hace falta:

```java
// OutageController.java
private final OutageService service;

OutageController(OutageService service) {
    this.service = service;
}

@PostMapping
ResponseEntity<Outage> schedule(@RequestBody NewOutage request) {
    var outage = service.schedule(request.town(), request.date());
    return ResponseEntity.created(URI.create("/outages/" + outage.id())).body(outage);
}
```

- `@RequestBody` convierte el JSON en tu objeto.
- `ResponseEntity` te deja elegir código y cabeceras. `created` pone `201` y `Location`.

Para la aplicación, arráncala de nuevo y pruébala. Hazlo tras cada cambio: no se recarga sola.

```bash
curl -i -H "Content-Type: application/json" \
  -d '{"town": "Villar", "date": "2099-03-01"}' localhost:8080/outages
```

**Hay un solo servicio para todas las peticiones.** Por defecto, cada bean se crea una vez, y el servidor atiende peticiones en varios hilos. Por eso el mapa es un `ConcurrentHashMap` y no un `HashMap`.

**A mano, con la documentación oficial.** Añade `GET /outages/{id}` con [`@PathVariable`](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html#mvc-ann-requestmapping-uri-templates). Si el corte no existe, responde `404` con `ResponseEntity`.

## Error típico

Guardar datos de una petición en un campo del controlador o del servicio, como `private String currentTown`. Funciona cuando pruebas solo; con dos personas a la vez, una ve los datos de la otra.

Y un matiz que las IA pasan por alto: `ConcurrentHashMap` protege **cada operación**, no dos seguidas. Entre `get` y `put` puede colarse otra petición. Lo resolverás en la cuarta parte de la guía.

## Fuentes

- [Spring Boot: Spring Beans and Dependency Injection](https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html)
- [Spring Framework: Bean Scopes](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html)
- [Spring Framework: ResponseEntity](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html)
