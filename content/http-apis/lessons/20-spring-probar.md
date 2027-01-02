---
id: spring-probar
title: "Guía de Spring Boot 5: probar tu API y pasar al proyecto"
minutes: 8
sources:
  - https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
  - https://docs.spring.io/spring-framework/reference/testing/mockmvc/assertj.html
outside:
  open: "La carpeta guia-spring, en tu editor, y una terminal (en Windows, Git Bash)."
  how: "A mano, siguiendo esta guía y sin pedir código a una IA. Después, el reto con la documentación oficial. Unos 25 minutos."
  learn: "A comprobar tu API con tests y a encontrar en la documentación lo que te pedirá el proyecto."
  project: true
---
## Por qué importa

Probar con `curl` sirve una vez. En el proyecto cambiarás el mismo código en cinco objetivos, y necesitas saber en segundos si el último cambio ha roto el primero.

## Idea central

**A mano, con la guía de la academia.** Crea el test en `src/test/java`, dentro del mismo paquete `outages`. Si tu editor no encuentra `assertThat`, es un `import static` de `org.assertj.core.api.Assertions`:

```java
// OutageControllerTest.java
@SpringBootTest
@AutoConfigureMockMvc
class OutageControllerTest {

    @Autowired
    MockMvcTester mvc;

    @Test
    void schedulesAnOutage() {
        var result = mvc.post().uri("/outages")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"town": "Villar", "date": "2099-03-01"}
                        """)
                .exchange();

        assertThat(result).hasStatus(HttpStatus.CREATED).containsHeader("Location");
        assertThat(result).bodyJson().extractingPath("$.town").isEqualTo("Villar");
    }
}
```

```bash
mvn test -Dtest=OutageControllerTest
```

- `@SpringBootTest` crea la aplicación completa, con tus beans.
- `MockMvcTester` le envía peticiones **sin abrir un puerto**. Pasan por tus rutas, tu validación y tus errores.
- El test mira lo que ve un cliente: código, cabeceras y cuerpo. Puedes reorganizar las clases sin tocarlo.

Rómpelo a propósito: quita `@PostMapping`, mira qué dice el fallo y vuelve a ponerlo.

**A mano, con la documentación oficial.** Añade un test que pida un corte inexistente y compruebe el `404` y el tipo `application/problem+json`. Consulta [las comprobaciones de MockMvcTester](https://docs.spring.io/spring-framework/reference/testing/mockmvc/assertj/assertions.html).

**Y ahora, el proyecto.** Ya puedes borrar `guia-spring`. Esto es lo que no has visto aquí y dónde está:

| Vas a necesitar | Dónde mirarlo |
| --- | --- |
| Leer una cabecera, y decidir tú qué pasa si falta | [`@RequestHeader`](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestheader.html). Como en `@RequestParam`, `required = false` la hace opcional |
| Enviar `ETag` y responder `304` | [HTTP Caching](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-caching.html) y la lección 6. El valor lleva comillas: `eTag("1")` las añade e `If-Match` llega con ellas |
| Decir qué campos fallan, con `422` | La parte 3 de esta guía y la lección 9 |
| Distinguir «ausente» de `null` en un PATCH | La parte 4 y la lección 7 |
| Que gane solo una de varias ediciones simultáneas | `compute`, en la parte 4, y la lección 6 |
| Que dos envíos simultáneos no dupliquen | `putIfAbsent`, en la parte 4, y la lección 8. Pregúntate qué ve otra petición entre que reservas la clave y guardas el aviso |
| Rechazar un campo que no existe en un PATCH | `propertyNames()` de [`JsonNode`](https://github.com/FasterXML/jackson-databind/blob/3.x/src/main/java/tools/jackson/databind/JsonNode.java) da los nombres que han llegado |
| Usar en un test un valor de la respuesta, como un cursor | `result.getResponse().getContentAsString()` da el cuerpo, y `readTree` de un `JsonMapper` lo convierte en `JsonNode`. El test tiene que declarar `throws Exception` |

## Error típico

Llamar al método del controlador desde el test: `controller.schedule(new NewOutage("", null))`. Pasa aunque el dato sea inválido, porque sin una petición HTTP nadie aplica `@Valid`, ni las rutas, ni tus errores.

Es un test que una IA propone a menudo por ser corto y rápido. Sirve para la lógica del servicio, no para la API.

## Fuentes

- [Spring Boot: Testing Spring Boot Applications](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)
- [Spring Framework: MockMvc and AssertJ](https://docs.spring.io/spring-framework/reference/testing/mockmvc/assertj.html)
