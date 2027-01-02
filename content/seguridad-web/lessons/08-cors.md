---
id: cors
title: "CORS sin abrirlo todo"
minutes: 7
sources:
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
  - https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html
---
## Por qué importa

Angular en `localhost:4200` llama a tu API en `localhost:8080` y la consola se llena de rojo: *blocked by CORS policy*. La petición va bien con `curl`. Alguien pone un asterisco, deja de fallar, y ese asterisco llega a producción.

## Idea central

Un **origen** es protocolo, dominio y puerto: `https://agenda.example` y `https://agenda.example:8443` son dos. Por norma, el JavaScript de un origen **no puede leer** las respuestas de otro. Lo impone el **navegador** para proteger a la persona que lo usa: sin eso, cualquier web leería tu correo abierto en otra pestaña.

CORS es la manera de que un servidor haga una **excepción**: «esta otra web sí puede leerme».

```http
Access-Control-Allow-Origin: https://panel.example
Access-Control-Allow-Credentials: true
```

Así que:

- Lo configura **quien recibe** la petición, no quien la hace.
- No protege tu servidor. `curl` y cualquier programa lo ignoran.
- No tenerlo es lo **más** estricto.

**La pregunta previa.** Si la petición no es sencilla, por ejemplo un `PATCH` o un cuerpo JSON, el navegador manda antes un `OPTIONS` para saber si se admite. Ese `OPTIONS` va **sin cookies**. Si tu seguridad lo trata como una petición sin entrar, responde 401 y falla todo. Por eso en Spring se configura con `http.cors(…)` y una `UrlBasedCorsConfigurationSource`, que lo atiende antes.

**Lo mejor es no necesitarlo.** Si la web y la API están en el mismo origen, no hay CORS:

- **En producción,** un mismo dominio sirve las dos: `agenda.example` y `agenda.example/api`.
- **En tu ordenador,** el servidor de desarrollo de Angular reenvía `/api` a tu puerto 8080 con un *proxy*. El navegador solo ve un origen.

Si de verdad son dos, escribe **la lista exacta** de orígenes, con los métodos y cabeceras que usas.

El asterisco solo tiene sentido en datos públicos de verdad, sin sesión. Con credenciales, el navegador ni lo acepta.

## Error típico

Como el asterisco no vale con cookies, la «solución» siguiente es **devolver el mismo origen que llega**, o `allowedOriginPatterns("*")` con credenciales. Es peor que el asterisco: cualquier web puede leer los datos de quien tenga la sesión abierta. Lo verás a menudo en respuestas de una IA a la que solo le has pegado el error.

El otro fallo es buscar el arreglo en Angular: añadir cabeceras `Access-Control-…` a la petición no hace nada.

## Fuentes

- [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [Spring Security: CORS](https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html)
