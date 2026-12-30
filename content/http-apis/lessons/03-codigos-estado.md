---
id: codigos-estado
title: "Códigos de estado: elegir el correcto"
minutes: 8
sources:
  - https://www.rfc-editor.org/rfc/rfc9110.html
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
  - https://www.rfc-editor.org/rfc/rfc9205.html
---
## Por qué importa

El panel de errores de HelpDesk IA está en verde, pero los usuarios no pueden crear tickets. La API responde `200 OK` con `{"success": false}`. Métricas, cachés y clientes se fían del código, y el código está mintiendo.

## Idea central

La primera cifra dice quién tiene que actuar: **2xx** ha ido bien, **3xx** hay que mirar en otro sitio o usar la copia guardada, **4xx** el cliente debe cambiar algo y **5xx** ha fallado el servidor.

| Código | Cuándo |
| --- | --- |
| 201 | Se ha creado un recurso; indica su URL en `Location` |
| 202 | Aceptado, pero sin terminar (lección 12) |
| 204 | Correcto y sin contenido que devolver |
| 400 | La petición está mal formada |
| 401 | Faltan credenciales válidas |
| 403 | Se entiende quién eres, pero no se permite |
| 404 | No existe, o no quieres revelar que existe |
| 409 | Choca con el estado actual del recurso |
| 422 | La sintaxis es correcta, pero el contenido no se puede procesar |
| 503 | No disponible por ahora; puede llevar `Retry-After` |

No necesitas un código distinto para cada error de negocio. Usa el más aplicable y pon el detalle en el cuerpo (lección 9). Un cliente que no conoce un código debe tratarlo como el genérico de su clase: un 499, como un 400.

## Error típico

Confundir 401 con 403. **401** significa «no sé quién eres» y obliga a enviar la cabecera `WWW-Authenticate`. **403** significa «no te lo permito», y repetir con las mismas credenciales no sirve.

Las IA suelen envolver todo en un `try/catch` que devuelve 500. Así, un dato mal escrito por el usuario parece una avería tuya, dispara alertas y provoca reintentos que nunca van a funcionar.

## Fuentes

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [RFC 9205: Building Protocols with HTTP](https://www.rfc-editor.org/rfc/rfc9205.html)
