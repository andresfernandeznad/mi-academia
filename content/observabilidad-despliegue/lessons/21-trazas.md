---
id: trazas
title: "Trazas: el viaje de una petición"
minutes: 9
sources:
  - https://opentelemetry.io/docs/concepts/signals/traces/
  - https://www.w3.org/TR/trace-context/
  - https://docs.spring.io/spring-boot/reference/actuator/tracing.html
---
## Por qué importa

Comprar una entrada tarda tres segundos. Pasan por ahí la API, el programa de asientos, el de pagos y dos bases de datos. Las métricas dicen que es lento. La traza dice **dónde se van los tres segundos**.

## Idea central

Una **traza** es el viaje completo de una petición. Está hecha de **tramos** (*spans*): cada uno es un trabajo con principio, fin y un padre. Dibujados, forman una cascada:

```text
POST /api/sales               ████████████████████████  3.010 ms
  select … from sessions      █                            12 ms
  GET /seats                   ██████████████████████   2.880 ms
    (asientos) select …         █                          15 ms
  insert into sales                                  █      9 ms
```

**Cómo se lee:**

- **El hueco más largo** es donde hay que mirar.
- **Un tramo sin hijos que dura mucho** es trabajo o espera de ese sitio. Aquí, el programa de asientos tarda 2.880 ms y su consulta solo 15: el problema está en él, pero no en su base de datos.
- **Una escalera** de tramos cortos e iguales, uno detrás de otro, es algo que se repite. Diez, cien, mil veces. Cada uno es rápido, y juntos no.
- **Una espera antes del primer `select`** suele ser la cola de las conexiones.
- **Dos llamadas seguidas que no dependen entre sí** se podrían hacer a la vez.

**Cómo se unen dos programas.** Quien llama añade una cabecera HTTP con el número de la traza y el de su tramo:

```text
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

Es un estándar, así que da igual en qué lenguaje esté el otro. Con Spring se añade sola **si el cliente HTTP lo ha construido Spring**: hay que recibir el `RestClient.Builder` en el constructor. Un cliente creado a mano, con `RestClient.create()` o con `new`, no sabe nada de trazas, y el viaje se parte en dos.

**No se guardan todas.** Spring guarda por defecto una de cada diez (`management.tracing.sampling.probability`). En tu ordenador, pon `1` y las verás todas. En producción, un porcentaje basta para lo habitual; lo malo es que la que buscas puede no estar.

**Logs, métricas y trazas se completan.** La métrica avisa («el p95 ha subido»), la traza sitúa («es la llamada a asientos») y el log explica («ha contestado 500 por esto»). El `traceId` une los dos últimos.

## Error típico

Guardar en los tramos el cuerpo de la petición, «por si acaso». Son datos personales en un sistema más.

Una IA crea tramos a mano para cada método. Casi todo lo útil (HTTP, SQL, llamadas) se instrumenta solo; a mano solo merece la pena un paso del negocio que tarda y no se ve.

## Fuentes

- [OpenTelemetry: trazas](https://opentelemetry.io/docs/concepts/signals/traces/)
- [W3C: Trace Context](https://www.w3.org/TR/trace-context/)
- [Spring Boot: trazas](https://docs.spring.io/spring-boot/reference/actuator/tracing.html)
