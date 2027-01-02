---
id: probar-las-peticiones
title: "Una API que obedece"
minutes: 9
sources:
  - https://angular.dev/guide/http/testing
  - https://angular.dev/guide/http/http-resource
  - https://angular.dev/guide/testing/services
---
## Por qué importa

La pantalla del taller funciona con la API en marcha. ¿Y mientras carga? ¿Y si tarda, falla o contesta que no? Son los momentos en que se pierde a la gente, y los más difíciles de provocar con un servidor de verdad. En un test, los decides tú.

## Idea central

Angular trae una API falsa que **no contesta hasta que se lo dices**:

```ts
TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
const http = TestBed.inject(HttpTestingController);
```

Con ella, un test es una conversación:

```ts
const fixture = TestBed.createComponent(RepairsPage);
TestBed.tick();                                          // 1. Angular pinta y pide
expect(screen.textContent).toContain('Cargando');        // 2. Aún no hay respuesta

http.expectOne('/api/repairs?status=READY').flush([]);   // 3. Contestas
await fixture.whenStable();                              // 4. Angular pinta otra vez
expect(screen.textContent).toContain('No hay bicis');
```

`expectOne` falla si la petición no se ha hecho **o si se ha hecho dos veces**. También comprueba los parámetros, porque mira la dirección entera. Para un fallo:

```ts
http.expectOne('/api/repairs?status=READY').flush(null, { status: 500, statusText: 'Error' });
```

Y después de cada test, `http.verify()`: falla si quedó alguna petición que nadie esperaba.

**Dónde se atasca la gente:**

- **`whenStable()` antes de contestar no termina nunca.** Espera a que no quede nada pendiente, y la petición pendiente eres tú. Mientras no haya respuesta, usa `TestBed.tick()`, que solo hace que Angular pinte lo que tenga.
- **Después de contestar queda trabajo.** Si tu código hace `await` de la respuesta y luego cambia un signal, eso ocurre en un momento posterior, que Angular no conoce. Deja pasar un turno antes de mirar, o espera a que el texto aparezca:

```ts
await vi.waitFor(() => expect(screen.textContent).toContain('Entregada'));
```

**Los casos que merecen la pena** en casi cualquier pantalla que pide datos:

1. mientras carga, no dice que no hay nada;
2. vacío, con datos y con error son tres cosas distintas;
3. «Reintentar» vuelve a pedir;
4. cambiar un filtro pide otra cosa, con el parámetro correcto;
5. dos clics en un botón que envía son **una** petición;
6. si enviar falla, se dice y se puede repetir.

El quinto y el sexto casi nunca se prueban a mano, y son los que más molestan a quien usa la aplicación.

**¿Y si el componente usa un servicio tuyo?** Puedes sustituir el servicio o dejarlo y falsear solo la red. Lo segundo suele compensar: pruebas las dos piezas juntas y, si mañana las repartes de otra manera, el test sigue valiendo.

## Error típico

Inventarse la respuesta. El test pasa con un JSON que el servidor nunca ha mandado. Para eso está el contrato de la lección 14: usa el mismo fichero.

Una IA escribe a menudo estos tests con el estilo antiguo, `fakeAsync` y `tick()` de *zone.js*, o con `HttpClientTestingModule`, que ya no se recomienda. En una aplicación sin *zone.js*, lo primero no funciona.

## Fuentes

- [Angular: probar peticiones](https://angular.dev/guide/http/testing)
- [Angular: httpResource y sus tests](https://angular.dev/guide/http/http-resource)
- [Angular: probar servicios](https://angular.dev/guide/testing/services)
