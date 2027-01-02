---
id: fallos-de-otra-api
title: "Cuando la otra API falla"
minutes: 9
sources:
  - https://docs.spring.io/spring-framework/reference/core/resilience.html
  - https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after
  - https://docs.spring.io/spring-framework/reference/integration/rest-clients.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Decide qué responde tu API en cada fallo del transportista y compruébalo cambiando su modo."
  learn: "A que un fallo ajeno no se convierta en un duplicado ni en una caída tuya."
  workshop: true
---
## Por qué importa

Pides un cobro al proveedor y se corta la conexión. ¿Se ha cobrado? No lo sabes, y esa es la parte difícil. Lo que hagas en ese segundo decide si alguien paga dos veces.

## Idea central

Un servicio ajeno puede fallar de muchas formas. `RestClient` las separa por excepción:

| Qué pasa | Excepción | ¿Repetir? |
| --- | --- | --- |
| No conecta, tarda o se corta | `ResourceAccessException` | Sí, si repetir es seguro |
| Responde 5xx | `HttpServerErrorException` | 503, sí. Los demás, con cuidado |
| Responde 429 | `HttpClientErrorException` | Sí, cuando diga `Retry-After` |
| Responde 400, 401… | `HttpClientErrorException` | No: dará lo mismo |
| Un 200 que no se entiende | `RestClientException` | No |

Los tres casos de la primera fila llegan con la misma excepción, y los distingue `getCause()`: `HttpTimeoutException` si ha tardado, `ConnectException` o `HttpConnectTimeoutException` si no ha podido conectar y otra `IOException` si se ha cortado. Pregunta antes por `HttpConnectTimeoutException`, que es hija de `HttpTimeoutException`. Si se corta a mitad de la respuesta, llega como `RestClientException`.

La última fila pasa más de lo que parece: un proxy que devuelve una página HTML con un 200. `RestClientException` es la clase madre de todas, así que captúrala al final. Y hay un caso que no lanza nada: con una respuesta sin cuerpo, `.body(…)` devuelve `null`. Compruébalo antes de usarlo, igual que los campos que necesitas.

**¿Qué responde tu API?** Su error no es el de quien te llama. Si tu clave del proveedor ha caducado y reenvías su 401, tu usuario creerá que tiene que iniciar sesión.

| Le pasa a él | Tú respondes |
| --- | --- |
| No disponible, o te pide que esperes | **503**, con `Retry-After` |
| No contesta a tiempo | **504** |
| Responde algo que no esperabas, también un 4xx | **502** |

Al cliente, un texto tuyo. En tu registro, el suyo, sin la credencial.

**Repetir sin duplicar.** Un corte no dice si la operación se hizo. Por eso una creación solo se repite con una **clave de idempotencia**, la misma en todos los intentos. Y la clave es **de la operación, no de la llamada**: si la persona pulsa otra vez mañana, tiene que ser la misma. Guárdala con el pedido antes de llamar.

**Ponle un límite al total.** Tres intentos de 2 segundos son 6, más las esperas. Tu usuario está mirando la pantalla durante todo ese tiempo. Decide primero cuánto puede esperar y reparte desde ahí. Y si `Retry-After` dice 60, no duermas un minuto con su petición abierta: responde 503.

**Leer `Retry-After`:**

```java
String header = exception.getResponseHeaders().getFirst("Retry-After");
```

Puede ser un número de segundos, una fecha o no estar. Trata los tres.

**¿Y si puedes seguir sin él?** A veces lo mejor es una respuesta con menos: el pedido se guarda y el envío «se calculará después». Díselo a la persona, no lo ocultes.

Cuando un servicio lleva un rato caído, seguir llamando empeora las cosas. Un **cortacircuitos** deja de intentarlo durante un tiempo. Basta con saber que existe hasta que lo necesites.

## Error típico

`catch (Exception e) { return null; }`. El fallo desaparece del registro y reaparece como un `NullPointerException` tres clases más allá, sin la causa.

Las IA reintentan todo, también un 400, y crean una clave de idempotencia **nueva en cada intento**. Queda muy profesional y no protege de nada.

## Fuentes

- [Spring: resiliencia](https://docs.spring.io/spring-framework/reference/core/resilience.html)
- [RFC 9110: Retry-After y 5xx](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after)
- [Spring: clientes REST](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html)
