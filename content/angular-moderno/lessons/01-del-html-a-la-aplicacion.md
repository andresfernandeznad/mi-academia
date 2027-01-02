---
id: del-html-a-la-aplicacion
title: "Del documento a la aplicación"
minutes: 8
sources:
  - https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/Introduction
  - https://angular.dev/overview
  - https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction
---
## Por qué importa

Un club de pádel quiere una web donde sus socios reserven pista. Con páginas sueltas funciona: cada clic pide otra al servidor. Hasta que piden ver los huecos libres sin recargar, filtrar por hora y que no se pierda lo que han escrito. Ahí la página empieza a tener **memoria**, y mantenerla de acuerdo con lo que se ve es el trabajo de verdad.

## Idea central

El navegador convierte el HTML en un árbol de objetos, el **DOM**. Con JavaScript puedes cambiarlo:

```ts
document.querySelector('#count')!.textContent = String(free.length);
```

Una línea así está bien. Con cien, cada dato que cambia obliga a recordar todos los sitios donde se enseña. Alguien olvida uno y la pantalla dice «3 huecos» encima de una lista con dos.

Un *framework* como Angular le da la vuelta: **describes cómo es la pantalla para unos datos y él cambia el DOM cuando cambian los datos.** Tú decides el estado; la pantalla es una consecuencia.

```html
<p>{{ free().length }} huecos libres</p>
```

Así se construye una **aplicación de una página** (SPA): el servidor entrega una vez un HTML casi vacío y el JavaScript; después, la aplicación pinta todo y solo pide datos.

| | Páginas del servidor | Aplicación de una página |
| --- | --- | --- |
| Primera visita | Rápida: llega pintada | Hay que bajar y ejecutar el JavaScript |
| Después | Cada paso recarga | Solo viajan los datos |
| Atrás, enlaces y título | Gratis, del navegador | Los tienes que cuidar tú |
| Encaja en | Contenido, tiendas, blogs | Herramientas que se usan horas |

Hay caminos intermedios, como pintar la primera vista en el servidor (SSR). Para una herramienta detrás de una contraseña, la aplicación de una página suele bastar.

**Las piezas que verás en este módulo:**

- **Componentes:** trozos de pantalla con su comportamiento.
- **Signals:** los datos que cambian y avisan de ello.
- **Rutas:** qué se ve en cada dirección.
- **Servicios:** lo que comparten varios componentes.

Una frase para no perderse: en el navegador no hay secretos ni reglas que aguanten. Quien usa la web puede leer y cambiar todo ese código. **Las reglas viven en el servidor**; aquí se hace cómodo cumplirlas.

## Error típico

Guardar lo mismo dos veces: la lista de huecos y, aparte, cuántos hay. Un día no coinciden. Si un dato se puede calcular de otro, se calcula.

Una IA mezcla épocas: diez años de ejemplos de Angular en la red, casi todos con `NgModule`, `*ngIf` y `zone.js`. Funcionan o casi, y acabas con tres estilos en el mismo proyecto. Dile la versión y que siga el estilo que ya hay.

## Fuentes

- [MDN: qué hace un framework](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/Introduction)
- [Angular: qué es](https://angular.dev/overview)
- [MDN: el DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction)
