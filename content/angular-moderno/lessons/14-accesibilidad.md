---
id: accesibilidad
title: "Que lo pueda usar cualquiera"
minutes: 9
sources:
  - https://angular.dev/best-practices/a11y
  - https://www.w3.org/WAI/test-evaluate/easy-checks/
  - https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML
outside:
  open: "Cualquier web que hayas hecho tú."
  how: "Deja el ratón. Con Tab, Mayúsculas+Tab, Intro, Espacio y las flechas, intenta completar la tarea principal. Apunta dónde pierdes de vista en qué punto estás."
  learn: "A encontrar en cinco minutos lo que una herramienta automática no ve."
---
## Por qué importa

Un socio con poca vista usa el móvil con un lector de pantalla. En la lista de horas oye: «botón, botón, botón». Son iconos sin nombre. No es un caso raro: también está quien tiene el brazo escayolado, quien mira el móvil al sol y quien prefiere el teclado. Y en la Unión Europea, muchos servicios digitales están obligados por ley a ser accesibles.

## Idea central

La mitad del trabajo es **usar el HTML correcto**. Cada elemento trae de fábrica lo que tendrías que programar:

| Quieres | Usa | Trae |
| --- | --- | --- |
| Hacer algo | `<button type="button">` | Foco, Intro, Espacio y «botón» en voz alta |
| Ir a otro sitio | `<a routerLink>` | Abrir en otra pestaña, copiar la dirección |
| Pedir un dato | `<label for>` e `<input id>` | Nombre, y pulsar la etiqueta lleva al campo |
| Una lista | `<ul>` | «Lista de 12 elementos» |
| Las zonas de la página | `<header>`, `<nav>`, `<main>` | Saltar de una a otra |

Un `<div (click)>` no tiene nada de eso.

**Todo control necesita un nombre.** Si solo lleva un icono, pónselo: `<button aria-label="Borrar la reserva de las 19:00">`. ARIA añade lo que el HTML no puede decir; no sustituye al HTML. Un `role="button"` en un `<div>` cambia lo que se anuncia, no lo que hace.

**El foco es el cursor de quien no usa ratón.**

- Se tiene que **ver**. No quites el `outline` sin poner otra cosa.
- Sigue el orden de la página. Si visualmente está en otro sitio, mejor cambiar el HTML.
- En una aplicación de una página no hay recarga, así que al cambiar de pantalla **nadie se entera**. Un título de pestaña distinto en cada ruta ayuda mucho; en pantallas importantes, lleva el foco al encabezado.
- Si borras el elemento que tenía el foco, decide adónde va.

**No solo con color.** «Las rojas están ocupadas» deja fuera a mucha gente. Añade texto o forma. Y contraste suficiente: 4,5 a 1 para el texto normal.

**El idioma.** `<html lang="es">`. Sin eso, un lector puede leer español con pronunciación inglesa. Es una palabra, y los proyectos nuevos vienen en inglés.

**Cómo comprobarlo,** de más barato a más valioso:

1. Una herramienta automática, como axe o Lighthouse. Encuentra lo mecánico: etiquetas que faltan, contraste. Si sale limpia, **no** significa que se pueda usar.
2. El teclado, cinco minutos.
3. Un lector de pantalla: VoiceOver en Mac e iPhone, TalkBack en Android, NVDA gratis en Windows.
4. Una persona que lo use a diario.

Un efecto secundario: si tu prueba automática busca «el botón *Reservar*», está comprobando que ese nombre existe. Lo que es accesible se prueba mejor.

## Error típico

Dejarlo para el final. Cambiar cuarenta `<div>` por botones, con sus estilos, cuesta diez veces más que haber empezado bien.

Una IA rellena de `aria-` cosas que ya tenían nombre, y a la vez deja filas que se pulsan con `(click)`. Menos atributos y más HTML.

## Fuentes

- [Angular: accesibilidad](https://angular.dev/best-practices/a11y)
- [W3C: comprobaciones sencillas](https://www.w3.org/WAI/test-evaluate/easy-checks/)
- [MDN: HTML, una buena base](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML)
