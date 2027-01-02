---
id: signals
title: "Signals: datos que avisan"
minutes: 9
sources:
  - https://angular.dev/guide/signals
  - https://angular.dev/guide/signals/linked-signal
---
## Por qué importa

En la web del club, al cambiar el día tenían que actualizarse la lista, el contador y el precio. Tres líneas en un sitio, dos en otro y una olvidada. Con signals dices **de qué depende** cada cosa, y nadie tiene que acordarse de actualizarla.

## Idea central

Un **signal** es una caja con un valor que avisa cuando cambia.

```ts
const day = signal('2027-03-01');
day();                    // leer: con paréntesis
day.set('2027-03-02');    // cambiar
```

Un **`computed`** se calcula a partir de otros:

```ts
readonly slots = signal<Slot[]>([]);
readonly onlyFree = signal(false);

readonly visible = computed(() =>
  this.onlyFree() ? this.slots().filter((slot) => slot.free) : this.slots());
readonly count = computed(() => this.visible().length);
```

Al leer un signal dentro de `computed`, Angular apunta la dependencia. Cuando cambia, el resultado se marca como viejo y se recalcula la próxima vez que alguien lo lea. Si nadie lo lee, no se calcula. Y no se puede escribir en él: no hay forma de que se desajuste.

**Estado mínimo.** Antes de crear un signal, pregunta: ¿se puede calcular? Aquí hay dos cosas que guardar, los huecos y la casilla; lo demás son cuentas.

**Cambia el valor, no lo que hay dentro.** Un signal avisa si el valor nuevo es **otro** (compara con `Object.is`):

```ts
slots().push(extra);                       // nadie se entera
slots.update((list) => [...list, extra]);  // lista nueva: avisa
```

**¿Y si es calculado, pero la persona lo puede cambiar?** Por ejemplo, la hora elegida: empieza en el primer hueco, se puede cambiar y vuelve al primero si cambia el día. Para eso está `linkedSignal`:

```ts
readonly chosen = linkedSignal(() => this.visible()[0]?.id);
chosen.set('19:30');   // vale hasta que cambie visible()
```

| Necesitas | Usa |
| --- | --- |
| Algo que decide la persona o llega de fuera | `signal` |
| Algo que se deduce | `computed` |
| Algo que se deduce, pero se puede cambiar | `linkedSignal` |

Para que nadie cambie el estado desde fuera, expón solo la lectura: `readonly day = this.current.asReadonly()`.

## Error típico

Olvidar los paréntesis: `@if (onlyFree)` siempre es verdad, porque la caja existe. El compilador suele avisar en las plantillas; en el código, no siempre.

Y el preferido de las IA: crear un signal para el contador y actualizarlo con un `effect` cada vez que cambia la lista. Funciona, llega tarde y es una cosa más que se puede desajustar. Si ves un `effect` que solo hace `set` de otro signal, casi siempre era un `computed`.

## Fuentes

- [Angular: signals](https://angular.dev/guide/signals)
- [Angular: linkedSignal](https://angular.dev/guide/signals/linked-signal)
