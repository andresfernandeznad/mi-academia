---
id: spring-por-que-4xx
title: "Por qué Spring responde eso"
minutes: 9
sources:
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/logging.html
  - https://docs.spring.io/spring-boot/reference/features/logging.html
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/exceptionhandlers.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Haz que el registro diga la causa de los 400 y usa la tabla para situar cada aviso en su paso."
  learn: "A saber qué pieza de Spring ha contestado antes de tocar el código."
  workshop: true
---
## Por qué importa

Tu método tiene un punto de ruptura y no se detiene nunca. Aun así, la respuesta es un 400. Alguien ha contestado por ti, y hay que saber quién.

## Idea central

Antes de tu método, Spring da varios pasos. Cada uno puede responder en tu lugar:

| Paso | Si falla | Excepción |
| --- | --- | --- |
| 1. Filtros | lo que decida el filtro: 401, 403… | |
| 2. Buscar la ruta | 404 | `NoResourceFoundException` |
| 3. ¿Ese método? | 405 | `HttpRequestMethodNotSupportedException` |
| 4. ¿Entiendo ese `Content-Type`? | 415 | `HttpMediaTypeNotSupportedException` |
| 5. ¿Puedo dar lo que pide `Accept`? | 406 | `HttpMediaTypeNotAcceptableException` |
| 6. Convertir el cuerpo en tu objeto | 400 | `HttpMessageNotReadableException` |
| 7. Convertir parámetros | 400 | `MethodArgumentTypeMismatchException` |
| 8. `@Valid` | 400 | `MethodArgumentNotValidException` |
| 9. **Tu método** | lo que tú digas, o 500 | |

Los pasos 6, 7 y 8 siguen el orden de los parámetros de tu método. Un **404** puede ser del paso 2 o del 9: «no existe esa ruta» o «no existe ese pedido». El cuerpo suele distinguirlos.

**Haz que lo cuente.** Spring sabe la causa; solo hay que pedírsela. Si tu clase de errores extiende `ResponseEntityExceptionHandler`, como en la guía de Spring, Spring ya no escribe nada en el registro cuando resuelve estos errores. Recupéralo en `application.properties`:

```properties
spring.mvc.log-resolved-exception=true
```

Y aparece la línea que faltaba:

```
WARN … Resolved [… HttpMessageNotReadableException: JSON parse error: Cannot deserialize
value of type `java.time.LocalDate` from String "mañana" …]
```

Esa causa también sabe **qué campo** era. Al sobrescribir `handleHttpMessageNotReadable`, mira `exception.getCause()`. Si es un `DatabindException` (de `tools.jackson.databind`), `getPath().getLast().getPropertyName()` da el nombre del campo. Si el JSON está cortado no hay campo, así que comprueba que `getPath()` no esté vacío. Devuelve el nombre, no el mensaje: el mensaje enseña tus clases.

Para ver el recorrido completo, en tu máquina:

```properties
logging.level.org.springframework.web=DEBUG
```

Dirá a qué método ha asignado la ruta, qué ha leído y qué responde. No lo dejes en producción. Y `spring.mvc.log-request-details`, que añade parámetros y cabeceras, menos todavía: escribe datos personales y credenciales.

**¿Dónde pongo el punto de ruptura?** Si tu método no se ejecuta, en tu `@RestControllerAdvice`. Si tampoco llega ahí, en la excepción: los editores permiten detenerse cuando se lanza un tipo concreto.

Un **500** es distinto: nadie lo esperaba. La traza está en el registro, y la línea que importa es la primera de **tu** paquete.

## Error típico

Cambiar el controlador cuando el controlador no ha llegado a ejecutarse. Mira primero en qué paso se ha quedado.

Las IA arreglan un 415 o un 400 haciendo que el método acepte `String` o `Map` y convirtiendo a mano. El error desaparece y pierdes la validación, el contrato y la causa.

## Fuentes

- [Spring MVC: registro](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/logging.html)
- [Spring Boot: registro](https://docs.spring.io/spring-boot/reference/features/logging.html)
- [Spring MVC: excepciones](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/exceptionhandlers.html)
