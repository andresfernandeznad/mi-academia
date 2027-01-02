---
id: etag-condicionales
title: "ETag y peticiones condicionales"
minutes: 8
sources:
  - https://www.rfc-editor.org/rfc/rfc9110.html
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests
  - https://www.rfc-editor.org/rfc/rfc6585.html
---
## Por qué importa

Ana y Luis abren el mismo ticket. Ana cambia la prioridad y guarda. Luis, que aún ve la versión antigua, cambia el título y guarda después. El cambio de Ana desaparece y nadie recibe un error.

## Idea central

Un **ETag** es un identificador de la versión de una representación. El servidor lo envía y el cliente lo devuelve en una petición **condicional**. Sirve para dos cosas distintas.

**1. No descargar lo que ya tienes.** El cliente pregunta «¿ha cambiado?»:

```http
GET /tickets/42
If-None-Match: "7"
```

Si no ha cambiado, la respuesta es **304 Not Modified**, sin cuerpo.

**2. No pisar cambios ajenos.** El cliente dice «guarda solo si sigue en la versión 7»:

```http
PUT /tickets/42
If-Match: "7"
```

Si otra persona lo modificó, la respuesta es **412 Precondition Failed**. El cliente recarga, enseña el conflicto y decide. Es **bloqueo optimista**: nadie bloquea el ticket mientras lo edita, y el conflicto se detecta al guardar.

Si quieres que sea obligatorio, responde **428 Precondition Required** cuando falte `If-Match`.

Un ETag va entre comillas: `"7"`. Si empieza por `W/` es **débil** y no sirve para `If-Match`, que exige que la versión sea exactamente la misma.

Un buen origen para el ETag es la columna de versión de la fila, la misma que usa `@Version` en JPA.

## Error típico

Leer la versión, compararla en Java y guardar después en otro paso. Entre la comparación y el guardado puede colarse otra escritura. La comprobación tiene que ser atómica, por ejemplo `UPDATE ... WHERE id = ? AND version = ?`, y mirar cuántas filas cambiaron.

Las IA suelen usar `If-None-Match` donde toca `If-Match`. Recuerda: **None-Match para leer, Match para escribir**.

## Fuentes

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: HTTP conditional requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests)
- [RFC 6585: Additional HTTP Status Codes](https://www.rfc-editor.org/rfc/rfc6585.html)
