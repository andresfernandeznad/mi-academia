---
id: despues-del-commit
title: "Avisar cuando ya es verdad"
minutes: 10
sources:
  - https://docs.spring.io/spring-framework/reference/data-access/transaction/event.html
  - https://docs.spring.io/spring-framework/reference/integration/rest-clients.html
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivos «A las nueve se cuelga» y «La nave solo prepara lo confirmado», seguidos."
  learn: "A coordinar la base de datos con otro sistema sabiendo qué se puede perder."
  workshop: true
---
## Por qué importa

Un cliente recibe un SMS: «su visita es el martes a las 10». Un instante después, la transacción falla porque otra persona acaba de ocupar ese hueco. La visita no existe y el SMS ya no se puede recoger. Una transacción deshace filas; lo que sale por la red, no.

## Idea central

**La regla: primero es verdad, después se cuenta.** Y al revés de lo que parece, dejar el envío como última línea del método transaccional no basta: el `COMMIT` ocurre **después** de tu `return`, y todavía puede fallar.

**Opción A: que lo haga quien llama.** La más sencilla y la que mejor se lee. Un método sin transacción coordina dos pasos:

```java
@Service
class BookVisit {                                    // no @Transactional here

    VisitResponse book(NewVisit request) {
        VisitResponse visit = visits.create(request);   // other bean: commits on return
        try {
            sms.send(visit.phone(), text(visit));
        } catch (RestClientException e) {
            log.warn("Visit {} booked without SMS", visit.id(), e);
        }
        return visit;
    }
}
```

`visits.create` está en **otro bean**, para que pase por el proxy. Si alguien llama a `book` desde un método transaccional, todo vuelve a estar en la misma transacción: que no ocurra.

**Opción B: un evento.** Sirve cuando varias partes reaccionan y quien reserva no debería conocerlas:

```java
events.publishEvent(new VisitBooked(visit.getId()));   // inside the transaction

@TransactionalEventListener          // AFTER_COMMIT by default
void on(VisitBooked event) { … }
```

Si la transacción se deshace, el método no se ejecuta. Pero tiene tres sorpresas:

1. **Sigue en el mismo hilo y con la conexión sin devolver.** Una llamada lenta ahí agota el grupo igual que dentro de la transacción. Quien ha hecho la petición también espera.
2. **Lo que cambies en una entidad ahí se pierde,** sin error, también con `save`. La transacción ya se confirmó y nadie volverá a confirmar. Una consulta con `@Modifying` da una excepción, y `JdbcClient` guarda cada sentencia suelta. No dependas de eso: para escribir, abre una nueva con `@Transactional(propagation = Propagation.REQUIRES_NEW)`.
3. **Si no hay transacción al publicar, no se ejecuta.** En un test o en una tarea sin `@Transactional`, silencio.

Con `@Async` en ese método, y `@EnableAsync`, pasa a otro hilo: resuelve la primera sorpresa y quien llama no espera. A cambio, la petición ya ha respondido cuando se sabe si el envío ha ido bien, y los envíos pendientes están en memoria: si la aplicación se apaga, se van con ella.

**Qué hacer si el aviso falla.** La visita **es válida**: no la deshagas ni respondas con un error, o el cliente reservará otra vez. Deja constancia de que falta el aviso. Una columna como `sms_sent_at` permite responder a «¿a quién no hemos avisado?», y reintentar.

**Con plazos.** Cliente sin plazo, hilo perdido. En el cliente HTTP, uno para conectar y otro para leer. **El de leer cuenta el silencio, no el total,** según el cliente que uses: compruébalo con un servidor de mentira que conteste tarde.

**El hueco que queda.** Entre el `COMMIT` y el envío, el servidor puede apagarse: la visita existe y nadie lo sabrá. Con cualquiera de estas opciones, el aviso es **lo mejor posible**, no garantizado. Lo garantiza apuntar el aviso como una fila **en la misma transacción** y que otro proceso lo envíe después: el patrón *outbox*. Para muchos avisos basta la columna y una consulta que enseñe los que faltan. Lo que no vale es no haberlo pensado.

## Error típico

Confirmar y dar por enviado, o enviar dos veces. Si el envío da un error de plazo, **no sabes si llegó**: puede que el otro lo procesara y se perdiera la respuesta. Reintentar a ciegas duplica. Manda un identificador que el otro pueda reconocer, como el de la visita.

Ante «el SMS sale aunque falle la reserva», las IA proponen `@TransactionalEventListener` y se quedan ahí. Resuelve eso y deja dentro las sorpresas 1 y 2. Pregunta siempre: «¿quién tiene la conexión mientras se envía?».

## Fuentes

- [Spring Framework: Transaction-bound Events](https://docs.spring.io/spring-framework/reference/data-access/transaction/event.html)
- [Spring Framework: REST Clients](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html)
