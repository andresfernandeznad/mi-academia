---
id: objetivos-y-alertas
title: "Objetivos y alertas"
minutes: 9
sources:
  - https://sre.google/sre-book/service-level-objectives/
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://grafana.com/docs/grafana/latest/alerting/
---
## Por qué importa

El móvil de guardia sonó cuarenta veces el fin de semana. CPU al 81 %, memoria al 75 %, CPU al 82 %. Ninguna vez pasaba nada. El lunes, cuando de verdad dejaron de venderse entradas, sonó una más, y nadie lo miró.

## Idea central

**Primero, qué es «ir bien».** Se escribe como un objetivo que se pueda medir y que hable de la gente:

> El 99 % de las compras de los últimos 30 días acaba bien y en menos de 2 segundos.

Eso es un **objetivo de servicio** (SLO). Tiene tres partes: qué se mide, cuánto se pide y en qué plazo. El número lo decide el negocio, no quien programa.

**¿Por qué no el 100 %?** Porque cada nueve cuesta mucho más que el anterior y la gente no lo nota: su wifi falla más. Lo que falta hasta el 100 % es el **presupuesto de errores**. Con un 99 % y 30.000 compras al mes, pueden fallar 300. Si quedan, se arriesga y se publica. Si se han gastado en una semana, se para y se arregla.

| Objetivo | Caída permitida al mes |
| --- | --- |
| 99 % | 7 horas |
| 99,9 % | 43 minutos |
| 99,99 % | 4 minutos |

**Después, cuándo despertar a alguien.** Una alerta que suena tiene que cumplir las tres:

1. **Lo está notando la gente,** o está a punto.
2. **Hay algo que hacer ahora.** Si puede esperar a mañana, es una tarea.
3. **Dice qué pasa y por dónde empezar,** con el enlace al panel.

Por eso se avisa por los **síntomas** (las compras fallan, tardan) y no por las causas (la CPU está alta). La CPU al 90 % con todo el mundo comprando es dinero bien aprovechado. Las causas van en el panel, para cuando suene el síntoma. Hay excepciones: lo que se agota y avisa con tiempo, como el disco o un certificado que caduca.

**El tiempo de espera.** Una alerta mira si la condición se mantiene unos minutos («durante 5 min») para no sonar con un pico. Y una que falta a menudo: **que no lleguen datos también es una alerta.** Si el programa está muerto, no manda errores.

**Pruébala.** Provoca el problema y comprueba que suena, y que se calla cuando se arregla. Una alerta que nunca ha sonado no sabes si funciona.

## Error típico

Poner una alerta por cada métrica «para estar cubiertos». A las dos semanas nadie las lee, y es peor que no tener ninguna, porque todos creen que sí la hay.

Una IA te dará una lista de veinte alertas muy razonables, todas de causas. Pídele dos, de síntomas, y que diga qué haría la persona al recibir cada una.

## Fuentes

- [Google SRE: objetivos de servicio](https://sre.google/sre-book/service-level-objectives/)
- [Google SRE: vigilar sistemas](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Grafana: alertas](https://grafana.com/docs/grafana/latest/alerting/)
