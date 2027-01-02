---
id: recolector-de-basura
title: "El recolector de basura"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/gctuning/garbage-collector-implementation.html
  - https://docs.oracle.com/en/java/javase/25/gctuning/available-collectors.html
---
## Por qué importa

Tu API responde en 40 ms y, de vez en cuando, en 900. Mismo código y misma consulta. Una de las causas posibles es que la JVM ha parado para limpiar memoria. En dos minutos puedes saber si es eso o dejar de sospechar.

## Idea central

El recolector parte de las **raíces**, como las variables de los hilos en marcha y los campos `static`, y sigue las referencias. Lo que alcanza está vivo; el resto se puede tirar. No cuenta referencias, así que dos objetos que solo se apuntan entre sí también se van.

Se apoya en una observación: **casi todos los objetos mueren jóvenes**. Los de una petición sobran en cuanto respondes. Por eso divide el heap:

- **Generación joven:** donde nacen. Se limpia a menudo y rápido, porque solo cuesta lo que **sobrevive**.
- **Generación vieja:** los que aguantan varias limpiezas. Se revisa de tarde en tarde.

Crear objetos pequeños de vida corta es barato. Lo caro es guardar muchos.

**Las pausas.** En parte de ese trabajo, todos los hilos se paran. Cada recolector negocia entre pausas cortas y trabajo total:

| Recolector | Para qué |
| --- | --- |
| **G1** | El de por defecto en un servidor. Equilibrado: intenta que cada pausa no pase de 200 ms |
| **ZGC** | Pausas de menos de un milisegundo, a cambio de más procesador |
| **Parallel** | Procesos por lotes: importa acabar antes, no las pausas |
| **Serial** | Programas pequeños. Java 25 lo elige solo si ve un procesador o menos de 1.792 MB |

Lo último sorprende en un contenedor pequeño: crees que usas G1 y no. Compruébalo en la primera línea del log:

```bash
java -Xlog:gc -jar agenda.jar
```

```text
[0.007s][info][gc] Using G1
[0.455s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 29M->6M(128M) 7.377ms
```

Se lee así: había 29 MB, quedan 6, el heap mide ahora 128 y paró 7,4 ms. Lo que importa es **lo que queda** después de limpiar, y si sube con el tiempo.

Un `Pause Full` es la limpieza completa, con todo parado. Si se repiten en G1, falta heap o sobra lo que guardas.

## Error típico

Llamar a `System.gc()` «para liberar memoria». Pide una limpieza completa, normalmente con pausa, cuando nadie la necesitaba. Y si el objeto sigue referenciado, no lo borra.

Otra confusión es ver el heap en 400 de 512 MB y creer que va justo. El recolector espera a que haga falta: esa cifra, sola, no dice nada. Si una IA te propone cambiar de recolector, pídele antes la línea del log que lo justifica.

## Fuentes

- [Java SE 25: generaciones](https://docs.oracle.com/en/java/javase/25/gctuning/garbage-collector-implementation.html)
- [Java SE 25: recolectores disponibles](https://docs.oracle.com/en/java/javase/25/gctuning/available-collectors.html)
