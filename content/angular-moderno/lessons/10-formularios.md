---
id: formularios
title: "Formularios que ayudan"
minutes: 10
sources:
  - https://angular.dev/essentials/signal-forms
  - https://angular.dev/guide/forms/signals/form-submission
  - https://angular.dev/guide/forms/signals/comparison
---
## Por qué importa

Una socia rellena ocho campos, pulsa «Enviar» y lee «Datos no válidos». ¿Cuáles? Prueba otra vez, se cansa y llama por teléfono. El formulario valida perfectamente; lo que no hace es ayudar.

## Idea central

Desde Angular 22 hay una forma estable de hacerlos con signals, los **Signal Forms**. Un signal guarda los datos y `form()` les pone reglas:

```ts
protected readonly data = signal({ name: '', phone: '' });

protected readonly booking = form(this.data, (path) => {
  required(path.name, { message: 'Escribe a nombre de quién' });
  minLength(path.phone, 9, { message: 'Faltan cifras' });
}, {
  submission: {
    action: async (field) => this.send(field().value()),
    onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
  },
});
```

```html
<form [formRoot]="booking">
  <label for="name">A nombre de</label>
  <input id="name" aria-describedby="name-error" [formField]="booking.name" />
  <span id="name-error">
    @if (booking.name().touched() && booking.name().invalid()) {
      {{ booking.name().errors()[0].message }}
    }
  </span>
  <button type="submit" [disabled]="booking().submitting()">Reservar</button>
</form>
```

El componente importa `FormRoot` y `FormField`. Fíjate en los paréntesis: `booking.name` es el campo; `booking.name()`, su estado.

**Qué hace al enviar,** en este orden: marca todos los campos como tocados (así salen los errores), comprueba las reglas, ejecuta `action` si todo está bien y, mientras dura, `submitting()` es verdadero.

**Cuándo enseñar un error.** No al abrir la página: nadie ha hecho nada mal. Tampoco a la segunda letra. Al salir del campo o al enviar: eso es `touched()`.

**Las reglas están en dos sitios, y es correcto.** Aquí, para avisar antes. En el servidor, porque es quien manda. Hay cosas que solo sabe él, como que ese teléfono ya tiene una reserva. Lo que devuelve `action` va al campo que digas:

```ts
return { kind: 'server', message: 'Ya tiene una reserva ese día', fieldTree: field.phone };
```

Ese error desaparece solo cuando se corrige el campo.

**Para dejarlo limpio** después de enviar, `booking().reset({ name: '', phone: '' })`. Vaciar solo el signal no basta: los campos siguen «tocados», y una ficha recién vaciada aparecería llena de errores.

**Un formulario amable:**

- una etiqueta visible por campo; el texto gris de dentro desaparece al escribir;
- el error junto a su campo, unido con `aria-describedby`, y diciendo cómo arreglarlo;
- el foco en el primer problema;
- `type="email"`, `type="tel"` y `autocomplete`, que sacan el teclado adecuado en el móvil y rellenan solos;
- el botón **activo** aunque falte algo: uno apagado no explica qué falta.

En otros proyectos verás los *reactive forms* (`FormGroup`, `FormControl`): siguen siendo estables y es lo que hay en la mayoría. La idea es la misma.

## Error típico

Borrar lo escrito cuando falla el envío. Es la forma más rápida de que alguien no vuelva.

Una IA inventa a menudo la API de Signal Forms, porque es reciente, o mezcla la de las versiones de prueba. Dale la página de la documentación y fíate del compilador, no de su seguridad.

## Fuentes

- [Angular: formularios con signals](https://angular.dev/essentials/signal-forms)
- [Angular: enviar un formulario](https://angular.dev/guide/forms/signals/form-submission)
- [Angular: los tres tipos de formulario](https://angular.dev/guide/forms/signals/comparison)
