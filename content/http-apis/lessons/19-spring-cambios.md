---
id: spring-cambios
title: "Guía de Spring Boot 4: cambios parciales y simultáneos"
minutes: 10
sources:
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestbody.html
  - https://github.com/FasterXML/jackson-databind/blob/3.x/src/main/java/tools/jackson/databind/JsonNode.java
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html
outside:
  open: "La carpeta guia-spring, en tu editor, y una terminal (en Windows, Git Bash)."
  how: "A mano, siguiendo esta guía y sin pedir código a una IA. Después, el reto con la documentación oficial. Unos 40 minutos."
  learn: "A cambiar solo una parte de un recurso y a que dos peticiones simultáneas no se pisen."
---
## Por qué importa

Alguien añade una nota a un corte mientras otra persona la borra. Hay dos preguntas: qué ha pedido cada una exactamente y qué pasa si llegan en el mismo instante. Sin base de datos, las dos las responde tu código.

## Idea central

**A mano, con la guía de la academia.** Añade `String note` al final de `Outage` y, en `schedule`, pásale `null`. Ahora, el cambio parcial:

```java
// OutageController.java
@PatchMapping("/{id}")
Outage change(@PathVariable String id, @RequestBody JsonNode changes) {
    if (!changes.isObject()) throw new InvalidOutageException("body");
    JsonNode note = changes.get("note");
    if (note == null) return find(id);
    if (note.isNull()) return service.changeNote(id, null);
    if (!note.isString()) throw new InvalidOutageException("note");
    return service.changeNote(id, note.stringValue());
}
```

Importa `tools.jackson.databind.JsonNode`. Una IA suele proponer `com.fasterxml.jackson.databind`: es el paquete de Jackson 2, y Spring Boot 4 usa Jackson 3.

| El cliente envía | `get("note")` | Significa |
| --- | --- | --- |
| `{}` | `null` de Java | No lo toques |
| `{"note": null}` | Un nodo con `isNull()` | Bórralo |
| `{"note": "Aviso enviado"}` | Un nodo con `isString()` | Cámbialo |

Un `JsonNode` no lleva anotaciones, así que **`@Valid` no comprueba nada aquí**: lo haces tú, empezando por que el cuerpo sea un objeto y no una lista. Crea `InvalidOutageException` con un campo `field` y tradúcela en `ApiErrors`:

```java
// ApiErrors.java
@ExceptionHandler
ProblemDetail handle(InvalidOutageException exception) {
    var problem = ProblemDetail.forStatusAndDetail(
            HttpStatus.UNPROCESSABLE_CONTENT, "Hay un dato que no vale");
    problem.setProperty("field", exception.field());
    return problem;
}
```

`setProperty` añade al error los datos que pida tu contrato. Falta guardar:

```java
// OutageService.java
Outage changeNote(String id, String note) {
    return outages.compute(id, (key, current) -> {
        if (current == null) throw new OutageNotFoundException(id);
        return new Outage(id, current.town(), current.date(), note);
    });
}
```

`compute` lee, decide y guarda **en una sola operación**: otra petición sobre la misma clave espera. Si lanzas una excepción dentro, no cambia nada. La regla es: **todo lo que decidas según el valor actual va dentro**. Y guarda juntos los datos que cambian juntos, en un solo `record`: con dos mapas, pueden desajustarse.

Reinicia, crea un corte y pruébalo con su clave:

```bash
curl -i -X PATCH -H "Content-Type: application/merge-patch+json" \
  -d '{"note": "Aviso enviado"}' localhost:8080/outages/LA-CLAVE
```

**A mano, con la documentación oficial.** Vuelve a tu `409` del reto anterior. Si buscas un corte igual y después haces `put`, dos envíos simultáneos pasan los dos. Guarda el municipio y la fecha como clave de un segundo mapa y deja que decida `putIfAbsent`: busca en [`ConcurrentHashMap`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html) qué devuelve si la clave ya existía.

## Error típico

Hacer `get`, comprobar y después `put`. Probando solo, nunca falla. Cambiar `HashMap` por `ConcurrentHashMap` no lo arregla, aunque una IA lo dé por resuelto: cada paso es seguro, pero el conjunto no.

Tampoco metas dentro de `compute` nada lento, como un envío de correo: haces esperar a otras peticiones. Ni toques ahí el mismo mapa: el cambio puede perderse o fallar con `Recursive update`.

Recuerda el límite: esto protege a **una** instancia de la aplicación. Con varias decide la base de datos, con `UNIQUE` o comprobando la versión, como en las lecciones 6 y 8.

## Fuentes

- [Spring Framework: @RequestBody](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestbody.html)
- [Jackson 3: JsonNode](https://github.com/FasterXML/jackson-databind/blob/3.x/src/main/java/tools/jackson/databind/JsonNode.java)
- [Java 25: ConcurrentHashMap](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)
