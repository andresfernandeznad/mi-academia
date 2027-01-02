---
id: entender-con-agente
title: "Entender código ajeno con un agente"
minutes: 7
sources:
  - https://code.claude.com/docs/en/common-workflows
  - https://code.claude.com/docs/en/best-practices
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Haz el objetivo «Haz el mapa»: pide el recorrido con citas, compruébalo, predice un resultado y poda el AGENTS.md que heredas."
  learn: "A usar un agente para orientarte sin heredar sus errores."
  workshop: true
---
## Por qué importa

Un agente te explica un programa de 400 clases en dos minutos. La explicación es clara, ordenada y, en una frase de cada veinte, falsa. Si construyes sobre esa frase, el fallo será tuyo.

## Idea central

Sin un agente, lo lento es encontrar por dónde se entra. Con él, lo lento es **saber qué parte de lo que dice es verdad**.

Empieza sin permiso para editar, con el modo plan o pidiéndolo, y haz preguntas que se puedan comprobar:

| En lugar de | Pregunta |
| --- | --- |
| «Explícame el proyecto» | «Sigue la reserva R-17 desde que llega hasta que se cobra. Fichero y línea en cada paso» |
| «¿Qué hace esta clase?» | «¿Quién la llama y qué pasa si devuelve vacío?» |
| «¿Es seguro cambiar esto?» | «¿Qué se rompe si lo cambio? Separa lo que has leído de lo que supones» |

Pedir **fichero y línea** cambia la respuesta: el agente tiene que abrir el código y tú puedes ir a mirarlo.

Después comprueba, de menos a más:

1. **Abre tres o cuatro citas** de las que dependa tu cambio. Si una no dice lo que te han contado, desconfía del resto.
2. **Predice y ejecuta.** «Según esto, con una reserva de dos noches saldrán 180 €.» Si sale otra cosa, no habéis entendido el programa, ni tú ni él. Es la prueba más barata que hay.
3. **Busca el porqué fuera del código.** El código enseña qué hace una regla, no si es a propósito. Eso está en el historial, en un documento o en una persona.

Lo que averigües y no se vea en el código va a `AGENTS.md`. Y al heredar uno, **compruébalo como si fuera código**: ejecuta sus comandos, contrasta sus reglas y borra lo que cualquiera deduce leyendo. Una instrucción caducada es peor que ninguna, porque el agente le hará caso.

Lee tú, sin resumen, lo que vayas a cambiar y todo lo que toque dinero, permisos o datos personales.

## Error típico

Aceptar el diagrama de arquitectura que genera y seguir. Suele describir lo que un proyecto así **debería** tener: un servicio de envío que no existe o una validación que nadie escribió.

Otro: preguntar «¿esto está bien?». Las IA tienden a dar la razón. Pregunta qué caso haría que fallase.

## Fuentes

- [Claude Code: flujos habituales](https://code.claude.com/docs/en/common-workflows)
- [Claude Code: buenas prácticas](https://code.claude.com/docs/en/best-practices)
