---
id: conversar-en-revision
title: "Dar y recibir comentarios en una revisión"
minutes: 7
sources:
  - https://google.github.io/eng-practices/review/reviewer/comments.html
  - https://google.github.io/eng-practices/review/developer/handling-comments.html
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Revisa los tres parches que hay pendientes, escribe tus comentarios con su importancia y compáralos con los nuestros."
  learn: "A señalar lo importante, a dejar pasar lo que está bien y a pedir lo que falta."
  workshop: true
---
## Por qué importa

Tienes razón en el fallo y lo escribes así: «Esto está mal». La otra persona se defiende, pasan dos días y el fallo sigue. Encontrarlo era la mitad del trabajo.

## Idea central

**Al revisar**, un comentario útil tiene tres partes: qué pasa, en qué caso y qué propones.

> Si el carrito está vacío, la línea 31 divide entre cero y la página entera da error. ¿Devolvemos 0 de media y ocultamos ese bloque?

Habla del código, no de la persona. Y di **cuánto importa**, porque desde fuera todos los comentarios parecen obligatorios:

| Marca | Significa |
| --- | --- |
| *(sin marca)* | hay que resolverlo antes de fusionar |
| `Nit:` | detalle menor |
| `Opcional:` | una idea; decide tú |
| `Pregunta:` | no lo entiendo, quizá esté bien |

Con código de un agente, pregunta por lo que nadie ha decidido: «¿qué debería pasar si el pago se repite?». Si quien lo entrega no sabe contestar, no estaba listo.

Aprueba cuando el cambio **mejora** lo que hay, aunque tú lo habrías escrito de otra forma. Si está bien, dilo y no inventes pegas. Y si es imposible de revisar por su tamaño, ese es el comentario: pide que se divida.

**Al recibir comentarios:**

1. Entiende qué preocupa antes de contestar. Si no lo ves claro, pregunta.
2. Si no se entendía el código, **arregla el código**, no solo la conversación. La siguiente persona no leerá el PR.
3. Contesta a todos: «hecho en a1f3c2», o por qué no.
4. ¿No estás de acuerdo? Da el motivo con datos: «con 10.000 filas tarda 40 ms, no compensa la caché». Si tras dos vueltas seguís igual, hablad cinco minutos y dejad escrita la conclusión.

No pegues los comentarios en el agente con un «arregla esto». Algunos son preguntas y otros están equivocados. Decide tú cuáles se aplican y revisa el cambio antes de subirlo.

Lo mismo con una **revisión automática**: cada aviso se comprueba. Si es cierto, se corrige; si no, se contesta con el motivo.

## Error típico

Aceptarlo todo para acabar antes. Quien revisa también se equivoca, y conoce tu cambio menos que tú. Aplicar una sugerencia que no entiendes es meter código que no puedes explicar.

Las IA revisando hacen lo contrario que una persona con prisa: **siempre encuentran algo**. Veinte avisos de estilo tapan el que importaba.

## Fuentes

- [Google: escribir comentarios](https://google.github.io/eng-practices/review/reviewer/comments.html)
- [Google: responder comentarios](https://google.github.io/eng-practices/review/developer/handling-comments.html)
