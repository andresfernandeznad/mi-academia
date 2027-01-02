---
id: registro-de-peticiones
title: "Seguir una petición por el registro"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/web/webmvc/filters.html
  - https://docs.spring.io/spring-boot/reference/features/logging.html
  - https://www.w3.org/TR/trace-context/
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Da un identificador a cada petición, devuélvelo en la respuesta y haz que salga en el registro."
  learn: "A reunir en segundos todo lo que pasó en una petición."
  workshop: true
---
## Por qué importa

Un cliente dice: «a las 10:42 me dio error». A las 10:42 hubo 900 peticiones y el registro las mezcla todas. Sin algo que las distinga, buscas a ojo.

## Idea central

Ponle a cada petición **un identificador** que salga en tres sitios: en la respuesta, en cada línea del registro y en la petición que hagas a otros.

En Spring, el sitio es un **filtro**, que envuelve a tus controladores y a tu clase de errores:

```java
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class VisitFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        MDC.put("visit", UUID.randomUUID().toString());
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.remove("visit");
        }
    }
}
```

El **MDC** es una nota que va pegada al hilo. Lo que pongas ahí se puede escribir en todas las líneas sin pasarlo de método en método:

```properties
logging.pattern.correlation=[%X{visit:-}]
```

- **`finally` es obligatorio.** El hilo se reutiliza: sin borrarlo, lo que ese hilo escriba después fuera del filtro saldría con el identificador de otra persona.
- Una cabecera de respuesta se pone **antes** de `chain.doFilter`. Después, la respuesta puede haberse enviado ya.
- Si trabajas con **otro hilo**, la nota no viaja sola.
- **Una excepción que nadie trata** la registra el servidor cuando el filtro ya ha terminado, así que su traza sale sin identificador. Para que lo lleve, regístrala tú antes: un `@ExceptionHandler(Exception.class)` en tu clase de errores que la escriba con `log.error("Error no previsto", exception)` y responda un 500 con un texto tuyo.

**¿Y si el identificador viene de fuera?** Reutilizarlo permite seguir la misma petición entre sistemas. Pero es texto de un desconocido que va a tu registro: limita longitud y caracteres, y si no cumple, crea uno.

**Qué registrar:**

| Caso | Nivel | Qué |
| --- | --- | --- |
| Culpa de quien llama (4xx) | `INFO` o `WARN` | la causa, sin traza |
| Culpa tuya (5xx) | `ERROR` | la excepción entera, **una vez** |
| Un paso de negocio | `INFO` | qué ha pasado, con su clave |

Nunca contraseñas, tokens, ni el cuerpo entero «por si acaso»: suele llevar datos personales.

Hay un estándar para esto entre muchos sistemas, la cabecera `traceparent`, que las herramientas de trazas ponen por ti. Lo verás en *Observabilidad*. Con una API y un servicio ajeno, este filtro resuelve casi todo.

## Error típico

Registrar la misma excepción en cada capa por la que pasa. Un fallo ocupa cuatro trazas y parecen cuatro fallos. Deja que suba y regístrala donde se convierte en respuesta.

Las IA suelen añadir un filtro que registra todas las cabeceras y el cuerpo «para depurar». Acabas de guardar contraseñas en un fichero que lee mucha gente.

## Fuentes

- [Spring MVC: filtros](https://docs.spring.io/spring-framework/reference/web/webmvc/filters.html)
- [Spring Boot: registro](https://docs.spring.io/spring-boot/reference/features/logging.html)
- [W3C Trace Context](https://www.w3.org/TR/trace-context/)
