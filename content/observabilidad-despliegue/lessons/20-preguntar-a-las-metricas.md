---
id: preguntar-a-las-metricas
title: "Preguntar a las métricas"
minutes: 9
sources:
  - https://prometheus.io/docs/prometheus/latest/querying/basics/
  - https://prometheus.io/docs/practices/histograms/
  - https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/
---
## Por qué importa

Los números están guardados. Falta saber preguntar: «¿cuántas compras por minuto?, ¿qué tanto por ciento falla?, ¿cuánto espera la gente?». Casi todas las gráficas que verás en un trabajo son cuatro preguntas con distinto nombre.

## Idea central

PromQL es el lenguaje de Prometheus, y lo entienden muchas herramientas. Una métrica con filtros:

```text
http_server_requests_milliseconds_count{uri="/api/sales", status="201"}
```

Eso es un **contador**: el total desde que arrancó el programa. Verlo en una gráfica es ver una línea que sube. Lo que interesa es el ritmo:

| Pregunta | Consulta |
| --- | --- |
| Peticiones por segundo | `sum(rate(M_count[5m]))` |
| Por cada ruta | `sum by (uri) (rate(M_count[5m]))` |
| Parte que falla | `sum(rate(M_count{status=~"5.."}[5m])) / sum(rate(M_count[5m]))` |
| El p95 | `histogram_quantile(0.95, sum by (le) (rate(M_bucket[5m])))` |

`M` es el nombre de la métrica, aquí `http_server_requests_milliseconds`.

- **`rate(…[5m])`** es cuánto crece por segundo, de media en cinco minutos. También arregla los reinicios, cuando el contador vuelve a cero. La ventana tiene que abarcar al menos cuatro apuntes: si se envía cada minuto, con `[1m]` no sale nada.
- **`sum by (x)`** junta todo menos lo que dices.
- **Primero `rate` y después `sum`.** Al revés, el reinicio de un servidor parece una caída de todos.
- **`le`** es el límite de cada escalón del histograma. Si lo quitas al sumar, no hay percentil.

**El nombre cambia por el camino.** Spring dice `http.server.requests` y Prometheus guarda `http_server_requests_milliseconds_count`: los puntos son guiones bajos y se añade la unidad. Búscalo en el explorador de Grafana antes de escribirlo.

**Un panel que sirve** cabe en una pantalla y se lee de arriba abajo:

1. ¿Va bien el negocio? Ventas por minuto.
2. ¿Lo nota la gente? Peticiones, errores y p95.
3. ¿Por qué? Conexiones en uso y en espera, memoria, llamadas a otros.

Con la hora de cada despliegue marcada, la mitad de las averías se explican solas.

**Lee los ejes.** Un pico que parece enorme puede ir de 11 a 12 ms. Y con pocas peticiones, un p95 no significa nada: con diez, es la más lenta.

## Error típico

Promediar percentiles: `avg(p95)` de cuatro servidores no es el p95 del conjunto. Hay que sumar los escalones y calcularlo al final.

Una IA escribe PromQL que parece correcto y da vacío, porque supone el nombre (`http_requests_total`) o la unidad (`_seconds`). Dale la lista de nombres que tienes de verdad y comprueba el número a mano una vez: lanza cien peticiones y mira si salen cien.

## Fuentes

- [Prometheus: consultas](https://prometheus.io/docs/prometheus/latest/querying/basics/)
- [Prometheus: histogramas](https://prometheus.io/docs/practices/histograms/)
- [Grafana: buenas prácticas para paneles](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/)
