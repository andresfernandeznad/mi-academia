---
id: rutas
title: "La dirección también es estado"
minutes: 9
sources:
  - https://angular.dev/guide/routing/define-routes
  - https://angular.dev/guide/routing/read-route-state
  - https://angular.dev/guide/routing/navigate-to-routes
---
## Por qué importa

Una socia filtra «pádel, viernes, a partir de las 19:00» y manda el enlace a tres amigas. A ellas se les abre la lista entera. Pulsa atrás para volver y se sale de la web. Nadie lo llama error, pero la gente deja de fiarse.

## Idea central

Una ruta une una dirección con un componente:

```ts
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pistas' },
  { path: 'pistas', title: 'Pistas', loadComponent: () => import('./courts').then((m) => m.Courts) },
  { path: 'pistas/:id', title: 'Pista', loadComponent: () => import('./court').then((m) => m.CourtPage) },
  { path: '**', title: 'No encontrada', loadComponent: () => import('./missing').then((m) => m.Missing) },
];
```

- **El orden cuenta:** gana la primera que encaja. `**` va al final.
- **`loadComponent`** baja el código de esa pantalla cuando se entra en ella.
- **`title`** cambia el nombre de la pestaña. Con diez abiertas, se agradece.

**Leer lo que hay en la dirección.** Con `provideRouter(routes, withComponentInputBinding())`, los parámetros llegan como `input`:

```ts
readonly id = input.required<string>();   // de /pistas/:id
readonly sport = input<string>();         // de ?sport=padel
```

Si alguien va de la pista 3 a la 4, Angular **reutiliza** el componente: no se vuelve a crear, solo cambia `id`. Como es un signal, lo que depende de él se actualiza.

**Escribir en ella.** Para ir a otro sitio, un enlace de verdad, que se puede abrir en otra pestaña y funciona con el teclado:

```html
<a [routerLink]="['/pistas', court.id]">{{ court.name }}</a>
```

Para un filtro, cambia solo los parámetros. Con `merge`, los demás se quedan, y un valor `null` **quita** el suyo:

```ts
void this.router.navigate([], { queryParams: { sport }, queryParamsHandling: 'merge' });
```

Fíjate en el camino que recorre: la persona elige, **cambia la dirección**, el `input` cambia y la lista se actualiza. La dirección es la única que manda, así que atrás, recargar y compartir funcionan sin escribir nada más. Si guardas el filtro **también** en un signal propio, vuelves a tener dos verdades.

¿Qué merece ir en la dirección? Lo que alguien querría compartir, guardar o recuperar con atrás: qué se mira y con qué filtros. Un menú abierto, no. Un dato personal, tampoco: las direcciones se quedan en el historial y en los registros del servidor.

Lo que llega por ahí lo ha escrito cualquiera: `?sport=lo-que-sea`. Decide qué haces con un valor que no conoces.

**En el servidor hace falta un detalle.** Si alguien recarga `/pistas/3`, el navegador pide esa ruta de verdad. El servidor tiene que responder con el `index.html` y dejar que Angular decida.

## Error típico

Hacer una fila con `(click)="open(court.id)"` en lugar de un enlace. No se abre en otra pestaña, el teclado no llega y un lector de pantalla no sabe que lleva a algún sitio.

Las IA leen los parámetros con `route.snapshot`. Es una foto del primer momento: al pasar de la pista 3 a la 4, sigues viendo la 3.

## Fuentes

- [Angular: definir rutas](https://angular.dev/guide/routing/define-routes)
- [Angular: leer el estado de la ruta](https://angular.dev/guide/routing/read-route-state)
- [Angular: navegar](https://angular.dev/guide/routing/navigate-to-routes)
