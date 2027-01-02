---
id: opentelemetry-en-spring
title: "OpenTelemetry en Spring Boot"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/actuator/observability.html
  - https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot
  - https://github.com/grafana/docker-otel-lgtm
outside:
  open: "Tu editor y una terminal con Docker, sobre cualquier proyecto con Spring Boot 4."
  how: "Sigue los cuatro pasos de la lección, haz tres peticiones y búscalas en Grafana, en http://localhost:3000, con usuario y contraseña «admin»."
  learn: "A ver por primera vez tus propias métricas y trazas, antes de usarlas en el proyecto."
---
## Por qué importa

El cine usa hoy una herramienta de observabilidad y el año que viene quizá otra, más barata. Si el programa habla el idioma de una marca, cambiar es reescribir. OpenTelemetry es el idioma común: el programa lo habla, y quien escucha puede ser cualquiera.

## Idea central

Hay tres piezas: el **programa**, que produce los datos; un **protocolo** para enviarlos, OTLP, por el puerto 4318; y quien los **recibe** y los enseña. Para probar, la imagen `grafana/otel-lgtm` trae todo lo de recibir en un solo contenedor. Es para aprender y para desarrollo, no para producción.

**A mano, con la guía de la academia:**

**1. Las dependencias.** Actuator, el arrancador de OpenTelemetry y, para ver el SQL dentro de las trazas, una de otro proyecto (mira la última versión en Maven Central):

```xml
<artifactId>spring-boot-starter-actuator</artifactId>
<artifactId>spring-boot-starter-opentelemetry</artifactId>

<groupId>net.ttddyy.observation</groupId>
<artifactId>datasource-micrometer-spring-boot</artifactId>
<version>2.3.1</version>
```

**2. Quien escucha.** Un servicio más en `compose.yaml`, con la imagen `grafana/otel-lgtm` y el puerto 3000 publicado en `127.0.0.1`.

**3. Decirle adónde enviar.** Con una variable que es la misma en todos los lenguajes:

```text
OTEL_EXPORTER_OTLP_ENDPOINT=http://nombre-del-servicio:4318
```

Spring la entiende desde la versión 4.1. El nombre del programa sale de `spring.application.name`.

**4. Verlo todo mientras aprendes.** Guarda todas las trazas, en `application.yaml`, y envía las métricas cada diez segundos en vez de cada minuto, con una variable:

```yaml
management.tracing.sampling.probability: 1
```

```text
OTEL_METRIC_EXPORT_INTERVAL=10000
```

**Dónde mirar en Grafana:** «Explore», arriba a la izquierda. Con la fuente Prometheus, las métricas. Con Tempo, las trazas: en «Search», elige tu servicio. Pulsa una y verás la cascada.

**Si no llega nada,** ve por orden: ¿dice el log del programa adónde las envía?, ¿hay errores de exportación?, ¿resuelve ese nombre desde su contenedor?, ¿has esperado el intervalo? Sin la variable, el programa funciona igual y no envía trazas, pero las métricas lo intentan en `localhost:4318` y dejan un error en el log cada vez. Te pasará al arrancarlo fuera de Compose. Se apaga con `management.otlp.metrics.export.enabled: false` en ese arranque.

**Los logs** no se mandan solos por esta vía: Spring los escribe en la salida estándar y necesitan una pieza más. En muchas empresas es la plataforma quien recoge esa salida.

## Error típico

Montar a la vez el agente de OpenTelemetry, el arrancador de Spring y una tercera biblioteca de un tutorial: todo sale por duplicado. Con el arrancador basta.

Una IA mezcla épocas. Te propondrá Sleuth o Zipkin, o propiedades de Spring Boot 3 que ya no existen. No dan error: se ignoran. Pide que cite la página de **tu** versión.

## Fuentes

- [Spring Boot: observabilidad](https://docs.spring.io/spring-boot/reference/actuator/observability.html)
- [Spring: OpenTelemetry con Spring Boot](https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot)
- [Grafana: la imagen otel-lgtm](https://github.com/grafana/docker-otel-lgtm)
