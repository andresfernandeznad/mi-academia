---
id: anatomia-peticion
title: "Anatomía de una petición y negociación de contenido"
minutes: 8
sources:
  - https://www.rfc-editor.org/rfc/rfc9110.html
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation
---
## Por qué importa

Un cliente dice que «la API de tickets devuelve 415» y otro que «devuelve 406». Los dos errores hablan de formatos, pero en sentidos contrarios. Si sabes leer el mensaje HTTP en crudo, sabes de quién es el fallo sin abrir el código.

## Idea central

Una petición lleva **método**, **destino**, **cabeceras** y, a veces, **contenido**. La respuesta lleva un **código de estado**, cabeceras y contenido:

```http
POST /tickets HTTP/1.1
Host: api.helpdesk.example
Content-Type: application/json
Accept: application/json

{"title": "Printer offline"}
```

Dos cabeceras se confunden a menudo:

- `Content-Type` describe **lo que envías**. Si el servidor no admite ese formato, responde **415**.
- `Accept` pide **lo que quieres recibir**. Si el servidor no puede producirlo, puede responder **406**.

Elegir la representación según `Accept` o `Accept-Language` se llama **negociación de contenido**. Cuando la respuesta depende de una cabecera de la petición, el servidor lo indica con `Vary: Accept-Language`, para que una caché no entregue la versión en inglés a quien la pidió en español.

HTTP **no tiene estado**: cada petición se entiende por sí sola. Por eso puedes repartir el tráfico entre varias instancias sin que importe cuál atendió la petición anterior.

## Error típico

Guardar en la memoria del servidor algo que la siguiente petición necesita, como el filtro elegido o el paso de un asistente. Funciona con una instancia y falla de forma intermitente con dos.

Las IA suelen generar clientes que envían JSON sin `Content-Type: application/json`. El servidor recibe otro tipo por defecto y responde 415, aunque el cuerpo sea correcto.

## Fuentes

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)
- [MDN: Content negotiation](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation)
