---
id: mirar-dentro-de-la-jvm
title: "Mirar dentro de un Java en marcha"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html
  - https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html
---
## Por qué importa

El servicio de la cartelera se reinicia cada dos días. Siempre a distinta hora y sin un error en los logs. Alguien ha programado un reinicio cada noche y todo el mundo contento. Dentro hay algo que crece, y la JVM puede decir qué es.

## Idea central

En 1.4 usaste `jcmd` sobre un Java de tu ordenador. En un contenedor hay un obstáculo: la imagen solo lleva el JRE, sin herramientas. Se traen desde **otro** contenedor que comparta sus procesos:

```text
docker run --rm --pid=container:cartelera --cap-add SYS_PTRACE \
  eclipse-temurin:25-jdk jcmd 1 GC.class_histogram
```

`--pid=container:` le deja ver los procesos del otro, donde Java es el 1. `SYS_PTRACE` es el permiso para hablar con él. Es una herramienta de tu ordenador o de alguien con permiso, no algo que se deje puesto.

**¿Está parado? Un volcado de hilos.** `jcmd 1 Thread.print`. También vale mandar la señal `QUIT`, que no mata a Java, sino que le hace escribir los hilos en sus logs: `docker kill -s QUIT cartelera`. Saca tres, con cinco segundos entre ellos. Si cuarenta hilos siguen en la misma línea, ahí está el atasco. Lee de abajo arriba hasta encontrar **tu** código.

**¿Crece? Un histograma de clases.** `GC.class_histogram` recoge primero la basura y cuenta lo que queda vivo:

```text
 num     #instances         #bytes  class name
   1:       1204332       38538624  cine.Poster
```

Un millón de carteles en un cine con doce salas. Saca otro más tarde, **con la misma carga**, y mira qué clase ha crecido. Las `String` y los `byte[]` siempre salen arriba: busca la primera clase tuya.

**La forma de la gráfica** de memoria lo dice antes. Dientes de sierra que vuelven al mismo suelo: sano. El suelo sube un poco cada día: una fuga.

**¿Quién los retiene?** Un volcado completo (`GC.heap_dump /tmp/x.hprof`, que queda dentro del contenedor observado: se saca con `docker cp`) abierto con una herramienta como VisualVM o Eclipse MAT enseña el camino hasta quien los guarda. Casi siempre es un mapa o una lista `static`, o de un componente único, donde se mete y nunca se saca. Ese fichero contiene los datos de tus clientes: trátalo como tal.

**Una caché sin límite es una fuga con buen nombre.** Necesita un tope de entradas, una caducidad y una **clave** con la que se acierte. Antes de arreglarla, mide cuántas veces acierta y cuánto ahorra: no todas hacen falta.

## Error típico

Dar más memoria. Con el doble, la caída llega en cuatro días en vez de dos, y será más difícil de ver.

Una IA sugiere opciones del recolector de basura. Si algo está retenido, ningún recolector lo puede soltar.

## Fuentes

- [Java 25: la orden jcmd](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html)
- [Java 25: encontrar fugas de memoria](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html)
