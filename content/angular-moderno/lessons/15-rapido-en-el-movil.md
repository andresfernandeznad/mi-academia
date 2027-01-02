---
id: rapido-en-el-movil
title: "Rápida en el móvil de otra persona"
minutes: 8
sources:
  - https://angular.dev/best-practices/performance
  - https://angular.dev/guide/templates/defer
  - https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading
outside:
  open: "La aplicación del ejercicio compilada, y las herramientas de desarrollo de Chrome."
  how: "Ejecuta «npm run build» y apunta el tamaño inicial que escribe. Después arranca «npm start -- --configuration production», que sirve ese mismo código reducido, y «npm run api» en otra terminal. En Chrome, abre las herramientas de desarrollo, panel Lighthouse, elige móvil y pide el informe."
  learn: "A hablar de velocidad con una medida delante."
---
## Por qué importa

En tu portátil, la web del club abre al instante. Una socia la abre en el aparcamiento, con un móvil de hace cinco años y dos rayas de cobertura: once segundos en blanco. Para entonces ya ha llamado.

## Idea central

Antes de pintar nada, una SPA tiene que **bajar** el JavaScript, **leerlo** y **ejecutarlo**. Las tres cosas son más lentas en un móvil barato. Lo primero es enviar menos.

**Mide antes de tocar.** Google resume la experiencia en tres medidas, las *Core Web Vitals*:

| Medida | Pregunta que contesta | Bien |
| --- | --- | --- |
| LCP | ¿Cuánto tarda en verse lo importante? | Hasta 2,5 s |
| INP | ¿Responde cuando toco? | Hasta 200 ms |
| CLS | ¿Se mueven las cosas solas? | Hasta 0,1 |

Una herramienta como Lighthouse las estima en tu ordenador. Las de verdad son las de la gente, con sus móviles.

**Enviar menos:**

- **Cada ruta, su código.** Con `loadComponent`, quien solo reserva no baja la pantalla de estadísticas.
- **Lo que no se ve, después.** `@defer` retrasa un trozo de la plantilla y su código:

```html
@defer (on viewport) {
  <app-season-chart />
} @placeholder {
  <p class="chart-gap">Gráfica de la temporada</p>
}
```

- **Mira qué añades.** Una biblioteca de fechas entera para escribir «hace 3 días» pesa más que tu pantalla. El navegador ya sabe hacerlo con `Intl`.
- **Un límite en el build.** `angular.json` trae `budgets`: si el paquete inicial pasa del tamaño, avisa o falla. Así el peso se discute el día que entra, no dos años después.

Lo que se retrasa **deja un hueco de su tamaño**. Si no, al llegar empuja lo demás, y alguien pulsa donde no quería. Lo mismo con las imágenes: ponles ancho y alto.

**Que las listas no crezcan sin fin.** Mil filas son miles de elementos. Pide por páginas.

**Qué casi nunca es el problema.** Un `computed` de más, un `@for` de cincuenta elementos, el orden de dos `if`. Se pierden tardes ahí mientras la portada carga una foto de 4 MB.

Y a veces lo que falta no es velocidad, sino que se note que algo pasa: la misma espera se hace más corta si aparece la estructura y luego los datos.

## Error típico

Medir con `npm start` a secas. El servidor de desarrollo no reduce ni optimiza el código: los números no significan nada. Mide lo que sale de `npm run build`.

Pide a una IA «optimiza esta página» y cambiará diez cosas sin decir cuál sirve. Dale una medida, un objetivo y que toque una cosa cada vez.

## Fuentes

- [Angular: rendimiento](https://angular.dev/best-practices/performance)
- [Angular: @defer](https://angular.dev/guide/templates/defer)
- [MDN: cargar más tarde](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading)
