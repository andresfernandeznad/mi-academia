---
id: put-o-patch
title: "PUT o PATCH: actualizar sin perder datos"
minutes: 7
sources:
  - https://www.rfc-editor.org/rfc/rfc9110.html
  - https://www.rfc-editor.org/rfc/rfc5789.html
  - https://www.rfc-editor.org/rfc/rfc7396.html
---
## Por qué importa

El móvil envía `PUT /tickets/42` solo con el título nuevo. El servidor guarda lo recibido y el ticket pierde la persona asignada. El fallo no está en el código, sino en el método elegido.

## Idea central

- **PUT reemplaza** el estado del recurso por el que envías. Lo que no envías deja de estar.
- **PATCH aplica un cambio** descrito en el cuerpo. El formato de ese cuerpo lo indica `Content-Type`.

El formato más sencillo es **JSON Merge Patch**:

```http
PATCH /tickets/42
Content-Type: application/merge-patch+json

{"title": "Printer offline", "assignee": null}
```

Sus reglas son tres:

1. Un campo con valor se añade o se reemplaza.
2. Un campo con `null` **se borra**.
3. Un campo ausente no se toca.

Tiene dos límites: no permite guardar un `null` explícito y **las listas se reemplazan enteras**. Para añadir una etiqueta, envías todas o creas un recurso (`POST /tickets/42/tags`).

El servidor debe aplicar un PATCH de forma **atómica**: o entran todos los cambios o ninguno. Y PATCH no es idempotente por definición, aunque un merge patch como el del ejemplo sí deja el mismo resultado si lo repites.

## Error típico

Recibir el PATCH en un `record` con campos que pueden ser `null`. Al deserializar, «ausente» y «`null`» acaban siendo lo mismo, y no sabes si el cliente quería borrar el dato o no lo mencionó. Lee el cuerpo como `JsonNode` y usa `has("assignee")` para distinguirlos. En Spring Boot 4 se importa de `tools.jackson.databind`; si ves `com.fasterxml.jackson.databind`, el ejemplo es de Jackson 2.

Es justo el código que suele proponer una IA: `if (request.assignee() != null) ...`. Compila, pasa la prueba del caso feliz y hace imposible quitar a la persona asignada.

## Fuentes

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [RFC 5789: PATCH Method for HTTP](https://www.rfc-editor.org/rfc/rfc5789.html)
- [RFC 7396: JSON Merge Patch](https://www.rfc-editor.org/rfc/rfc7396.html)
