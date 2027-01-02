---
id: consumir-apis
title: "Consumir APIs: timeouts, reintentos y 429"
minutes: 9
sources:
  - https://docs.spring.io/spring-framework/reference/core/resilience.html
  - https://docs.spring.io/spring-framework/reference/integration/rest-clients.html
  - https://www.rfc-editor.org/rfc/rfc6585.html
---
## Por qué importa

El servicio que clasifica tickets empieza a tardar 40 segundos. Tus hilos se quedan esperándolo y, en minutos, HelpDesk IA deja de responder incluso en pantallas que no lo usan. El fallo era de otro, pero la caída es tuya.

## Idea central

**1. Pon siempre un límite de tiempo**, para conectar y para leer:

```java
var httpClient = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(2)).build();
var requestFactory = new JdkClientHttpRequestFactory(httpClient);
requestFactory.setReadTimeout(Duration.ofSeconds(5));
var classifierClient = RestClient.builder()
        .requestFactory(requestFactory).build();
```

**2. Reintenta solo lo que puede mejorar solo:**

| Fallo | ¿Reintentar? |
| --- | --- |
| Timeout o conexión cortada | Sí, si la operación es idempotente |
| 503 | Sí, con espera y la misma condición |
| 429 (demasiadas peticiones) | Sí, tras lo que diga `Retry-After` |
| 400, 401, 403, 422 | No: fallará igual |

**3. Espera cada vez más, con algo de azar.** La espera creciente da aire al servicio. El azar (*jitter*) evita que todos los clientes vuelvan a la vez. Desde Spring Framework 7:

```java
@Retryable(
        includes = {HttpServerErrorException.class, ResourceAccessException.class},
        maxRetries = 2, delay = 200, multiplier = 2, jitter = 50)
Classification classify(Ticket ticket) { ... }
```

Necesita `@EnableResilientMethods`. Con `maxRetries = 2` hay hasta **tres** llamadas: la inicial y dos reintentos. Este ejemplo repite cualquier 5xx y los fallos de conexión, pero no cubre el 429: para respetar `Retry-After` tienes que leer la cabecera tú.

**4. Decide qué pasa si no responde.** Un ticket sin clasificar es mejor que un ticket sin crear.

Aquí están las decisiones. Cómo se escribe el cliente, qué se responde en cada fallo y cómo se prueba está en las lecciones 26, 27 y 28, y se practica en el taller. En Spring Boot, los tiempos van mejor en la configuración que en `requestFactory`: la 26 explica por qué.

## Error típico

Reintentar en varias capas. Si el frontend, tu servicio y la librería hacen tres intentos cada uno, un clic puede acabar en 27 llamadas a un servicio que ya estaba saturado. Reintenta en una sola capa.

Las IA suelen escribir `RestClient.create()` y llamar sin configurar ningún timeout. Otro clásico es `@Retryable` sin `includes`: reintenta ante **cualquier** excepción, incluido un 400.

## Fuentes

- [Spring Framework: Resilience Features](https://docs.spring.io/spring-framework/reference/core/resilience.html)
- [Spring Framework: REST Clients](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html)
- [RFC 6585: Additional HTTP Status Codes](https://www.rfc-editor.org/rfc/rfc6585.html)
