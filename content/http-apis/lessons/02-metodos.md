---
id: metodos
title: "Métodos: seguros e idempotentes"
minutes: 7
sources:
  - https://www.rfc-editor.org/rfc/rfc9110.html
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods
---
## Por qué importa

Un usuario pulsa «Cerrar ticket», se corta la red y la app no sabe si la orden llegó. ¿Puede repetirla sin miedo? La respuesta depende del método que elegiste al diseñar el endpoint.

## Idea central

Dos propiedades deciden qué puede hacer un cliente con cada método:

- **Seguro:** el cliente solo pide leer. No solicita ningún cambio.
- **Idempotente:** repetir la misma petición tiene el **mismo efecto previsto en el servidor** que hacerla una vez.

| Método | Seguro | Idempotente | Uso habitual |
| --- | --- | --- | --- |
| `GET` | Sí | Sí | Leer un recurso |
| `PUT` | No | Sí | Crear o reemplazar en una URL conocida |
| `DELETE` | No | Sí | Borrar |
| `POST` | No | No | Crear en una colección, ejecutar un proceso |
| `PATCH` | No | No garantizado | Modificar una parte |

Idempotente **no significa que la respuesta sea igual**. El primer `DELETE /tickets/42` puede devolver 204 y el segundo 404: el efecto es el mismo, porque el ticket no existe.

La consecuencia práctica es que un cliente puede reintentar solo una petición idempotente si falla la conexión. Con un `POST` no debería hacerlo, salvo que tenga otra forma de saber que es seguro (lección 8).

## Error típico

Cambiar datos con un `GET`, como `GET /tickets/42/close`. Los buscadores, las precargas del navegador y los reintentos automáticos asumen que un `GET` no cambia nada, así que pueden cerrar tickets sin que nadie lo pida.

Las IA suelen marcar `DELETE` como «no idempotente» porque la segunda llamada devuelve 404. Confunden la respuesta con el efecto.

## Fuentes

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: HTTP request methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods)
