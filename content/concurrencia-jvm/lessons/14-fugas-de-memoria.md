---
id: fugas-de-memoria
title: "Encontrar una fuga de memoria"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html
outside:
  open: "Un terminal en la carpeta «assignment» de tu copia de HelpDesk IA."
  how: "Ejecuta «java -Xmx128m -Xlog:gc lab/Leak.java» y mira cuánto queda después de cada limpieza. Desde otro terminal, saca dos histogramas separados por medio minuto y compáralos antes de abrir el código."
  learn: "A distinguir una fuga de un uso normal y a saber qué clase se acumula."
  project: true
---
## Por qué importa

La aplicación va bien el lunes, lenta el jueves y cae el sábado. Alguien programa un reinicio cada noche y el problema «desaparece». En un lenguaje con recolector también hay fugas: son objetos que **ya no quieres, pero a los que algo sigue apuntando**.

## Idea central

Los sospechosos se repiten:

- Un mapa `static`, o un campo de un servicio, que hace de caché y **nunca quita** nada.
- Alguien que se apunta a unos avisos y no se borra.
- Un `ThreadLocal` sin `remove()` en hilos que se reutilizan.
- La cola sin límite de un ejecutor.

**Paso 1: ¿es una fuga?** Mira en el log del recolector lo que queda **después** de limpiar. Si cada vez vuelve al mismo suelo, es uso normal. Si el suelo sube sin parar con la misma carga, hay fuga.

```text
Pause Young … 29M->6M(128M)
Pause Young … 50M->50M(87M)
Pause Young … 115M->115M(128M)
```

Mira el suelo durante un buen rato: una limpieza joven no quita lo que ya sobra en la generación vieja, así que puede subir un poco antes de volver a bajar.

**Paso 2: ¿qué se acumula?** Un histograma dice cuántos objetos hay de cada clase:

```bash
jcmd 12345 GC.class_histogram | head -20
```

Pedirlo provoca una limpieza completa: lo que sale está vivo de verdad.

Arriba casi siempre estarán `[B` (bytes) y `String`: son la materia prima de todo. Saca **dos** con un rato entre medias y busca **la primera clase tuya** que crece.

**Paso 3: ¿quién la sujeta?** Un volcado guarda el heap entero:

```bash
jcmd 12345 GC.heap_dump /tmp/agenda.hprof
```

Ábrelo con una herramienta como Eclipse Memory Analyzer y pide el camino hasta la raíz: suele terminar en el campo culpable. Paso a paso, en [Leer un volcado de memoria](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/volcado-del-heap). El volcado **para la aplicación** mientras se escribe y contiene **datos reales**, también contraseñas y datos de clientes. Trátalo como una copia de la base de datos.

Para tenerlo cuando falle de madrugada: `-XX:+HeapDumpOnOutOfMemoryError`.

Si lo que va mal no es la memoria sino el tiempo, **Java Flight Recorder** graba qué hacía la JVM con muy poco coste: `jcmd 12345 JFR.start duration=60s filename=agenda.jfr`. Se abre con JDK Mission Control, o se lee en la terminal: [El procesador al 100 %](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/procesador-al-maximo).

**El arreglo** es decidir cuándo sobra cada cosa: un tamaño máximo, una caducidad, o guardar el resumen en lugar de cada elemento. Una caché sin esa regla es una fuga con buen nombre.

## Error típico

Mirar el histograma, ver `[B` arriba y concluir «son los `String`». Eso no dice quién los guarda.

Una IA suele proponer `WeakHashMap` o un `clear()` cada noche. Lo primero borra cuando quiere el recolector, no cuando a ti te conviene; lo segundo vuelve a ser el reinicio nocturno. Pídele **qué regla decide** que un dato ya no hace falta.

## Fuentes

- [Java SE 25: diagnosticar fugas de memoria](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html)
- [Java SE 25: jcmd](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html)
