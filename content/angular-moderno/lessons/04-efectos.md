---
id: efectos
title: "Efectos: hablar con lo que no es Angular"
minutes: 7
sources:
  - https://angular.dev/guide/signals/effect
  - https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
---
## Por qué importa

El club quiere que la web recuerde el deporte que miras, y que el mapa se mueva a la pista elegida. Ni el almacén del navegador ni el mapa entienden de signals. Hace falta un puente, y ese puente es fácil de usar para lo que no es.

## Idea central

Un `effect` ejecuta código cada vez que cambia algo que ha leído:

```ts
constructor() {
  effect(() => localStorage.setItem('sport', this.sport()));
}
```

Se ejecuta al menos una vez y apunta sus dependencias en cada ejecución, como `computed`. Se crea en el constructor o en un campo de la clase, y Angular lo para al destruir el componente.

La documentación de Angular lo dice claro: es lo **último** a lo que recurrir.

| Quieres | Usa |
| --- | --- |
| Calcular un dato | `computed` |
| Hacer algo porque la persona ha pulsado | El método del botón |
| Pedir datos cuando cambia un filtro | Un recurso (lección 8) |
| Llevar un valor a `localStorage`, al título o a una biblioteca de mapas | `effect` |

La segunda fila es donde más se falla. «Cuando `sent` sea verdadero, enseña el aviso y limpia» convierte una orden en un dominó: para saber qué pasa al enviar hay que buscar quién mira qué. Si lo causa un clic, va en el clic.

**Limpiar.** Si el efecto deja algo en marcha, deshazlo antes de la siguiente:

```ts
effect((onCleanup) => {
  const timer = setInterval(() => this.refresh(), this.every());
  onCleanup(() => clearInterval(timer));
});
```

**Leer sin depender.** `untracked(() => this.user())` lee un signal sin que un cambio suyo relance el efecto.

**Dos almacenes del navegador,** ya que aparecen aquí:

| | `localStorage` | `sessionStorage` |
| --- | --- | --- |
| Dura | Hasta que alguien lo borre | Lo que dure la pestaña, también si recarga |
| Lo ven | Todas las pestañas de ese sitio | Solo esa |

Los dos guardan **texto**, los puede leer cualquier código de la página y los ve quien use ese ordenador después. El deporte favorito, sí. Un teléfono o una contraseña, piénsalo dos veces.

Lo que lees de ahí puede ser viejo, estar roto o haberlo escrito otra versión de tu aplicación: compruébalo antes de usarlo.

## Error típico

Un efecto que cambia lo que lee. Lee `total`, hace `total.set(...)`, vuelve a ejecutarse y se queda dando vueltas hasta que Angular lo corta con un error.

Las IA que vienen de React escriben efectos para todo, porque allí `useEffect` se usa también para pedir datos. Aquí casi nunca hace falta: pide que te diga qué API externa está tocando. Si no hay ninguna, sobra.

## Fuentes

- [Angular: efectos](https://angular.dev/guide/signals/effect)
- [MDN: almacenamiento web](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)
