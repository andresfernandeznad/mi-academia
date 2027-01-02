---
id: cuanta-gente-aguanta
title: "Cuánta gente aguanta"
minutes: 9
sources:
  - https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/
  - https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/
  - https://sre.google/sre-book/addressing-cascading-failures/
outside:
  open: "Una terminal con Docker en marcha y un programa tuyo arrancado en el puerto 8080."
  how: "Guarda el ejemplo como «cartelera.js», cambia la dirección por una tuya que empiece por «http://host.docker.internal:8080» y ejecuta «docker run --rm -i --add-host=host.docker.internal:host-gateway grafana/k6 run - < cartelera.js». Si tu programa va con Compose y solo escucha en 127.0.0.1, usa su red con «--network» y el nombre del servicio. Solo contra lo tuyo."
  learn: "A leer el resultado: umbrales, p95, errores y peticiones que no se llegaron a mandar."
---
## Por qué importa

El viernes salen a la venta las entradas del estreno del año. La dirección pregunta: «¿Aguantará?». «Creo que sí» no es una respuesta. «Hasta 300 compras por minuto; a partir de ahí, esperan» sí lo es, y se averigua el miércoles.

## Idea central

**Primero, la pregunta.** «Probar la carga» no es nada. «¿Podemos vender 200 entradas por minuto con el 95 % en menos de un segundo?» se contesta con sí o no. Los números salen de lo que ya pasó: el día de más gente del año pasado, y el doble por si acaso.

**Después, qué hace la gente.** No todos compran: de cada cien, noventa miran la cartelera. Una prueba que solo pide la portada mide la caché. Y con datos parecidos a los de verdad: con diez películas en la tabla, todo es rápido.

**Cerrado o abierto.** Es lo que más engaña.

| Modelo | Cómo funciona | Qué mide |
| --- | --- | --- |
| **Cerrado** | Veinte personas: cada una espera la respuesta y vuelve a pedir | Si el servidor va lento, piden menos. La prueba se frena sola y disimula |
| **Abierto** | Llegan cinco por segundo, pase lo que pase | Lo que hace la gente de verdad: los que llegan no saben que hay cola |

k6 es una herramienta libre que entiende los dos:

```js
import http from 'k6/http';

export const options = {
  scenarios: {
    estreno: {
      executor: 'ramping-arrival-rate',
      startRate: 5, timeUnit: '1s',
      preAllocatedVUs: 50, maxVUs: 400,
      stages: [{ target: 100, duration: '2m' }, { target: 100, duration: '3m' }],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
  },
};

export default function () {
  http.get('http://cine:8080/api/sessions?day=2027-03-05', { tags: { name: 'cartelera' } });
}
```

Los `thresholds` son la respuesta: si no se cumplen, k6 acaba en error y el pipeline se entera.

**Cuatro pruebas distintas:** la de un día normal; la del día grande; la de **subir hasta que se rompa**, para saber dónde está el límite; y la de horas con carga media, que enseña las fugas.

**Cómo se lee.** Mientras hay sitio, subes la carga y el tiempo no cambia. Llega un punto en que el ritmo ya no sube y el tiempo se dispara: ahí algo se ha llenado. Busca qué, con el panel delante: conexiones, CPU, memoria, otro servicio. Arreglas eso y aparece el siguiente.

**Y qué hace cuando se pasa.** Un buen programa contesta a los que caben y dice pronto que no a los demás. Uno malo los acepta a todos y no atiende a ninguno.

**Antes de creerte un número:** ¿la herramienta tenía CPU libre?, ¿estaba en el mismo ordenador que el programa?, ¿k6 dice `dropped_iterations`? Entonces no mandó lo que pediste. En tu portátil, el número absoluto vale poco. Comparar antes y después, con lo mismo, vale mucho.

## Error típico

Lanzarla contra producción, o contra el servicio de otra empresa, sin avisar. Desde fuera es un ataque. Solo contra lo tuyo, y en un sitio preparado para ello.

Una IA escribe una prueba con cien usuarios y ninguna pausa, en modelo cerrado, y concluye que «soporta cien usuarios». Pregunta a qué ritmo llegaban las peticiones.

## Fuentes

- [k6: modelo abierto y cerrado](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/)
- [k6: maneras de generar carga](https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/)
- [Google SRE: fallos en cadena](https://sre.google/sre-book/addressing-cascading-failures/)
