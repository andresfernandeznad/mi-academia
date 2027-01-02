---
id: estados-de-una-pantalla
title: "Los cuatro estados de una pantalla"
minutes: 8
sources:
  - https://angular.dev/guide/http/http-resource
  - https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions
outside:
  open: "Cualquier web que uses a diario y las herramientas de desarrollo del navegador, con la tecla F12."
  how: "En la pestaña de red, elige una conexión lenta y recorre tres pantallas. Después elige «sin conexión» y repite una acción."
  learn: "A ver los estados que nadie diseña: qué se enseña mientras llega y qué pasa si no llega."
---
## Por qué importa

El viernes se cae la API del club. La web dice «No quedan huecos». Cuarenta socias se van a jugar a otro sitio. No era verdad: había huecos, lo que no había era respuesta. Alguien escribió `courts ?? []` y convirtió un fallo en una lista vacía.

## Idea central

Toda pantalla que pide datos tiene, como poco, **cuatro estados**:

| Estado | Qué necesita quien mira |
| --- | --- |
| Cargando | Saber que algo pasa y que espere |
| Error | Saber que ha fallado, sin tecnicismos, y qué puede hacer |
| Vacío | Saber que no hay nada, y por qué o qué hacer |
| Con datos | Los datos |

```html
@if (courts.isLoading()) {
  <p role="status">Cargando pistas…</p>
} @else if (courts.error()) {
  <p role="alert">No se han podido cargar las pistas.</p>
  <button type="button" (click)="courts.reload()">Reintentar</button>
} @else {
  @for (court of courts.value(); track court.id) {
    <app-court [court]="court" />
  } @empty {
    <p>No hay pistas de este deporte. Prueba con otro.</p>
  }
}
```

El **orden** importa: la lista solo se lee cuando se sabe que hay lista. Si preguntas primero si está vacía, dirás «no hay pistas» durante la carga. Y `error()` conserva el fallo anterior hasta que llega la respuesta nueva: si preguntas primero por él, el clic en «Reintentar» no parece hacer nada.

`role="status"` y `role="alert"` hacen que un lector de pantalla **anuncie** el texto aunque el foco esté en otro sitio. `alert` interrumpe, así que se guarda para lo urgente.

**No todos los fallos se arreglan reintentando.** Un 404 no va a mejorar; un corte de red, sí. Ofrece «Reintentar» cuando sirva de algo, y una salida cuando no.

**El quinto estado: ya hay datos y pides más.** La persona ve veinte pistas y pulsa «Ver más»:

- mientras llegan, las veinte siguen ahí y el botón se desactiva;
- si falla, las veinte **siguen ahí**, con el aviso al lado del botón;
- si mientras tanto cambia el filtro, lo que llegue ya no vale.

Un solo `loading = true` para toda la pantalla borra lo que estaba leyendo.

**Los avisos que parpadean molestan.** Si la respuesta tarda 80 ms, un «Cargando…» que aparece y desaparece es peor que nada. Puedes esperar un momento antes de enseñarlo.

Una forma de no olvidar ninguno: antes de programar, escribe las cuatro frases que se leerán. Si no sabes qué poner en «vacío», todavía no entiendes la pantalla.

## Error típico

Probar solo con la API en marcha y datos de sobra. Apágala, vacíala y ralentízala: son tres minutos y salen tres fallos.

Lo que más se repite en el código de una IA es `catchError(() => of([]))`. Parece prudente, «así no se rompe», y es el fallo de la historia: esconde el error y miente a quien mira.

## Fuentes

- [Angular: httpResource](https://angular.dev/guide/http/http-resource)
- [MDN: avisos que se anuncian](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions)
