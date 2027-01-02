---
id: evolucionar-api
title: "Evolucionar la API sin romper clientes"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/web/webmvc-versioning.html
  - https://www.rfc-editor.org/rfc/rfc9745.html
  - https://www.rfc-editor.org/rfc/rfc8594.html
---
## Por qué importa

Renombras `user` a `requester` y despliegas backend y frontend a la vez. Todo va bien hasta que alguien abre la PWA guardada en el móvil con la versión de la semana pasada. Entre tu servidor y tus clientes siempre hay un desfase.

## Idea central

La pregunta útil no es «¿qué versión toca?», sino «**¿esto rompe a alguien?**»:

| Cambio | ¿Rompe? |
| --- | --- |
| Añadir un campo a la respuesta | No, si el cliente ignora lo que no conoce |
| Añadir un parámetro opcional | No |
| Añadir un campo **obligatorio** a la petición | Sí |
| Quitar o renombrar un campo | Sí |
| Cambiar un tipo o un formato | Sí |
| Añadir un valor a un enum de la respuesta | Puede: el cliente quizá no sepa qué hacer con él |

Para un cambio que rompe, muchas veces no hace falta una versión nueva. Usa **ampliar y reducir**:

1. Añade `requester` y mantén `user`.
2. Pasa los clientes al campo nuevo.
3. Quita `user` cuando nadie lo use. Mídelo, no lo supongas.

Si aun así necesitas otra versión, Spring MVC ya la admite en la ruta, en una cabecera, en un parámetro o en el tipo de contenido. Avisa de la retirada en las respuestas de la antigua:

```http
Deprecation: @1803859200
Sunset: Wed, 01 Sep 2027 00:00:00 GMT
```

`Deprecation` dice desde cuándo está obsoleta (1 de marzo de 2027) y `Sunset`, cuándo se espera que deje de responder. Usan formatos de fecha distintos por razones históricas. Ambas son avisos: nadie las leerá si no lo comunicas también por otra vía. En el taller lo harás con un cliente que no puedes cambiar.

## Error típico

Crear `/v2` entera para cambiar un campo. Ahora mantienes dos APIs, y cada corrección se hace dos veces. Cada versión tiene un coste que dura hasta que se va el último cliente.

Una IA que «limpia» un DTO puede renombrar un campo sin avisar: para el compilador es una refactorización correcta y para el cliente, una rotura. Un test que compare el contrato OpenAPI con el anterior lo detecta.

## Fuentes

- [Spring Framework: API Versioning](https://docs.spring.io/spring-framework/reference/web/webmvc-versioning.html)
- [RFC 9745: The Deprecation HTTP Response Header Field](https://www.rfc-editor.org/rfc/rfc9745.html)
- [RFC 8594: The Sunset HTTP Header Field](https://www.rfc-editor.org/rfc/rfc8594.html)
