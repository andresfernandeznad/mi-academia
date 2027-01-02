---
id: sesion-en-el-navegador
title: "La sesión, vista desde la pantalla"
minutes: 9
sources:
  - https://angular.dev/best-practices/security
  - https://angular.dev/tools/cli/serve
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies
---
## Por qué importa

La socia entra, ve sus reservas y recarga. La web le pide entrar otra vez, aunque su sesión sigue abierta: quien se ha olvidado es la pantalla. Alguien lo «arregla» guardando la sesión en `localStorage`, y entonces aparece otro problema: sigue diciendo «Hola, Nuria» tres días después de que caducara.

## Idea central

En el módulo de seguridad viste que la sesión es una cookie `HttpOnly`: el navegador la envía y tu JavaScript **no puede leerla**. Entonces, ¿cómo sabe la pantalla quién ha entrado? Preguntando:

- al abrir la aplicación, `GET /api/me`;
- `200` con el nombre y el rol: está dentro;
- `401`: no hay nadie. No es un error, es una respuesta.

El servidor es quien sabe. Lo que guardas en un servicio es una copia para pintar.

Mientras llega esa respuesta hay un momento en que **no sabes**. Son tres casos, no dos: dentro, fuera y «todavía no lo sé». Si tratas el tercero como fuera, la pantalla de entrada parpadea en cada recarga.

Y si no llega porque el servidor está caído, tampoco es que la persona haya salido. Mandarla a la entrada sería mentir: dile que no hay conexión y deja que lo intente otra vez, en la dirección en la que estaba.

**El token contra CSRF.** El `HttpClient` de Angular lee la cookie `XSRF-TOKEN` y la repite en la cabecera `X-XSRF-TOKEN`, sin que escribas nada. Con dos condiciones:

- la dirección es **del mismo origen**, como `/api/…`;
- la cookie **ya está ahí**. La trae una respuesta anterior del servidor. Si lo primero que hace un navegador recién abierto es un `POST`, no hay token que repetir y recibes un `403` que nadie entiende.

**El mismo origen, también en tu ordenador.** La web está en `localhost:4200` y la API en `localhost:8080`: para el navegador son dos sitios. En vez de abrir CORS, el servidor de desarrollo hace de intermediario:

```json
{ "/api": { "target": "http://localhost:8080" } }
```

El navegador solo habla con el 4200, y este pasa a la API lo que empieza por `/api`. En producción hará lo mismo quien sirva la web. Así, desarrollo y producción se parecen.

**Salir** tiene tres partes: decírselo al servidor, vaciar lo que la pantalla sabe y llevar a la entrada. Un servicio global sobrevive al cambio de pantalla, así que en un ordenador compartido la siguiente persona puede ver por un instante los datos de la anterior.

## Error típico

Decidir que alguien está dentro porque hay algo en `localStorage`. Eso dice que **estuvo**.

Una IA propone casi siempre JWT en `localStorage`, con un interceptor que añade `Authorization: Bearer`. Está en miles de tutoriales. Con una web y una API propias, la cookie del servidor es más sencilla y un código malicioso no puede llevársela.

## Fuentes

- [Angular: seguridad](https://angular.dev/best-practices/security)
- [Angular: servidor de desarrollo y proxy](https://angular.dev/tools/cli/serve)
- [MDN: cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
