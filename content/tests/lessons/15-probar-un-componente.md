---
id: probar-un-componente
title: "Probar un componente de Angular"
minutes: 9
sources:
  - https://angular.dev/guide/testing/components-basics
  - https://angular.dev/guide/testing/components-scenarios
  - https://angular.dev/guide/testing/pipes
---
## Por qué importa

La función que dice «quedan 2 días» tiene sus tests y está perfecta. La plantilla la llama con los argumentos al revés. La clase, bien; la función, bien; la pantalla, mal. En un componente, **la mitad del código es la plantilla**, y no se prueba mirando la clase.

## Idea central

Primero, lo barato. Una función como `daysLeft(ready, today)` o el cálculo de un total se prueban sin Angular, como cualquier otra. Cuanto más saques de la plantilla, menos hay que probar despacio.

Lo demás se prueba **creando el componente y mirando el HTML**. Los tests se ejecutan con Vitest, y `TestBed` monta la parte de Angular que hace falta:

```ts
it('offers to collect only what is ready', async () => {
  const fixture = TestBed.createComponent(RepairCard);
  fixture.componentRef.setInput('repair', { bike: 'Roja', ready: true });
  await fixture.whenStable();

  const card: HTMLElement = fixture.nativeElement;
  expect(card.textContent).toContain('Roja');
  expect(card.querySelector('button')?.textContent).toContain('Entregar');
});
```

Tres piezas que conviene tener claras:

- **`fixture`** es el componente montado; `fixture.nativeElement`, su HTML.
- **`setInput`** le da una entrada, como haría su padre.
- **`await fixture.whenStable()`** espera a que Angular haya pintado. Sin esperar, miras el HTML de antes.

**Actúa como una persona.** Pulsa el botón de verdad, `button.click()`, en lugar de llamar a `component.deliver()`. Así compruebas también que el `(click)` está conectado, que es lo que más se olvida. Para escribir en un campo, cambia su valor y avisa:

```ts
input.value = 'Roja';
input.dispatchEvent(new Event('input')); // O 'change', según lo que escuche la plantilla
await fixture.whenStable();
```

**Busca como buscaría una persona:** por el texto o por el papel que hace (`button`, `[role=alert]`), no por `.btn-primary > span:nth-child(2)`. La clase CSS la cambiará quien retoque el diseño, sin romper nada.

**Lo que depende de fuera se sustituye** al configurar:

```ts
TestBed.configureTestingModule({ providers: [{ provide: TODAY, useValue: () => new Date(2027, 2, 8) }] });
```

Si el componente llama a `new Date()` por su cuenta, no hay por dónde cambiarlo: es el mismo problema del reloj de la lección 6, con el mismo arreglo.

**No todo es de verdad.** Estos tests usan un DOM simulado, sin estilos ni tamaños. No saben si el botón se ve, si otro lo tapa o si cabe en el móvil. Eso es del navegador.

## Error típico

El test que genera Angular CLI, `should create`, y ninguno más. Solo dice que el constructor no falla.

Una IA suele probar la clase por dentro: lee `component.items()` y comprueba que tiene dos. La pantalla podría estar en blanco. Pide que las comprobaciones miren `textContent`.

## Fuentes

- [Angular: probar componentes](https://angular.dev/guide/testing/components-basics)
- [Angular: situaciones habituales](https://angular.dev/guide/testing/components-scenarios)
- [Angular: probar lo que transforma textos](https://angular.dev/guide/testing/pipes)
