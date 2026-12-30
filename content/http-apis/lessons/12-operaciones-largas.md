---
id: operaciones-largas
title: "Operaciones largas: 202 y SSE"
minutes: 9
sources:
  - https://www.rfc-editor.org/rfc/rfc9110.html
  - https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-async.html
---
## Por qué importa

Resumir una conversación de 80 mensajes con un modelo de IA tarda 30 segundos. Si el navegador espera una respuesta normal, el usuario ve una rueda girando, recarga la página y lanza el trabajo otra vez.

## Idea central

**Opción 1: aceptar y consultar.** El servidor responde enseguida con **202 Accepted** y dice dónde mirar:

```http
HTTP/1.1 202 Accepted
Location: /summary-jobs/9
Retry-After: 2
```

El cliente pide `GET /summary-jobs/9` hasta que el estado sea `done` o `failed`. 202 **no promete que vaya a salir bien**, así que el recurso debe poder contar también el fallo. Sirve para exportaciones, importaciones y todo lo que siga aunque el usuario cierre la pestaña.

**Opción 2: enviar según se genera.** Con **Server-Sent Events** (SSE) el servidor mantiene abierta una respuesta `text/event-stream` y manda mensajes de texto separados por una línea en blanco:

```http
event: chunk
data: El cliente no puede

event: chunk
data: conectarse a la VPN
```

Es el efecto de «la IA está escribiendo». En Spring MVC devuelves un `SseEmitter` o un `Flux`, que es lo que entrega Spring AI en streaming. En el navegador, `EventSource` lo lee y se reconecta solo si se corta.

SSE va **en un solo sentido**, del servidor al cliente. Si los dos lados tienen que hablar a la vez, como en un chat entre personas, existe **WebSocket**, que verás en el módulo «Más allá de REST».

## Error típico

Lanzar el trabajo en un hilo, responder 202 y no guardar nada. Si el servidor se reinicia, el trabajo desaparece y el cliente consulta para siempre. Guarda el trabajo antes de responder.

Con SSE, las IA suelen olvidar tres cosas: cerrar el emisor cuando hay un error, cerrar el `EventSource` al terminar (si no, se reconecta y repite la petición) y que sin HTTP/2 el navegador solo admite unas **6 conexiones por dominio** entre todas las pestañas.

## Fuentes

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [Spring Framework: Asynchronous Requests](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-async.html)
