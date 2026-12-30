---
id: versiones-http
title: "HTTP/1.1, HTTP/2 y HTTP/3"
minutes: 7
sources:
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP
  - https://www.rfc-editor.org/rfc/rfc9113.html
  - https://www.rfc-editor.org/rfc/rfc9114.html
---
## Por qué importa

Una pantalla de HelpDesk IA hace 20 llamadas pequeñas. En la oficina va bien y con la cobertura del tren se arrastra. Antes de reescribir la API para juntar llamadas, conviene saber qué hace por ti cada versión del protocolo.

## Idea central

Las tres versiones comparten la misma **semántica**: métodos, códigos y cabeceras significan lo mismo. Cambia **cómo viajan los mensajes**, así que tus controladores no se enteran.

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
| --- | --- | --- | --- |
| Formato | Texto | Binario | Binario |
| Transporte | TCP | TCP | QUIC (sobre UDP) |
| Peticiones a la vez | Varias conexiones | Muchas en una conexión | Muchas en una conexión |
| Si se pierde un paquete | Espera esa conexión | Esperan **todas** las peticiones | Espera solo la afectada |

- **HTTP/2** añade **multiplexación**: muchas peticiones comparten una conexión sin hacer cola entre ellas. También comprime las cabeceras, que se repiten en cada llamada.
- **HTTP/3** resuelve lo que quedaba. En HTTP/2, TCP no sabe que hay varias peticiones dentro, y un paquete perdido las frena todas. QUIC gestiona cada una por separado, algo que se nota en redes móviles.

Normalmente lo activas en el **proxy, la CDN o la plataforma** que hay delante de la aplicación, no en tu código. Para ver qué versión usas, abre la pestaña de red del navegador y muestra la columna de protocolo.

Esto también afecta al diseño: con HTTP/1.1 se juntaban ficheros y llamadas para ahorrar conexiones. Con HTTP/2 y HTTP/3 ese motivo pesa mucho menos.

## Error típico

Esperar que HTTP/2 arregle una API lenta. Si cada llamada tarda 800 ms en la base de datos, tardará lo mismo. Mide primero dónde se va el tiempo.

Las IA siguen recomendando trucos de la época de HTTP/1.1, como repartir los recursos entre varios subdominios. Con HTTP/2 eso **empeora** las cosas: obliga a abrir más conexiones y pierde la ventaja de compartir una.

## Fuentes

- [MDN: Evolution of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP)
- [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html)
- [RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114.html)
