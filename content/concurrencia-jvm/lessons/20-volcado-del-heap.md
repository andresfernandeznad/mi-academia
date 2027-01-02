---
id: volcado-del-heap
title: "Leer un volcado de memoria"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html
  - https://eclipse.dev/mat/
outside:
  open: "La guía del taller «La aplicación que se atasca», en tu ordenador."
  how: "Objetivo «Cada tres días hay que reiniciarla». Abre el volcado y mira las claves."
  learn: "A ir de «se queda sin memoria» al campo que la sujeta."
  workshop: true
---
## Por qué importa

El histograma dice que hay 900 MB en `[B`: bytes. ¿De quién? En [Encontrar una fuga](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/fugas-de-memoria) bastaba con buscar la primera clase tuya. Cuando lo que ocupa son textos y números de otros, hace falta el volcado completo, y saber qué pedirle.

## Idea central

**Antes, ¿es una fuga?** Hay tres cosas que acaban en `OutOfMemoryError` y se arreglan distinto:

| | Qué se ve | Arreglo |
| --- | --- | --- |
| **Fuga** | El suelo, después de limpiar, sube durante horas o días | Que algo deje de guardar |
| **Pico** | Va bien y revienta en un momento concreto: un informe, un fichero | Hacerlo por partes |
| **Poco sitio** | El suelo es alto y **estable**, y limpia sin parar | Ahora sí, más memoria |

Dar más memoria a una fuga solo retrasa la caída. Si con el doble aguanta el doble de días, ya sabes que es una fuga.

**Sacarlo:** `jcmd 12345 GC.heap_dump /tmp/agenda.hprof`. La aplicación se para mientras lo escribe. Lleva dentro datos de clientes y contraseñas: no lo subas a ningún sitio y bórralo al terminar.

**Abrirlo** con Eclipse Memory Analyzer o con VisualVM. Cuatro ideas bastan para leerlo:

**1. Tamaño propio y retenido.** El propio es lo que ocupa el objeto: un mapa, unos 50 o 60 bytes. El **retenido** es todo lo que se liberaría si desapareciera: el mapa y lo que solo él sujeta, 850 MB. Ordena siempre por el retenido.

**2. El árbol de dominadores.** Es la lista ordenada así. Arriba sale quien sujeta la memoria, aunque él no pese nada. En una fuga suele haber **una línea** muy por encima del resto:

```text
Class Name                                    | Retained Heap | Percentage
es.agenda.report.ReportService @ 0xe0a4f8     |   861,402,112 |     84.12%
└ java.util.concurrent.ConcurrentHashMap      |   861,401,960 |     84.12%
  └ … 41.380 entradas                         |
```

**3. El camino hasta la raíz.** Botón derecho sobre un objeto, *Path to GC Roots*, **excluyendo las referencias débiles**. Una raíz es algo que Java no puede borrar: un hilo en marcha o un campo `static`. De ahí cuelgan, entre otros, los componentes de Spring. El camino dice por qué sigue vivo:

```text
byte[] → Report → ConcurrentHashMap$Node → ConcurrentHashMap → ReportService.recent
```

Ese `recent` es el campo que hay que mirar.

**4. Las entradas.** Abre unas cuantas del mapa y mira **las claves**. Ahí está la mitad del diagnóstico. ¿Son las que esperabas? ¿Hay muchas que tendrían que ser la misma? Una caché cuya clave incluye algo que cambia siempre, como un identificador de sesión o un objeto sin `equals`, **no acierta nunca** y solo guarda. Es fuga y además no sirve de nada.

**¿Dudas?** Saca otro volcado un rato después y compáralos: Memory Analyzer sabe restar histogramas. Lo que ha crecido es lo que buscas.

**El arreglo de una caché** son tres decisiones, y hacen falta las tres:

- **La clave:** solo lo que cambia la respuesta.
- **Cuándo caduca:** y que lo caducado **se borre**, no solo que deje de usarse.
- **Cuántos como mucho:** lo que entra de fuera no tiene límite si no lo pones tú. Un `LinkedHashMap` con `removeEldestEntry` sirve para algo pequeño, con un cerrojo; para lo demás, una librería como Caffeine.

Y guarda lo que vayas a usar, no la respuesta entera de la que lo sacaste.

## Error típico

Ver una caché en lo alto del árbol y quitarla. Puede que sea lo que mantiene a flote a la base de datos. La pregunta es qué regla le falta.

A una IA no le puedes pasar el volcado, ni deberías. Pásale la línea del árbol, el camino hasta la raíz y **tres claves de ejemplo**, sin datos reales, con la clase que las guarda.

## Fuentes

- [Java SE 25: fugas de memoria](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html)
- [Eclipse Memory Analyzer](https://eclipse.dev/mat/)
