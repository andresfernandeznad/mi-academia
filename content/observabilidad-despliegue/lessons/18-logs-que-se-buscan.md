---
id: logs-que-se-buscan
title: "Logs que se pueden buscar"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/features/logging.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  - https://12factor.net/logs
---
## Por qué importa

Una clienta dice que pagó y no tiene entrada. En los logs del cine hay dos millones de líneas de hoy, de cuatro servidores mezclados. Una dice «Error al procesar». Otra, «ok». Están todas las respuestas y no se encuentra ninguna.

## Idea central

En un servidor, los logs no los lee una persona de arriba abajo: **se buscan**. Eso cambia cómo se escriben.

**1. Cada línea, un objeto.** En vez de una frase con los datos dentro, un JSON con campos. Spring Boot lo hace con una propiedad:

```yaml
logging.structured.format.console: ecs
```

Y los datos van como campos, no pegados al texto:

```java
log.atInfo().addKeyValue("ticketId", id).addKeyValue("seats", 2).log("Ticket sold");
```

Ahora se puede pedir «todo lo del `ticketId` 812». El mensaje es siempre el mismo texto, así que también se cuenta.

**2. A la salida estándar.** El programa no abre ficheros ni los rota. Escribe, y la plataforma recoge.

**3. Un número que une lo de una misma petición.** Con las trazas activadas, Spring pone `traceId` en cada línea. Con él ves la historia completa, aunque pase por tres programas.

Ese número viaja pegado al hilo. Si sigues en **otro hilo** (`@Async`), se pierde, salvo que pidas que te acompañe: `spring.task.execution.propagate-context: true`.

**4. El nivel dice quién tiene que enterarse:**

| Nivel | Para |
| --- | --- |
| `ERROR` | Algo que no debía pasar y alguien tiene que mirar |
| `WARN` | Raro, pero el programa ha sabido seguir |
| `INFO` | Hechos del negocio: vendida, devuelta, rechazada |
| `DEBUG` | Detalles para quien programa; apagado en producción |

Que no queden butacas no es un `ERROR`: es un día normal. Si cada «no» del negocio sale en rojo, nadie mira el rojo.

**5. Un fallo, una línea, con su causa.** O lo registras o lo lanzas, pero no las dos cosas: quien lo reciba lo registrará también. Y pasa la excepción entera, con `setCause(e)`: `e.getMessage()` a veces es `null`, y nunca dice dónde.

**6. Nada de datos personales.** Ni nombres, ni teléfonos, ni lo que alguien escribió en un campo libre. Los logs los lee mucha gente, se copian y se guardan meses. Con el identificador basta: quien tenga permiso busca el resto en la base de datos.

## Error típico

`log.info("Compra: " + compra)`. Parece inofensivo. El `toString` de un record enseña todos sus campos, y mañana alguien añade uno: el DNI.

Una IA llena el código de `log.info("Entering method…")` y de un `catch` en cada capa que registra y vuelve a lanzar. Un fallo, cuatro trazas. Pídele hechos, no pasos.

## Fuentes

- [Spring Boot: logs](https://docs.spring.io/spring-boot/reference/features/logging.html)
- [OWASP: qué registrar](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [The Twelve-Factor App: logs](https://12factor.net/logs)
