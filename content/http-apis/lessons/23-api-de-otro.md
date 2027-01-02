---
id: api-de-otro
title: "Entrar en una API que no conoces"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html
  - https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Haz el mapa de la API heredada y compara sus rutas reales con el contrato."
  learn: "A orientarte en una API ajena y a cambiarla sin imponer tu estilo."
  workshop: true
---
## Por qué importa

Heredas una API con 60 rutas, un contrato de hace dos años y tests que pasan. Te piden un campo nuevo para el jueves. ¿Cuál de los tres te dice la verdad?

## Idea central

**La aplicación en marcha.** El contrato cuenta lo que se quiso, los tests lo que alguien pensó en comprobar y el código, lo que hace. Empieza por ejecutarla.

**1. Lista las rutas reales.** Con `logging.level.org.springframework.web.servlet.mvc.method.annotation=TRACE` las escribe al arrancar. Compáralas con el contrato: lo que falta en cada lado es tu primera lista de preguntas.

**2. Sigue una petición entera.** La más parecida a lo que te piden. Del controlador al servicio, al almacén y vuelta. Apunta dónde se decide cada cosa: quién valida, quién traduce a la respuesta y quién convierte un error en un código.

**3. Mira qué comprueban los tests.** No cuántos hay. Un test que crea el servicio con `new` y llama a su método no pasa por HTTP: no ve rutas, códigos, JSON ni validación. Una API puede tener cien así y estar rota.

**4. Fija lo que hace hoy** antes de tocarla, con un test por HTTP:

```java
@SpringBootTest
@AutoConfigureMockMvc
class BookingsTodayTest {
    @Autowired MockMvc mvc;

    @Test
    void findsABooking() throws Exception {
        mvc.perform(get("/bookings/R-17"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nights").value(2));
    }
}
```

**5. Cambia de punta a punta, con su estilo.** Un campo nuevo suele tocar la entrada, el modelo, la respuesta, el contrato y un test. Busca un campo que ya exista y haz lo mismo en los mismos sitios. Si no te gusta cómo está hecho, es otro cambio.

**6. Pregunta quién la usa.** Una respuesta rara puede ser un error o algo de lo que otro programa depende desde hace años. Antes de arreglarla, búscalo en el registro de accesos o pregunta.

Anota lo que te extrañe y sigue. Al acabar tendrás una lista de dudas concretas, mucho mejor recibida que un «esto está fatal».

## Error típico

Creerse el contrato. Nadie lo ejecuta, así que envejece en silencio. Cuando el contrato y la API no coinciden, **no está claro cuál está mal**: decídelo con quien la usa.

Las IA añaden el campo con otro estilo: otro nombre para lo mismo, una capa nueva o una validación en el sitio que no es. Pídele que imite un campo concreto.

## Fuentes

- [Spring MVC: rutas](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html)
- [Spring Boot: probar aplicaciones](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)
