---
id: cuando-se-repinta
title: "Cuándo se repinta la pantalla"
minutes: 8
sources:
  - https://angular.dev/guide/zoneless
  - https://angular.dev/best-practices/skipping-subtrees
outside:
  open: "Una aplicación de Angular en tu ordenador. Sirve la carpeta «frontend» del ejercicio, aunque esté vacía."
  how: "Crea un componente con un campo normal y un signal. Cambia los dos desde un «setTimeout» de dos segundos, primero solo el campo y después los dos, y mira qué aparece en pantalla."
  learn: "A reconocer el fallo de «el dato ha cambiado y la pantalla no»."
---
## Por qué importa

«He cambiado la variable y no se ve. Si hago clic en cualquier sitio, aparece». Es el fallo más desconcertante de Angular, y quien no sabe cuándo se repinta lo arregla probando cosas al azar.

## Idea central

Cambiar un dato no cambia el DOM. Angular tiene que **enterarse** y volver a mirar las plantillas: se llama **detección de cambios**.

**Antes,** una biblioteca llamada `zone.js` modificaba el navegador para avisar después de cada clic, temporizador o respuesta. No sabía qué había cambiado, así que Angular lo revisaba casi todo, por si acaso.

**Ahora** no hay `zone.js`: es lo normal desde Angular 21. Angular revisa cuando alguien se lo dice:

- cambia un **signal que lee la plantilla**;
- salta un evento escuchado en una plantilla, como `(click)`;
- llega otro valor a un `input`;
- lo pide el `async` pipe o `markForCheck()`.

Además, desde Angular 22 los componentes son `OnPush` si no dices otra cosa: solo se revisan los que tienen motivo.

Mira el fallo del principio:

```ts
readonly now = signal(new Date());
last = '';

constructor() {
  setTimeout(() => (this.last = 'Actualizado'), 2000);   // no avisa a nadie
}
```

`last` cambia, pero no es un signal y el temporizador no es un evento de la plantilla. Nadie avisa. Al hacer clic sí, y por eso «aparece». El arreglo no es forzar la revisión: es que `last` sea un signal.

**La regla práctica:** si la plantilla lo lee y puede cambiar, que sea un signal (o un `computed`, o un `input`). Con eso, lo demás ocurre solo.

Los cambios no se pintan al instante: se agrupan. Si en un método haces tres `set`, la pantalla se actualiza una vez, al terminar. Si después necesitas el DOM ya pintado, por ejemplo para medirlo, usa `afterNextRender`.

**Cuidado con lo que llamas desde la plantilla.** `{{ sortedSlots() }}`, si es un método normal, se ejecuta en cada revisión. Si es un `computed`, solo cuando hace falta. Se escriben igual; por eso conviene saber qué es.

## Error típico

Poner `ChangeDetectorRef.detectChanges()` hasta que funcione. Tapa el fallo en ese punto y deja el dato sin avisar en los demás.

Es, además, la respuesta que más dan las IA, junto con «envuélvelo en `NgZone.run`», que sin `zone.js` no hace nada. Pregunta siempre lo mismo: ¿quién avisa de este cambio?

## Fuentes

- [Angular: sin Zone.js](https://angular.dev/guide/zoneless)
- [Angular: saltarse partes del árbol](https://angular.dev/best-practices/skipping-subtrees)
