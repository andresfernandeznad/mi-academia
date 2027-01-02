---
id: metricas
title: "Métricas: contar y medir"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/actuator/metrics.html
  - https://docs.micrometer.io/micrometer/reference/concepts.html
  - https://prometheus.io/docs/practices/instrumentation/
---
## Por qué importa

«La web va lenta». ¿Desde cuándo? ¿Para todo el mundo? ¿Más que ayer? Los logs cuentan qué pasó en cada petición. Las métricas dicen cómo va el conjunto, y ocupan lo mismo con cien visitas que con un millón.

## Idea central

Una métrica es un número que se apunta cada poco. Hay tres tipos que se usan a diario:

| Tipo | Qué es | Ejemplo |
| --- | --- | --- |
| **Contador** | Solo sube | Entradas vendidas. Interesa su ritmo, no su valor |
| **Valor actual** (*gauge*) | Sube y baja | Conexiones en uso, memoria |
| **Tiempo** (*timer*) | Cuántas veces y cuánto tardó cada una | Peticiones |

**Qué medir en un servicio:** cuántas peticiones, cuántas fallan y cuánto tardan. **En un recurso** (CPU, pool de conexiones, cola): cuánto está ocupado, **cuántos esperan** y cuántos errores. La cola es la que avisa: un pool al 100 % puede ir bien; uno con veinte esperando, no.

**En Spring** lo hace Micrometer, y mucho viene puesto: peticiones, memoria, pool de conexiones, llamadas a otros servicios (si usas el `RestClient.Builder` que te inyecta Spring). Tú añades lo del negocio, que es lo que más se mira:

```java
private final Meter.MeterProvider<Counter> sales;

Shop(MeterRegistry meters) {
  sales = Counter.builder("tickets.sold").withRegistry(meters);
}

void sell(…) {
  sales.withTag("channel", "web").increment();
}
```

**Las etiquetas** (`channel`) parten un número en varios. Y ahí está el peligro: **cada combinación de valores es una serie distinta**, que se guarda entera y para siempre. `channel` tiene tres valores. `customerId` tiene cien mil, y tumba el sistema de métricas o su factura. Regla: solo etiquetas de las que puedas escribir la lista. Lo que es de una petición concreta va en el log o en la traza.

**La media engaña.** Si 90 personas esperan 0,1 s y diez esperan 3, la media es 0,39 s y parece ir bien. Se mira el **percentil**: el p95 es 3 s, y dice lo que les pasa a los que peor lo tienen. Un p95 de 2 s significa que 95 de cada 100 tardan 2 s o menos, y que los otros cinco, más.

Un percentil no se puede sumar ni promediar entre servidores. Por eso el programa manda un **histograma** (cuántas tardaron menos de 0,1 s, menos de 0,5…) y el p95 se calcula después. Spring no lo manda sin que lo pidas: `management.metrics.distribution.percentiles-histogram.http.server.requests: true`.

## Error típico

Cien gráficas de CPU y memoria, y ninguna que diga cuántas entradas se venden. El día que la pasarela de pago rechaza todo, todas las gráficas están en verde.

Una IA añade etiquetas con soltura: `userId`, `orderId`, la dirección completa. En las pruebas va perfecto. Pregunta cuántos valores puede tener cada una.

## Fuentes

- [Spring Boot: métricas](https://docs.spring.io/spring-boot/reference/actuator/metrics.html)
- [Micrometer: conceptos](https://docs.micrometer.io/micrometer/reference/concepts.html)
- [Prometheus: qué medir](https://prometheus.io/docs/practices/instrumentation/)
