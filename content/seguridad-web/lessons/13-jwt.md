---
id: jwt
title: "JWT: cuándo sí y cuándo no"
minutes: 8
sources:
  - https://www.rfc-editor.org/rfc/rfc7519.html
  - https://www.rfc-editor.org/rfc/rfc8725.html
  - https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html
---
## Por qué importa

«Para una API hacen falta JWT» se repite tanto que mucha gente los pone sin necesitarlos. Después llega la pregunta incómoda: han robado un portátil, ¿cómo echamos a esa persona ahora mismo? Con un JWT, la respuesta suele ser «cuando caduque».

## Idea central

Un JWT es un texto con tres partes separadas por puntos: cabecera, **contenido** y **firma**.

```json
{ "iss": "https://accounts.example", "sub": "luis-84", "aud": "agenda-api", "exp": 1772355600 }
```

Las dos primeras están en Base64, que **no es cifrado**: cualquiera las lee. La firma garantiza que nadie las ha cambiado y quién lo emitió. Así que no pongas dentro nada que no pueda leer quien lo lleva.

**Lo que se gana:** quien lo recibe puede comprobarlo solo, sin preguntar a nadie. Es útil cuando quien emite y quien comprueba son **distintos**: un proveedor de identidad y varias APIs, o dos empresas.

**Lo que se pierde:** no hay una ficha que borrar. Lo que dice fue verdad cuando se firmó. Si quitas un permiso o despides a alguien, el token sigue valiendo hasta que caduque. Por eso se usan de **minutos**, con otro de larga duración que sí se puede anular. Si acabas guardando una lista de tokens anulados y mirándola cada vez, has inventado la sesión.

| | Sesión en el servidor | JWT |
| --- | --- | --- |
| Web propia con su API | Lo más simple | Más piezas sin ganar nada |
| Varias APIs con un proveedor común | Cada una preguntaría | Encaja |
| Echar a alguien ya | Borras la ficha | Esperas a que caduque |
| Cambiar un permiso | Al momento | En el siguiente token |

**Comprobarlo bien.** Decodificar no es comprobar. Hay que mirar:

- la **firma,** con la clave pública de quien esperas, y solo el algoritmo que esperas;
- `iss`: quién lo emitió;
- `aud`: que es **para ti** y no para otra API;
- `exp`: que no ha caducado.

En Spring Security, `oauth2ResourceServer` con `jwt()` mira la firma, la caducidad y, si configuras `issuer-uri`, el emisor. El destinatario lo tienes que **pedir** con `spring.security.oauth2.resourceserver.jwt.audiences`.

No escribas tú esa comprobación. Los fallos históricos son conocidos, como aceptar un token que dice «sin firma», y las bibliotecas ya los cubren.

## Error típico

Leer el contenido sin comprobar la firma: partir por los puntos, decodificar y usar el `role`. Cualquiera puede escribir `"role": "MANAGER"`.

Cuando una IA monta «autenticación con JWT», suele firmarlos ella misma con una clave escrita en el código, 24 horas o más de duración y sin forma de anularlos. Antes de revisar los detalles, pregunta si necesitas uno.

## Fuentes

- [RFC 7519: JWT](https://www.rfc-editor.org/rfc/rfc7519.html)
- [RFC 8725: buenas prácticas de JWT](https://www.rfc-editor.org/rfc/rfc8725.html)
- [Spring Security: recibir JWT](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html)
