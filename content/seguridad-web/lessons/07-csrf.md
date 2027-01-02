---
id: csrf
title: "CSRF: peticiones que no has hecho tú"
minutes: 8
sources:
  - https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF
  - https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html
---
## Por qué importa

La encargada tiene la agenda abierta en una pestaña. En otra abre un enlace que le ha llegado por correo. Esa página lanza, sin que se vea, una petición a la agenda para borrar una visita. El navegador añade la cookie de la sesión y el servidor cree que ha sido ella.

## Idea central

El navegador envía las cookies de un sitio **aunque la petición la provoque otro**. La otra web no puede leer la respuesta, pero no lo necesita: el daño está en que se ejecute. Eso es **CSRF**, *cross-site request forgery*.

La defensa es pedir algo que la otra web no pueda poner:

1. El servidor da un **token** aleatorio en una cookie que tu JavaScript sí puede leer.
2. Tu página lo copia en una cabecera en cada petición que cambia datos.
3. El servidor comprueba que los dos coinciden.

La web ajena provoca que viaje la cookie, pero no puede **leerla** para rellenar la cabecera. Spring Security trae la protección puesta, pero pensada para formularios que pinta el servidor. Para una aplicación de una página tiene una variante ya preparada: búscala en la documentación como *single-page application*.

La cookie se llama `XSRF-TOKEN`, y la cabecera, `X-XSRF-TOKEN`. Angular las usa por defecto cuando llama a su propio servidor, así que no escribes nada más.

Si falta el token, la respuesta es un **403**, aunque la persona tenga permiso. Es una de las causas más habituales de «no sé por qué me da 403».

**Solo protege lo que cambia datos.** `GET` queda fuera, porque se supone que solo lee. Si tienes un `GET /visits/7/delete`, no hay token que te salve: basta con poner esa dirección en una imagen.

**¿Y `SameSite`?** Con `Lax`, el navegador no envía la cookie en un `POST` que viene de otro sitio, y eso ya para casi todo. Es otra capa, no un sustituto: no cubre todos los casos, como un subdominio comprometido.

**¿Cuándo no hace falta?** Cuando el navegador no añade nada solo. Una API que solo acepta un token en la cabecera `Authorization`, o una petición pública que no usa la sesión, no tienen qué falsificar. Si desactivas la protección, que sea para una ruta concreta y con ese motivo escrito.

## Error típico

`csrf.disable()` «porque es una API REST». La excusa vale si no hay cookies; con una sesión en cookie, es abrir la puerta. Es la línea que más aparece en los tutoriales y en el código generado.

Otra confusión es creer que CORS te protege de esto. CORS decide quién puede **leer** la respuesta; la petición sencilla llega igual y se ejecuta.

## Fuentes

- [MDN: CSRF](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF)
- [Spring Security: CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)
