---
id: memoria-jvm
title: "Dónde está la memoria"
minutes: 8
sources:
  - https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5
  - https://docs.oracle.com/en/java/javase/25/gctuning/ergonomics.html
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html
---
## Por qué importa

Das 512 MB a tu contenedor y pones `-Xmx512m`. Funciona en las pruebas y, con carga, desaparece sin un solo error de Java. Lo ha matado el sistema, porque el proceso usa más que el *heap*.

## Idea central

| Zona | Qué guarda | De quién es |
| --- | --- | --- |
| **Heap** | Los objetos | De todos los hilos |
| **Pila** (*stack*) | Las llamadas en curso y sus variables locales | Una por hilo |
| **Metaspace** | Las clases cargadas | De todos |
| El resto | El código compilado, buffers de red, el propio recolector | De la JVM |

`var visit = new Visit(…)` deja el objeto en el heap y la referencia en la pila. Al volver del método, la referencia desaparece. El objeto se queda hasta que alguien comprueba que nadie más lo usa: el recolector, en la lección siguiente.

Cada zona se agota a su manera, y el mensaje dice dónde mirar:

| Mensaje | Causa probable |
| --- | --- |
| `OutOfMemoryError: Java heap space` | Demasiados objetos vivos, o poco heap |
| `StackOverflowError` | Un método que se llama a sí mismo sin fin |
| `OutOfMemoryError: Metaspace` | Clases que se crean sin parar |
| `OutOfMemoryError: unable to create native thread` | Demasiados hilos de plataforma |
| Ningún mensaje, y el contenedor sale con código **137** | Algo lo ha matado a la fuerza; casi siempre, el sistema por pasarse de memoria |

Si no dices nada, el heap máximo es **una cuarta parte** de la memoria. En un contenedor con límite, la JVM mira el del contenedor. Con 512 MB serían 128: es prudente, y se suele quedar corto. Puedes subirlo sin escribir un número fijo:

```bash
java -XX:MaxRAMPercentage=65 -jar agenda.jar
```

Nunca le des el 100 %: los hilos, las clases y los buffers van aparte. ¿Cuánto dejar? Mídelo con carga, no lo copies.

Para ver lo que hay ahora:

```bash
jcmd 12345 GC.heap_info
jcmd 12345 VM.flags
```

Un `OutOfMemoryError` no apaga la aplicación: muere el hilo que pedía memoria y el resto sigue, quizá a medias. En un servidor que alguien vuelve a levantar, `-XX:+ExitOnOutOfMemoryError` es más honesto.

## Error típico

Subir `-Xmx` cada vez que falla. Si los objetos no se sueltan nunca, solo retrasas la caída. Antes de subirlo, mira si el uso **vuelve a bajar** (lección 14).

Las IA suelen copiar una ristra de opciones de otro blog, muchas de versiones antiguas. Empieza sin ninguna, mide y añade una cada vez, sabiendo para qué.

## Fuentes

- [Especificación de la JVM: zonas de memoria](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5)
- [Java SE 25: valores por defecto](https://docs.oracle.com/en/java/javase/25/gctuning/ergonomics.html)
- [Java SE 25: opciones de java](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html)
