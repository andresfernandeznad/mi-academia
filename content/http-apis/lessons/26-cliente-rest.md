---
id: cliente-rest
title: "Llamar a otra API desde Spring"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/integration/rest-clients.html
  - https://docs.spring.io/spring-boot/reference/io/rest-client.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Escribe el cliente del transportista a partir de su documentación, primero con curl y después con RestClient."
  learn: "A integrar un servicio ajeno sin que su forma de hacer las cosas invada tu código."
  workshop: true
---
## Por qué importa

La documentación del proveedor cabe en una página y el ejemplo funciona a la primera. Tres meses después, su clave está en el historial de Git, sus nombres de campos están por todo tu código y nadie sabe qué pasa si tarda.

## Idea central

**1. Lee su documentación y pruébala con `curl`** antes de escribir Java. Apunta: dirección de pruebas, cómo te identificas, qué errores da, límites de uso y si admite repetir sin duplicar.

**2. Saca a la configuración** lo que cambia entre tu máquina y producción:

```properties
weather.url=https://api.ejemplo.test
weather.key=${WEATHER_KEY}
spring.http.clients.connect-timeout=1s
spring.http.clients.read-timeout=2s
```

`${WEATHER_KEY}` lee una variable de entorno. La clave **no está en Git**, ni como valor por defecto. Sin los dos tiempos, una llamada puede esperar para siempre. Estos se aplican a todos los clientes que crea Spring Boot.

Sin la variable, la aplicación no arranca, y es lo que quieres: mejor enterarse al desplegar que en la primera llamada. Para arrancarla en tu máquina, `WEATHER_KEY=prueba mvn spring-boot:run`. En los tests, dale un valor inventado, por ejemplo con `@SpringBootTest(properties = "weather.key=prueba")`.

**3. Encierra al proveedor en una clase.** Solo ella conoce sus rutas y sus nombres:

```java
@Component
class WeatherClient {

    private record Answer(int rain_percent, String summary_code) {}

    private final RestClient client;

    WeatherClient(RestClient.Builder builder,
            @Value("${weather.url}") String url, @Value("${weather.key}") String key) {
        client = builder.baseUrl(url)
                .defaultHeader("Authorization", "Bearer " + key)
                .build();
    }

    Forecast forecast(String town) {
        Answer answer = client.get()
                .uri("/towns/{town}/forecast", town)
                .retrieve()
                .body(Answer.class);
        return new Forecast(answer.rain_percent() >= 50);
    }
}
```

Fíjate en cuatro cosas:

- **`RestClient.Builder` se recibe**, no se crea. Así trae los tiempos de la configuración, el JSON de tu aplicación y lo que necesitan los tests.
- **`{town}` se codifica solo.** «Las Rozas» o «A/B» llegan bien. Pegando textos con `+`, no.
- **`Answer` es suyo y `Forecast` es tuyo.** Si mañana cambian `rain_percent`, cambias una línea.
- El resto de tu programa pregunta «¿lloverá?», no «¿qué porcentaje da el proveedor?».

Un POST es igual, con `.post()` y `.body(tuObjeto)`. Si necesitas el código o una cabecera de la respuesta, usa `.toEntity(Answer.class)`.

**4. Decide dónde se llama.** Dentro de una petición de usuario, su lentitud es la tuya. Si no hace falta la respuesta ya, puede ir después. Y no llames a nadie con una transacción de base de datos abierta: bloqueas filas mientras esperas a otro.

## Error típico

Usar el `record` del proveedor como respuesta de **tu** API, para ahorrar una clase. Desde ese día, su próximo cambio rompe a tus clientes.

Las IA escriben `RestClient.create()` dentro del método, sin tiempos, con la clave en una constante «para probar». Y a menudo usan `RestTemplate`, que es la forma antigua.

## Fuentes

- [Spring: clientes REST](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html)
- [Spring Boot: clientes REST](https://docs.spring.io/spring-boot/reference/io/rest-client.html)
