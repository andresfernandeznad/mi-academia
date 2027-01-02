---
id: procesador-al-maximo
title: "El procesador al 100 %"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/jfr.html
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/regex/Pattern.html
outside:
  open: "La guía del taller «La aplicación que se atasca», en tu ordenador."
  how: "Objetivo «Al cien por cien». Graba con Flight Recorder mientras está ocurriendo."
  learn: "A ir del procesador al 100 % a la línea que lo gasta."
  workshop: true
---
## Por qué importa

El panel enseña el procesador al 100 % desde las seis de la tarde. Nadie ha desplegado. Aquí los hilos no esperan: trabajan, y mucho, en algo que no acaba. Hay que llegar del número del panel a una línea de código.

## Idea central

**1. ¿Quién lo gasta?** Tres sospechosos, y se descartan rápido:

| Sospechoso | Cómo se ve |
| --- | --- |
| Otro proceso | `top`, o el administrador de tareas |
| El recolector de basura | Limpiezas sin parar en su log. Es un problema de memoria, no de cálculo |
| Vuestro código | Uno o varios hilos con mucho `cpu=` |

**2. ¿Qué hilo?** Cada hilo del volcado lleva el tiempo de procesador que ha gastado desde que nació:

```text
"http-nio-8080-exec-7" #24 … cpu=6174.75ms elapsed=6.18s … runnable
```

`cpu` casi igual que `elapsed`: no ha parado ni un momento. En un hilo viejo, el total no basta: saca otro volcado diez segundos después y **resta**. Si ha subido diez segundos, es él.

Una pista con la cuenta hecha: en un servidor de 4 procesadores, **25 % fijo es un hilo** sin parar. Otra vuelta de la misma avería, 50 %. Si sube a escalones, algo se queda enganchado en cada petición.

**3. ¿Qué hace?** El mismo volcado enseña su pila. Para no fiarte de una foto, graba con Java Flight Recorder, que se puede usar en producción:

```bash
jcmd 12345 JFR.start duration=30s filename=/tmp/agenda.jfr
jfr view hot-methods /tmp/agenda.jfr
```

La segunda orden, cuando pasen los 30 segundos. Dice en qué métodos estaba la JVM:

```text
Method                                              Samples Percent
java.util.regex.IntHashSet.contains(int)                221  56.09%
java.util.regex.Pattern$GroupTail.match(…)              129  32.74%
```

**Casi siempre sale algo del JDK,** no vuestro. Falta saber quién lo llama. `jfr print --events jdk.ExecutionSample --stack-depth 64` enseña las pilas, o ábrelo con JDK Mission Control: busca la primera línea de vuestro paquete.

**Si no sale ninguna,** la pila era más honda que lo grabado: Flight Recorder guarda 64 niveles, y una expresión regular puede usar más de cien. Mira ese mismo hilo en el volcado, que la trae mucho más larga. O, antes de la primera grabación, ejecuta `jcmd 12345 JFR.configure stackdepth=1024` y pide esa misma profundidad a `jfr print`.

Es un **muestreo**: mira cada 20 milisegundos quién trabaja, unas 50 veces por segundo. Dice dónde se va el tiempo, no cuántas veces se llama a un método. Y los que esperan no salen.

**4. Las causas de siempre:**

- Un bucle que no avanza con cierto dato, o que pregunta sin descanso «¿ya?, ¿ya?».
- Trabajo que crece con el cuadrado: una lista recorrida dentro de otra. Con 100 no se nota y con 50.000, sí.
- Hacer mil veces lo que bastaba una: compilar una expresión, ordenar o convertir a JSON dentro del bucle.
- **Una expresión regular que prueba demasiados caminos.**

**Esa última merece detalle.** Un código de avería son palabras con guiones, en grupos separados por `;`:

```java
Pattern.compile("^(([a-z]+-?)+;?)+$")
```

Con `caldera-en-zona-norte;urgente` tarda milisegundos. Con `reparacion-urgente-de-caldera-en-zona-norte!`, que no es válido, no acaba. Como el guion es opcional, `caldera` se puede partir en `c-a-l-d-e-r-a` de muchísimas maneras, y antes de decir que no, **las prueba todas**. Cada letra más lo dobla.

La señal es una **repetición dentro de otra** que puede encajar el mismo texto de varias formas, y un texto que **no** encaja al final. Java recorta algunos de estos casos por su cuenta, pero no todos: no te apoyes en eso.

El arreglo es que solo haya **una** manera de leerlo: que el separador sea obligatorio entre palabras.

```java
Pattern.compile("[a-z]+(?:[-;][a-z]+)*[-;]?")
```

O renunciar a la expresión y usar `split`. Antes de cambiarla, escribe un test con lo que aceptaba y rechazaba: es fácil que la nueva no diga lo mismo. Aquí, por ejemplo, la vieja aceptaba `zona-;urgente` y la nueva no. Decide si eso era querido. Y limita la longitud de lo que llega de fuera. Con esto también se tumba un servidor a propósito: se llama **ReDoS**.

## Error típico

Poner un servidor más grande. El hilo enganchado gastará un procesador mejor, y el siguiente, otro.

Si a una IA le pides «una expresión que valide esto», a menudo te da una con repeticiones anidadas, y los ejemplos que propone **encajan todos**. Pruébala con un texto largo que falle en el último carácter y con un plazo en el test.

## Fuentes

- [Java SE 25: jfr](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jfr.html)
- [Java SE 25: jcmd](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html)
- [Java SE 25: Pattern](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/regex/Pattern.html)
