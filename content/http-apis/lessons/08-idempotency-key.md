---
id: idempotency-key
title: "Idempotency-Key: reintentar un POST"
minutes: 8
sources:
  - https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
  - https://www.rfc-editor.org/rfc/rfc9110.html
---
## Por qué importa

Un cliente crea un ticket desde el tren. El servidor lo guarda, pero la respuesta se pierde en un túnel. La app reintenta y ahora hay dos tickets iguales. En un cobro, el mismo fallo cuesta dinero.

## Idea central

`POST` no es idempotente, así que el cliente genera una clave única por **operación** y la repite en cada reintento:

```http
POST /tickets
Idempotency-Key: "8e03978e-40d5-43e8-bc93-6894a57f9324"
```

El servidor recuerda la clave junto con el resultado:

| Situación | Respuesta |
| --- | --- |
| Clave nueva | Procesa y guarda el resultado |
| Clave ya completada | Devuelve el resultado guardado, sin repetir el trabajo |
| Misma clave, petición original en curso | 409 |
| Misma clave, contenido distinto | 422 |
| Falta la clave y es obligatoria | 400 |

Para detectar el contenido distinto se guarda una **huella** (un hash) de la petición. Las claves caducan, y el plazo se documenta.

La pieza clave es una **restricción `UNIQUE`** sobre el cliente y la clave. Guarda la clave y el ticket en la **misma transacción**: o existen los dos o ninguno.

La cabecera todavía es un **borrador del IETF**, no un estándar, aunque varias pasarelas de pago ya usan ese nombre. Documenta tu comportamiento sin dar por hecho que el cliente lo conoce.

## Error típico

Comprobar si la clave existe y, si no, insertarla en un segundo paso. Dos reintentos simultáneos pasan la comprobación a la vez y crean dos tickets. Deja que decida la base de datos: inserta primero y trata el error de clave duplicada.

Las IA suelen generar una clave nueva **dentro** del bucle de reintentos. Cada intento parece una operación distinta y la protección no sirve de nada.

## Fuentes

- [IETF draft: The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/)
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
