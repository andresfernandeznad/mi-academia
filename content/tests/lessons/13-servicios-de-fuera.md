---
id: servicios-de-fuera
title: "El servicio que no es tuyo"
minutes: 9
sources:
  - https://wiremock.org/docs/junit-jupiter/
  - https://wiremock.org/docs/simulating-faults/
  - https://docs.spring.io/spring-framework/reference/testing/spring-mvc-test-client.html
---
## Por qué importa

El taller avisa por SMS con un proveedor. Un viernes el proveedor no se cae: tarda 90 segundos en contestar. Cada aviso deja un hilo esperando y, a los diez minutos, el taller entero no responde. El código decía `catch` para los errores. Nadie había probado qué pasa si no hay respuesta.

## Idea central

Con un servicio ajeno hay que probar dos cosas: que **pides bien** y que **aguantas lo que te contesten**. No puedes usar el de verdad: cuesta dinero, manda mensajes a personas y no falla cuando tú quieres.

Un doble de Mockito en el sitio de `HttpClient` tampoco sirve: se salta la dirección, las cabeceras, el JSON y los plazos, que es justo lo que falla. Lo útil es un **servidor de mentira** que escucha en un puerto de verdad. En Java, el habitual es **WireMock**:

```java
@RegisterExtension
static WireMockExtension provider = WireMockExtension.newInstance()
    .options(wireMockConfig().dynamicPort()).build();

@Test
void sendsTheNumberAndTheText() {
  provider.stubFor(post("/messages").willReturn(aResponse().withStatus(202)));

  new SmsClient(provider.baseUrl(), Duration.ofMillis(300)).send("600111222", "Está lista");

  provider.verify(postRequestedFor(urlEqualTo("/messages"))
      .withRequestBody(equalToJson("""
          {"to": "600111222", "text": "Está lista"}""")));
}
```

Para que sea posible, la clase recibe **la dirección y el plazo desde fuera**. El puerto es dinámico para que dos ejecuciones no choquen.

**Lo que puede contestar,** y qué decide tu código en cada caso:

| Respuesta | Cómo se provoca | Qué sueles querer |
| --- | --- | --- |
| Bien | `withStatus(202)` | Seguir |
| No acepta lo que mandas, `4xx` | `withStatus(422)` | No repetir: saldrá igual |
| Se ha roto, `5xx` | `withStatus(503)` | Se puede repetir más tarde |
| Tarda demasiado | `withFixedDelay(1500)` | Cortar y tratarlo como caído |
| Corta la conexión | `withFault(CONNECTION_RESET_BY_PEER)` | Igual |
| Contesta otra cosa | Un cuerpo que no es el esperado | Un error claro, no un `NullPointerException` |

Cuando tarda o corta, **no sabes si lo hizo**. Si repites, tiene que dar igual: por eso se manda una clave de idempotencia, y por eso el test comprueba que va en la petición y que es la misma al repetir.

**El plazo del test, corto.** Si en producción son 5 segundos, en el test pasa 300 milisegundos y haz que el servidor tarde 1.500. Comprueba también que dos operaciones distintas **no** comparten clave.

En Windows, el corte de conexión puede quedarse esperando en lugar de cortar. Con un plazo corto acaba igual: en «no responde».

Con `RestClient` tienes otra opción, `MockRestServiceServer`, de Spring: más ligera, porque no abre un puerto. Comprueba lo que pides, pero no los plazos.

## Error típico

Probar solo el `200`. Es el único caso que ya habías visto funcionar a mano.

Una IA escribe un cliente sin plazo y un test que no lo nota, porque su servidor de mentira contesta al instante. Pregunta siempre: «¿qué pasa si no contesta nunca?», y pide el test.

## Fuentes

- [WireMock con JUnit](https://wiremock.org/docs/junit-jupiter/)
- [WireMock: simular fallos](https://wiremock.org/docs/simulating-faults/)
- [Spring: MockRestServiceServer](https://docs.spring.io/spring-framework/reference/testing/spring-mvc-test-client.html)
