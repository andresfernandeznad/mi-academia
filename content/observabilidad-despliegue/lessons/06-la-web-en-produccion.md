---
id: la-web-en-produccion
title: "La web, construida y servida"
minutes: 8
sources:
  - https://angular.dev/tools/cli/deployment
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching
---
## Por qué importa

El cine publica una versión nueva y parte de los clientes ve la web en blanco. Quien recarga con fuerza la ve bien. No es un fallo del código: es de cómo se sirven los ficheros.

## Idea central

En tu ordenador, `ng serve` compila, sirve y recarga. En producción no existe. `ng build` deja una carpeta con ficheros, y cualquier servidor que sepa entregar ficheros vale: nginx, el propio Spring Boot o un servicio de páginas estáticas.

**Todo se ejecuta en el navegador de quien la visita.** Por eso:

- No hay secretos posibles en la web. Una clave que esté en el código la lee cualquiera.
- No lee variables del servidor al arrancar. Su configuración se decide al construir, o la pide al empezar.

**Tres cosas que configurar en quien sirve los ficheros:**

**1. Las rutas de la aplicación.** `/pases/7` no es un fichero: es una pantalla de Angular. Si alguien recarga ahí, el servidor no lo encuentra y da 404. La regla es: si no hay un fichero con ese nombre, se entrega `index.html`. Lo de `/api`, no: un 404 de la API tiene que seguir siendo un 404, y no una página HTML.

**2. La caché.** El build pone una huella en cada nombre: `main-K3F9QX2A.js`. Si el contenido cambia, cambia el nombre. De ahí salen dos reglas opuestas:

| Fichero | `Cache-Control` | Por qué |
| --- | --- | --- |
| Los que llevan huella | `max-age=31536000, immutable` | Ese nombre siempre será ese contenido |
| `index.html` | `no-cache` | Dice qué ficheros tocan: hay que preguntar siempre si ha cambiado |

`no-cache` no significa «no guardes», sino «pregunta antes de usarlo».

**3. Dónde está la API.** Lo más sencillo es que la web y la API compartan dirección, y que quien está delante reparta: `/api` al backend y el resto, a los ficheros. Sin CORS y con las cookies funcionando. Si van en dominios distintos, hay que ocuparse de las dos cosas.

**La pantalla en blanco** del principio era esto: un `index.html` viejo guardado en el navegador pedía `main-AAAA.js`, que la versión nueva ya había borrado. Con `no-cache` en `index.html`, y dejando un tiempo los ficheros de la versión anterior, no pasa.

## Error típico

Publicar lo que sirve `ng serve`. Es un servidor de desarrollo: lento, sin comprimir y sin pensar en la seguridad.

Una IA pone a menudo la dirección de la API escrita en el código (`http://localhost:8080`). En tu ordenador va, y en el del cliente busca un servidor en el portátil del cliente.

## Fuentes

- [Angular: desplegar](https://angular.dev/tools/cli/deployment)
- [MDN: caché en HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
