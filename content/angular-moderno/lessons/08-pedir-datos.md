---
id: pedir-datos
title: "Pedir datos sin perder la carrera"
minutes: 10
sources:
  - https://angular.dev/guide/http/http-resource
  - https://angular.dev/guide/signals/resource
  - https://angular.dev/guide/http/making-requests
---
## Por qué importa

Eliges «tenis», cambias de idea y eliges «pádel». La respuesta de tenis tarda más y llega la última: la pantalla dice «pádel» y enseña pistas de tenis. En tu ordenador no pasa nunca, porque todo responde en diez milisegundos. En el móvil de una socia, los viernes.

## Idea central

Las respuestas **no llegan en el orden en que las pides**. Es una condición de carrera, como las de la base de datos, y tiene la misma cura: que algo decida cuál vale.

`httpResource` lo hace por ti:

```ts
readonly sport = input<string>();

readonly courts = httpResource<Court[]>(() => ({
  url: '/api/courts',
  params: this.sport() ? { sport: this.sport()! } : {},
}));
```

Es un «dato que viene de fuera» expresado como signals. Cuando cambia algo que lee la función, pide otra vez y **cancela** la petición anterior, si seguía en marcha. Si la función devuelve `undefined`, no pide nada.

| Signal | Qué dice |
| --- | --- |
| `value()` | El dato. **Lanza un error** si la petición ha fallado |
| `hasValue()` | Si hay dato y se puede leer |
| `isLoading()` | Si está en camino |
| `error()` | Qué ha fallado |
| `headers()`, `statusCode()` | Lo demás de la respuesta |

`courts.reload()` repite la petición. Mientras recarga, conserva el valor anterior; si cambian los parámetros, no.

Cuando pasas parámetros con `params`, Angular los codifica. Si los pegas tú en la dirección, `Pérez & Hijos` se parte en dos.

**Para leer, un recurso. Para cambiar, no.** Un recurso se lanza solo y se cancela solo: justo lo que no quieres al cobrar una reserva. Para eso, `HttpClient`:

```ts
const booking = await firstValueFrom(this.http.post<Booking>('/api/bookings', body));
```

**Lo mínimo de RxJS.** `HttpClient` devuelve un `Observable`: una receta que no hace **nada** hasta que alguien se suscribe. `firstValueFrom` se suscribe y te da una promesa. Lo verás mucho en código existente:

- `switchMap`: llega otro valor y abandona el anterior. Es lo que hace el recurso.
- `exhaustMap`: mientras hay uno en marcha, ignora los siguientes.
- `catchError`: convierte un fallo en otra cosa.

Con `.subscribe()` a mano en un componente, añade `takeUntilDestroyed()`: si no, sigue viva cuando la pantalla ya no está.

**El tipo es una promesa tuya.** `httpResource<Court[]>` no comprueba nada: si la API cambia, TypeScript seguirá tranquilo y fallará la plantilla. Si no te fías del otro lado, usa la opción `parse` para comprobarlo al llegar.

## Error típico

`this.http.delete(url)` sin suscribirse. Compila, no da error y no envía nada.

Una IA suele escribir la petición en un `effect` con `subscribe`, que no cancela la anterior: la carrera del principio. Pruébalo de verdad: haz que el servidor tarde más en la primera respuesta que en la segunda.

## Fuentes

- [Angular: httpResource](https://angular.dev/guide/http/http-resource)
- [Angular: recursos](https://angular.dev/guide/signals/resource)
- [Angular: hacer peticiones](https://angular.dev/guide/http/making-requests)
