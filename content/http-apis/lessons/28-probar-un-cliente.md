---
id: probar-un-cliente
title: "Probar una integración sin llamar de verdad"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/testing/spring-mvc-test-client.html
  - https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Escribe tus tests de la integración con los dos dobles y comprueba que fallan si quitas el límite de tiempo."
  learn: "A provocar en un test los fallos que no puedes pedirle al proveedor."
  workshop: true
---
## Por qué importa

Los fallos del proveedor son los que más daño hacen y los que no puedes provocar cuando quieres. Si esperas a verlos, los verás en producción.

## Idea central

Necesitas un doble que conteste lo que tú digas. Hay dos, y comprueban cosas distintas.

**1. `MockRestServiceServer`: qué envío y cómo leo la respuesta.** No hay red, así que es muy rápido:

```java
@RestClientTest(WeatherClient.class)
class WeatherClientTest {

    @Autowired WeatherClient weather;
    @Autowired MockRestServiceServer server;

    @Test
    void readsTheRain() {
        server.expect(requestTo("https://api.ejemplo.test/towns/Las%20Rozas/forecast"))
                .andExpect(header("Authorization", "Bearer prueba"))
                .andRespond(withSuccess("""
                        {"rain_percent": 80, "summary_code": "R2"}""",
                        MediaType.APPLICATION_JSON));

        assertThat(weather.forecast("Las Rozas").willRain()).isTrue();
        server.verify();
    }
}
```

La dirección y la clave del test van en `@TestPropertySource` o en `properties`. Con `withServiceUnavailable()` o `withStatus(…)` pruebas los errores.

Funciona porque sustituye la conexión del `RestClient.Builder` **que recibes**. Si tu clase crea la suya con `requestFactory(…)`, la pisa y el test llama a la red de verdad.

**2. Un servidor de mentira: tiempos y cortes.** Lo anterior no prueba que tu límite de 2 segundos exista, porque no hay conexión. Para eso, un servidor real en tu máquina, que trae el propio JDK:

```java
static HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);

server.setExecutor(Executors.newVirtualThreadPerTaskExecutor()); // si no, atiende de una en una
server.createContext("/", exchange -> {
    sleep(Duration.ofSeconds(5));        // más que tu límite
    exchange.sendResponseHeaders(200, -1);
    exchange.close();
});
server.start();
```

El puerto `0` pide uno libre: así no choca con nada. Para que tu aplicación lo use:

```java
@DynamicPropertySource
static void url(DynamicPropertyRegistry registry) {
    registry.add("weather.url", () -> "http://localhost:" + server.getAddress().getPort());
}
```

El servidor tiene que existir antes que la aplicación: créalo y arráncalo en un bloque `static`, donde también capturas su `IOException`. `sleep` es un método tuyo que llama a `Thread.sleep`.

Si cierras sin contestar, pruebas un corte. Cuidado al contar: el cliente del JDK repite por su cuenta un GET cortado. Un POST, no.

**La lista mínima** para cualquier integración:

- la petición lleva la ruta, la credencial y el cuerpo correctos;
- la respuesta buena se traduce;
- un campo de más y un valor nuevo no rompen;
- no disponible, lento, cortado, credencial mala y respuesta ilegible;
- **cuántas veces** has llamado en cada caso, y con qué clave.

El último punto es el que más se olvida. «Responde 503» puede ser cierto tras 1 llamada o tras 27.

**El límite de todo doble:** dice lo que tú crees que hace el proveedor. Si te equivocas al escribirlo, tu test aprueba un error. Copia las respuestas de llamadas reales y ten una prueba, fuera de la suite normal, contra su entorno de pruebas.

## Error típico

Simular **tu propia clase cliente** y dar la integración por probada. Ese test sirve para el resto del programa, pero no ejecuta ni una línea de lo que puede fallar: la dirección, el JSON y los tiempos.

Las IA escriben el doble y el cliente a la vez, con el mismo malentendido en los dos. Los tests pasan y la primera llamada real falla.

## Fuentes

- [Spring: probar clientes](https://docs.spring.io/spring-framework/reference/testing/spring-mvc-test-client.html)
- [Spring Boot: probar aplicaciones](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)
