---
id: leer-una-traza
title: "Leer una traza: de la excepción a la causa"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Throwable.html
  - https://openjdk.org/jeps/358
---
## Por qué importa

Llega una incidencia con ochenta líneas de traza pegadas. Quien sabe leerla va a la línea correcta en un minuto; quien no, busca el texto en internet y prueba arreglos al azar. Es lo primero que se hace con casi cualquier fallo en producción.

## Idea central

Una **traza** es la pila de llamadas en el momento en que se creó la excepción. Cada `at` es un método, y el de arriba es el más reciente.

```text
Exception in thread "main" IllegalStateException: No se pudo cargar la agenda
    at clinica.Agenda.cargar(Agenda.java:41)
    at clinica.Main.main(Main.java:12)
Caused by: java.time.format.DateTimeParseException: Text '31/02' could not be parsed
    at java.base/java.time.format.DateTimeFormatter.parse(DateTimeFormatter.java:1945)
    at java.base/java.time.LocalDate.parse(LocalDate.java:429)
    at clinica.LectorCitas.fecha(LectorCitas.java:27)
    at clinica.Agenda.cargar(Agenda.java:38)
    ... 1 more
```

Léela en este orden:

1. **El último `Caused by`.** Es el fallo original. Los de encima son envoltorios que explican qué se intentaba hacer.
2. **Su tipo y su mensaje.** Aquí, un texto que no es una fecha: `31/02`.
3. **La primera línea de tu código** bajo ese `Caused by`. Aquí, `LectorCitas.java:27`. Las de `java.base` o de un framework solo dicen por dónde pasó.
4. **Quién le dio el dato malo.** La línea 27 es donde se notó. La causa puede ser el fichero o quien lo llamó.

`... 1 more` no oculta información: esas líneas son las mismas que ya salen al final de la excepción de arriba.

`Suppressed:` es otra cosa: una segunda excepción ocurrida **al cerrar** un recurso. La principal sigue siendo la otra.

Desde Java 14, `NullPointerException` dice qué era `null`:

```text
Cannot invoke "Medico.sala()" because the return value of "java.util.Map.get(Object)" is null
```

Traducido: el mapa no tiene esa clave, o la tiene con valor `null`. El mensaje ya ha descartado el resto de la línea.

Hay errores que **no apuntan a tu código, sino al build**. `NoSuchMethodError`, `ClassNotFoundException` y `NoClassDefFoundError` suelen decir que se compiló con una versión de una librería y se ejecuta con otra, o sin ella. Se investigan con lo que verás en la lección «Dependencias».

## Error típico

Leer solo la primera línea. «No se pudo cargar la agenda» suena a problema de permisos o de red, y la causa era una fecha.

También lo es arreglar donde salta. Añadir `if (medico != null)` en la línea del fallo quita la traza y deja el problema: la cita se queda sin sala y nadie lo sabe. Antes de tocar nada, pregúntate por qué llegó ahí un `null`. Las IA proponen ese `if` casi siempre, porque solo ven la línea que falla.

## Fuentes

- [Javadoc de Throwable](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Throwable.html)
- [JEP 358: mensajes útiles de NullPointerException](https://openjdk.org/jeps/358)
