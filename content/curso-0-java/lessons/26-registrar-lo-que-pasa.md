---
id: registrar-lo-que-pasa
title: "Logs con SLF4J"
minutes: 8
sources:
  - https://www.slf4j.org/manual.html
  - https://www.slf4j.org/faq.html
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "Añade SLF4J con una implementación y registra qué lee el programa y qué descarta, sin cambiar lo que recibe Contabilidad."
  learn: "A dejar un programa que explica qué ha hecho cuando nadie estaba mirando."
  workshop: true
---
## Por qué importa

Un proceso nocturno ha fallado. El log dice «Error» cuatrocientas veces. No dice en qué fichero ni con qué pedido. Un buen log ahorra pedirle a alguien que lo repita, y a menudo no se puede repetir.

## Idea central

**SLF4J** es una fachada: tu código llama siempre a la misma API y debajo se pone la implementación, como Logback. Si solo está la API y ninguna implementación, avisa al arrancar y **no escribe nada**.

```java
private static final Logger log = LoggerFactory.getLogger(Importador.class);

log.info("Importados {} socios de {}", socios.size(), fichero);
```

Los `{}` se rellenan en orden. El texto solo se monta si ese nivel está activo, así que no concatenes con `+`.

**Niveles,** según quién tiene que hacer algo:

| Nivel | Cuándo |
| --- | --- |
| `ERROR` | algo no se ha hecho y alguien debe mirarlo |
| `WARN` | raro, pero el programa ha seguido: una línea descartada |
| `INFO` | los pasos importantes: empieza, termina, cuántos |
| `DEBUG` | detalle para investigar; apagado en producción |

**Las excepciones, como último argumento y sin `{}`:**

```java
log.error("No se pudo importar {}", fichero, e);   // con la traza completa
log.error("No se pudo importar " + e.getMessage()); // sin traza: has perdido la causa
```

**Registra o relanza, no las dos.** Si cada capa hace `log.error` y vuelve a lanzar, un fallo sale cinco veces y parecen cinco. Lo registra quien decide qué hacer con él, normalmente la capa más externa.

**Pon el dato que permite encontrar el caso:** el pedido, el fichero, la línea. «Línea 418 de socios.csv descartada: fecha vacía» se puede atender sin abrir el código.

**Nunca** contraseñas, tokens ni datos personales. Los logs se copian a muchos sitios y los lee más gente que la base de datos. Un identificador interno basta.

El log no es la salida del programa. Lo que lee un usuario o lee otro programa va por `System.out` o por un fichero; los logs, aparte.

Logback escribe por defecto en `System.out` y desde `DEBUG`. El destino y el nivel se cambian sin tocar el código, en `src/main/resources/logback.xml`:

```xml
<configuration>
  <appender name="STDERR" class="ch.qos.logback.core.ConsoleAppender">
    <target>System.err</target>
    <encoder><pattern>%d{HH:mm:ss} %-5level %logger{0} - %msg%n</pattern></encoder>
  </appender>
  <logger name="club.importar" level="DEBUG"/>
  <root level="INFO"><appender-ref ref="STDERR"/></root>
</configuration>
```

Así subes a `DEBUG` solo el paquete que investigas.

## Error típico

Registrar para callar: `catch (Exception e) { log.error("Error", e); }` y seguir como si nada. Queda escrito, sí, y el programa continúa con datos a medias. Decide primero qué debe pasar; registrar es lo segundo.

Las IA llenan el código de `log.info("Entrando en el método")`. Con miles de líneas así no se encuentra la que importa. Quita las que no responderían a ninguna pregunta.

## Fuentes

- [Manual de SLF4J](https://www.slf4j.org/manual.html)
- [SLF4J: preguntas frecuentes](https://www.slf4j.org/faq.html)
