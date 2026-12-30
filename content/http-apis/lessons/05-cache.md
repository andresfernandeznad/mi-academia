---
id: cache
title: "Caché: Cache-Control y frescura"
minutes: 8
sources:
  - https://www.rfc-editor.org/rfc/rfc9111.html
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-caching.html
---
## Por qué importa

La lista de categorías de HelpDesk IA cambia una vez al mes y se pide en cada pantalla. Con una cabecera, la mayoría de esas peticiones no llegan a tu servidor. Con la cabecera equivocada, un cliente ve los tickets de otro.

## Idea central

Una respuesta guardada está **fresca** o **caducada**. Mientras está fresca, se reutiliza sin preguntar. Cuando caduca, la caché suele **revalidarla** con el servidor (lección 6). Tú lo decides con `Cache-Control`:

| Directiva | Significado |
| --- | --- |
| `max-age=3600` | Fresca durante una hora |
| `private` | Solo puede guardarla una caché de un único usuario, como el navegador |
| `no-cache` | Se puede guardar, pero hay que revalidarla antes de cada uso |
| `no-store` | No se guarda |

Tres recetas cubren casi todo:

- **Datos comunes que cambian poco** (categorías): `max-age=3600`.
- **Datos de un usuario** (sus tickets): `private, no-cache` y un `ETag`.
- **Datos que no deben quedar guardados** (un token): `no-store`.

En Spring se declara en la respuesta:

```java
return ResponseEntity.ok()
        .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS))
        .body(categories);
```

## Error típico

Creer que `no-cache` significa «no guardar». Eso es `no-store`. `no-cache` sí permite guardar, pero obliga a preguntar antes de reutilizar.

El segundo error es no poner nada. Sin `Cache-Control`, una caché puede aplicar una **caducidad heurística** y decidir por ti cuánto dura la respuesta. Las IA casi nunca añaden esta cabecera, así que revísala en cada `GET` nuevo.

## Fuentes

- [RFC 9111: HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html)
- [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
- [Spring Framework: HTTP Caching](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-caching.html)
