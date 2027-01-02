---
id: contexto-entre-hilos
title: "Lo que se pierde al cambiar de hilo"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/integration/scheduling.html#scheduling-task-executor
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/ThreadLocal.html
  - https://www.slf4j.org/api/org/slf4j/MDC.html
outside:
  open: "La guía del taller «La aplicación que se atasca», en tu ordenador."
  how: "Objetivos «Marta, en su día libre» y «Avisos que se pierden sin dejar rastro»."
  learn: "A llevar los datos de una petición a otro hilo, y a no dejar restos."
  workshop: true
---
## Por qué importa

En un método profundo puedes preguntar «¿quién es el usuario?» sin que nadie te lo haya pasado como parámetro. Parece magia, y es un `ThreadLocal`: una caja pegada al hilo. Funciona hasta que el trabajo cambia de hilo, o hasta que el hilo cambia de trabajo.

## Idea central

**Un `ThreadLocal` guarda un valor distinto para cada hilo.** Muchas cosas que usas a diario están en uno:

| Qué | Quién lo pone ahí |
| --- | --- |
| La transacción abierta | `@Transactional` |
| El usuario que ha entrado | Spring Security |
| Los datos que salen en cada línea del log (MDC) | Un filtro de la aplicación |
| El idioma y la zona horaria de la petición | Spring MVC |

El MDC merece una explicación. Un filtro guarda el identificador de la petición al entrar, y el patrón del log lo escribe con `%X{requestId}` en todas las líneas. Así, de miles de líneas mezcladas, sacas las de una sola petición.

**Fallo 1: se pierde.** Al pasar a otro hilo (`@Async`, un ejecutor, `parallelStream`), la caja de ese hilo es otra. El log sale sin identificador, el usuario es nulo y el trabajo **no está en tu transacción**.

**Fallo 2: se queda el de otro.** Es peor, porque no da ningún error. Los hilos de un grupo se reutilizan. Si alguien guarda un valor y no lo borra al terminar, la siguiente petición que use ese hilo se lo encuentra. Quien pone, quita, **en un `finally`**:

```java
MDC.put("requestId", id);
try {
    chain.doFilter(request, response);
} finally {
    MDC.remove("requestId");
}
```

Cuidado con escribir solo cuando hay valor («si trae idioma, lo guardo»). Cuando no lo trae, se queda el anterior.

**Llevar el contexto al otro hilo.** Por orden de preferencia:

1. **Como parámetro.** `writeReport(visitId, requestedBy)`. Se ve en la firma, se prueba sin trucos y no se puede perder.
2. **Con un `TaskDecorator`,** para lo que es de todas las tareas, como el MDC. Spring Boot usa el que encuentre en su ejecutor:

```java
@Component
class LogContext implements TaskDecorator {
    public Runnable decorate(Runnable task) {
        Map<String, String> context = MDC.getCopyOfContextMap();   // here: the caller's thread
        return () -> {                                             // here: the other one
            if (context != null) MDC.setContextMap(context);
            try {
                task.run();
            } finally {
                MDC.clear();
            }
        };
    }
}
```

Copia al enviar, pone al empezar y **limpia al acabar**. Si falta la última parte, has cambiado el fallo 1 por el 2.

La transacción no se puede llevar. El otro hilo abre la suya, y no verá lo que tú no hayas confirmado todavía.

**¿Y con hilos virtuales?** Cada tarea estrena hilo, así que el fallo 2 casi desaparece. El fallo 1 sigue igual.

## Error típico

Cambiar a `InheritableThreadLocal`. Copia el valor **cuando se crea el hilo**, no cuando se le da trabajo. En un grupo, el hilo se queda para siempre con el valor de quien provocó su creación. En las primeras pruebas funciona, que es lo peligroso.

Es la primera idea de muchas IA cuando dices «el usuario es nulo en `@Async`». También lo es `MODE_INHERITABLETHREADLOCAL` en Spring Security, que es lo mismo.

## Fuentes

- [Spring Framework: TaskExecutor](https://docs.spring.io/spring-framework/reference/integration/scheduling.html#scheduling-task-executor)
- [Java SE 25: ThreadLocal](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/ThreadLocal.html)
- [SLF4J: MDC](https://www.slf4j.org/api/org/slf4j/MDC.html)
