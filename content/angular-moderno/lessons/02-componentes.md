---
id: componentes
title: "Componentes que se entienden solos"
minutes: 9
sources:
  - https://angular.dev/guide/components/inputs
  - https://angular.dev/guide/components/outputs
  - https://angular.dev/guide/templates/control-flow
---
## Por qué importa

La pantalla de reservas tiene 900 líneas: el calendario, el filtro, el formulario y la lista. Cambias el color de un hueco y se rompe el formulario. Partirla parece fácil; lo difícil es que cada trozo se entienda sin abrir los demás.

## Idea central

Un componente es una clase con una plantilla y una etiqueta propia:

```ts
@Component({
  selector: 'app-slot',
  imports: [DatePipe],
  template: `
    <h3>{{ slot().start | date: 'HH:mm' }}</h3>
    @if (slot().free) {
      <button type="button" (click)="book.emit(slot().id)">Reservar</button>
    } @else {
      <p>Ocupada</p>
    }
  `,
})
export class SlotCard {
  readonly slot = input.required<Slot>();
  readonly book = output<string>();
}
```

- **`imports`** dice qué usa su plantilla. Es un componente *standalone*: no hace falta ningún módulo alrededor. Es lo normal desde Angular 19; `NgModule` queda para proyectos antiguos.
- **`input`** es lo que recibe. Solo lectura: el hijo no cambia lo del padre.
- **`output`** es lo que avisa. El hijo no reserva: dice «quieren reservar este».

El padre lo usa así:

```html
@for (slot of slots(); track slot.id) {
  <app-slot [slot]="slot" (book)="reserve($event)" />
} @empty {
  <p>No quedan huecos</p>
}
```

Los corchetes meten datos y los paréntesis escuchan avisos. **Los datos bajan y los avisos suben.** Si sigues esa regla, para saber por qué algo ha cambiado solo miras hacia arriba.

**`track` no es un trámite.** Le dice a Angular qué fila es cuál. Con el identificador, al llegar una lista nueva reutiliza las filas que siguen ahí. Con `$index`, Angular cree que la primera fila sigue siendo la primera: si entra un hueco al principio, el foco y lo que alguien estaba escribiendo se quedan en esa posición, ahora junto a **otro** hueco.

**¿Cuándo partir?** Cuando un trozo tiene nombre propio y se puede explicar sin decir «y también». Un reparto útil:

| Clase | Qué sabe | Ejemplo |
| --- | --- | --- |
| De pantalla | De dónde salen los datos y qué se hace con ellos | `ReservationsPage` |
| De presentación | Solo lo que recibe | `SlotCard` |

Los segundos se reutilizan y se prueban fácil. No conviertas cada `<button>` en un componente: partir también cuesta.

Una plantilla con mucha lógica se lee mal. Si una condición tiene tres partes, dale un nombre en la clase.

## Error típico

Que el hijo cambie el objeto que recibe: `slot().free = false`. En pantalla parece funcionar, el padre no se entera y el siguiente refresco lo deshace.

Una IA suele escribir `@Input()` y `@Output()` con `EventEmitter`, y `*ngFor` sin `track`. Lo primero sigue funcionando, pero no es un signal; `@for` sin `track` ni compila.

## Fuentes

- [Angular: entradas](https://angular.dev/guide/components/inputs)
- [Angular: avisos](https://angular.dev/guide/components/outputs)
- [Angular: condiciones y listas](https://angular.dev/guide/templates/control-flow)
