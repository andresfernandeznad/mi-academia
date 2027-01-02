---
id: spring-validar-errores
title: "Guía de Spring Boot 3: validar y responder errores"
minutes: 10
sources:
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html
  - https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/mvc/method/annotation/ResponseEntityExceptionHandler.html
outside:
  open: "La carpeta guia-spring, en tu editor, y una terminal (en Windows, Git Bash)."
  how: "A mano, siguiendo esta guía y sin pedir código a una IA. Después, el reto con la documentación oficial. Unos 30 minutos."
  learn: "A rechazar datos incorrectos y a decidir en un solo sitio cómo responde tu API a cada error."
---
## Por qué importa

Ahora mismo puedes programar un corte sin municipio y con fecha de ayer. Y cada `404` escrito a mano en un controlador es un formato más que el frontend tendrá que aprender.

## Idea central

**A mano, con la guía de la academia.** Declara las reglas en el objeto que recibes y pide que se comprueben con `@Valid`:

```java
// NewOutage.java
public record NewOutage(@NotBlank String town, @NotNull @Future LocalDate date) {}

// OutageController.java
ResponseEntity<Outage> schedule(@Valid @RequestBody NewOutage request) {
```

Las anotaciones vienen de `jakarta.validation.constraints`. Hay más, como [`@Size`](https://docs.spring.io/spring-framework/reference/core/validation/beanvalidation.html) para la longitud o `@Pattern` para el formato. Reinicia y envía `{"town": " "}`: la respuesta es `400` y tu método **no llega a ejecutarse**.

Para tus propias reglas, lanza una excepción con significado desde el código y tradúcela a HTTP en un solo lugar:

```java
// OutageNotFoundException.java
class OutageNotFoundException extends RuntimeException {
    OutageNotFoundException(String id) {
        super("No hay ningún corte con la clave " + id);
    }
}

// ApiErrors.java
@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {

    @ExceptionHandler
    ProblemDetail handle(OutageNotFoundException exception) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, exception.getMessage());
    }
}
```

El controlador queda en una línea:

```java
@GetMapping("/{id}")
Outage find(@PathVariable String id) {
    return service.find(id).orElseThrow(() -> new OutageNotFoundException(id));
}
```

- `@RestControllerAdvice` se aplica a **todos** los controladores.
- `@ExceptionHandler` elige el método por el tipo de la excepción.
- `ResponseEntityExceptionHandler` hace que los errores del propio Spring, como un JSON mal escrito, también salgan como `application/problem+json`. A cambio, Spring deja de escribir su causa en el registro. Recupérala ya, en `application.properties`: `spring.mvc.log-resolved-exception=true`. Qué te dirá está en [Por qué Spring responde eso](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-por-que-4xx).

Reinicia, repite la petición sin municipio y compárala con la de antes. Verás `"detail": "Invalid request content."`: el formato ya es el estándar, pero **no dice qué campo falla**. La clase que has extendido tiene un método por cada error de Spring, y puedes sobrescribir el que necesites:

| Qué ha pasado | Método |
| --- | --- |
| El JSON se lee, pero `@Valid` lo rechaza | `handleMethodArgumentNotValid`. Los campos están en `getBindingResult().getFieldErrors()` de la excepción |
| El JSON no se puede convertir en tu objeto | `handleHttpMessageNotReadable` |

Spring responde `400` a los dos casos. El contrato del proyecto los separa: `400` si no se puede leer y `422` si se lee, pero un dato no vale. Cambiarlo y nombrar los campos es trabajo tuyo allí.

**La conversión va antes que la validación.** Envía `"date": "mal"`: no es una fecha, así que falla antes de llegar a `@Valid`. Con un valor que no está en un `enum` pasa lo mismo. Si tienes que decir qué campo falla, recíbelo como `String` y compruébalo tú.

**A mano, con la documentación oficial.** No puede haber dos cortes el mismo día en el mismo municipio: responde `409` con una excepción tuya. Consulta [Error Responses](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html).

## Error típico

Olvidar `@Valid`. Las anotaciones siguen ahí, el código parece correcto y nadie las comprueba. Solo lo descubres enviando datos malos.

Las IA suelen añadir un `@ExceptionHandler(Exception.class)` que devuelve `exception.getMessage()`. Enseña detalles internos y, si además olvida fijar el código, responde `200` a un fallo. Trata por separado lo que conoces.

## Fuentes

- [Spring Framework: Validation](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html)
- [Spring Framework: Error Responses](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html)
- [Spring Framework: ResponseEntityExceptionHandler](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/mvc/method/annotation/ResponseEntityExceptionHandler.html)
