---
id: tests-que-fallan-a-veces
title: "Tests que fallan a veces"
minutes: 9
sources:
  - https://martinfowler.com/articles/nonDeterminism.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Clock.html
---
## Por qué importa

`remindsAfterSevenDays` falla los lunes. Nadie sabe por qué, así que los lunes se repite. Un lunes falla por un motivo de verdad, se repite hasta que sale verde y el fallo llega a los clientes. Un test que miente a veces enseña a no creer a ninguno.

## Idea central

Un test que unas veces pasa y otras no, **sin que cambie el código**, se llama *flaky*. Siempre hay una causa, y casi siempre es una de estas:

| Causa | Cómo se nota | Arreglo |
| --- | --- | --- |
| **El reloj** | Falla de noche, a fin de mes, en otra zona | El tiempo entra desde fuera |
| **Esperar a ojo** | Falla cuando la máquina va cargada | Esperar a que pase algo, no un rato |
| **Datos compartidos** | Falla según el orden, o la segunda vez | Cada test crea los suyos |
| **El orden** de algo que no lo tiene | Falla al cambiar de versión | Ordenar, o comparar sin orden |
| **Lo de fuera** | Falla cuando se cae otra web | Un doble |
| **El azar** | Falla una vez de cada cien | Fijar la semilla o elegir el valor |

**El reloj es la más común.** Si una clase llama a `Instant.now()`, su resultado depende de cuándo la ejecutes. Java trae la solución, `Clock`:

```java
class Reminders {
  private final Clock clock;
  Reminders(Clock clock) { this.clock = clock; }

  boolean due(Repair repair) {
    return clock.instant().isAfter(repair.readyAt().plus(7, DAYS));
  }
}
```

La aplicación le da `Clock.systemUTC()`, y el test, el que quiera:

```java
Clock noon = Clock.fixed(Instant.parse("2027-03-08T12:00:00Z"), ZoneOffset.UTC);
```

Ahora puedes probar el segundo exacto en que se cumple el plazo, hoy y dentro de diez años.

**`Thread.sleep(2000)` es perder siempre dos segundos y fallar a veces igual.** Espera a una condición con un límite: «hasta que el aviso esté guardado, como mucho 5 segundos». Si se cumple en 20 ms, sigue en 20 ms. Para eso están Awaitility en Java, y los `expect` de Playwright, que ya reintentan solos.

**Comparte lo caro, nunca los datos.** Arrancar la base de datos una vez para todos está bien. Que un test cuente con lo que dejó otro, no: ejecútalo solo y verás si se sostiene.

**Mientras lo arreglas,** sácalo de la suite y apúntalo con fecha. Uno que se ignora en rojo contamina a los demás.

## Error típico

Añadir un reintento automático a todo. Baja el ruido y esconde los fallos de verdad que ocurren a veces, como dos peticiones que se pisan. Un fallo intermitente puede estar **en el código** y no en el test.

Una IA ante un test inestable sube el `sleep` o añade el reintento, porque así deja de fallar. Pídele la causa antes que el arreglo.

## Fuentes

- [Martin Fowler: tests no deterministas](https://martinfowler.com/articles/nonDeterminism.html)
- [Java: Clock](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Clock.html)
