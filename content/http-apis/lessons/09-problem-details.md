---
id: problem-details
title: "Errores útiles con Problem Details"
minutes: 7
sources:
  - https://www.rfc-editor.org/rfc/rfc9457.html
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html
---
## Por qué importa

Un endpoint devuelve `{"error": "..."}`, otro `{"message": "..."}` y un tercero una página HTML. En Angular acabas con tres formas de enseñar un error, y soporte recibe capturas que dicen «Ha ocurrido un problema».

## Idea central

**RFC 9457** define un formato común para los errores, con su propio tipo de contenido:

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{
  "type": "https://helpdesk.example/problems/ticket-archived",
  "title": "El ticket está archivado",
  "status": 409,
  "detail": "El ticket 42 se archivó el 3 de marzo.",
  "ticketId": "42"
}
```

- `type` es una URI que identifica **la clase de problema**. Es lo que debe mirar el código del cliente.
- `title` y `detail` son **para personas**. No los analices desde el código: el texto puede cambiar.
- Puedes añadir campos propios, como `ticketId` o una lista `errors` con los fallos de un formulario. El cliente debe ignorar los que no conozca.

Spring lo trae hecho con `ProblemDetail`:

```java
@ExceptionHandler
ProblemDetail handle(TicketArchivedException exception) {
    var problem = ProblemDetail.forStatusAndDetail(
            HttpStatus.CONFLICT, exception.getMessage());
    problem.setType(URI.create("https://helpdesk.example/problems/ticket-archived"));
    problem.setProperty("ticketId", exception.ticketId());
    return problem;
}
```

Para que también los errores del propio Spring salgan así, extiende `ResponseEntityExceptionHandler` en tu `@ControllerAdvice`.

## Error típico

Poner en `detail` el mensaje de cualquier excepción. Con una `SQLException` publicas nombres de tablas y consultas. Solo son seguros los mensajes que has escrito tú para el usuario; para lo inesperado, devuelve un 500 genérico y deja el detalle en los logs.

Las IA suelen inventar una clase `ErrorResponse` con `timestamp`, `message` y `path` en cada proyecto. Ya existe un estándar y Spring lo implementa: pide que use `ProblemDetail`.

## Fuentes

- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html)
- [Spring Framework: Error Responses](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html)
