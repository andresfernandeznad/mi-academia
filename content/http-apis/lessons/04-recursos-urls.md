---
id: recursos-urls
title: "Recursos y URLs: REST bien hecho"
minutes: 7
sources:
  - https://www.rfc-editor.org/rfc/rfc9205.html
  - https://opensource.zalando.com/restful-api-guidelines/
---
## Por qué importa

`/getTickets`, `/createTicket`, `/ticketClose` y `/closeTicketV2` conviven en la misma API. Cada endpoint nuevo exige leer la documentación. Con recursos bien elegidos, quien conoce uno adivina los demás.

## Idea central

La URL nombra **cosas** y el método dice **qué hacer** con ellas:

| En vez de | Usa |
| --- | --- |
| `GET /getTickets` | `GET /tickets` |
| `POST /createTicket` | `POST /tickets` |
| `POST /tickets/42/delete` | `DELETE /tickets/42` |
| `GET /ticketComments?id=42` | `GET /tickets/42/comments` |

Reglas que evitan la mayoría de los problemas:

- **Colecciones en plural** y sin verbos en la ruta.
- **Filtros en la query**, no en la ruta: `/tickets?status=open`.
- **Pocos niveles.** `/comments/7` es mejor que `/customers/3/tickets/42/comments/7` si el comentario tiene identidad propia.
- **El recurso no es la tabla.** Diseña lo que necesita el cliente, no una copia de tu esquema.

¿Y las acciones que no parecen un CRUD? Busca el sustantivo. «Escalar un ticket» crea una **escalada**, con motivo, autor y fecha: `POST /tickets/42/escalations`. Así también puedes consultar el historial.

## Error típico

Exponer la entidad JPA tal cual. Cada cambio en la base de datos rompe a los clientes, y acabas publicando campos internos. Usa un `record` propio para la respuesta.

Las IA generan con facilidad un CRUD completo para cada tabla, incluidas las intermedias. Sale una API que obliga al frontend a hacer cinco llamadas para pintar una pantalla. Pregúntate siempre qué caso de uso cubre cada endpoint.

## Fuentes

- [RFC 9205: Building Protocols with HTTP](https://www.rfc-editor.org/rfc/rfc9205.html)
- [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/)
