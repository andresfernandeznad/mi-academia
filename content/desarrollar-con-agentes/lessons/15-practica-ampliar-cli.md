---
id: practica-ampliar-cli
title: "Práctica: amplía la CLI con un agente"
minutes: 8
sources:
  - https://code.claude.com/docs/en/best-practices
  - https://google.github.io/eng-practices/review/reviewer/looking-for.html
outside:
  open: "La guía del ejercicio, en tu ordenador, junto a una terminal y tu agente de código."
  how: "Sigue los objetivos en orden, con un commit en cada uno, y márcalos en la guía cuando puedas demostrarlos."
  learn: "A dirigir un agente de principio a fin: de una petición vaga a un cambio que sabes explicar y defender."
  project: true
---
## Por qué importa

Leer sobre agentes no enseña a dirigirlos. Esta práctica recorre el ciclo completo sobre código que conoces: la CLI de tickets del Curso 0, ya resuelta por ti. Necesitas el ordenador y entre dos y tres horas.

## Idea central

**El encargo:** «Quiero que el informe avise de los tickets estancados. Y los urgentes no pueden esperar lo mismo que los demás». Nada más. Lo que falta por decidir es parte del ejercicio.

La guía divide el trabajo en objetivos. El orden importa, porque cada paso limita los errores del siguiente:

| Paso | Qué evita |
| --- | --- |
| Instrucciones | Repetir en cada sesión los comandos y las reglas |
| Especificación | Que el agente decida por ti el plazo o el día del límite |
| Tests antes que código | Dar por bueno lo que solo parece correcto |
| Plan sin tocar código | Descubrir tarde que iba a cambiar otra cosa |
| Construcción en una sesión limpia | Arrastrar ideas descartadas |
| Revisión y prueba real | Confundir «los tests pasan» con «hace lo que pedí» |

**Está terminado cuando** los tests antiguos pasan sin modificarlos, cada criterio tiene su test y puedes explicar el cambio sin mirar el código.

Mientras trabajas, anota qué corregiste, qué lo habría evitado y qué línea añades por ello a `AGENTS.md`. Es lo más valioso que puedes contar de esta práctica.

## Error típico

Aceptar un `LocalDate.now()` dentro del cálculo. Es lo primero que suele escribir una IA, y el test que hoy pasa fallará dentro de dos semanas. La fecha de referencia debe llegar **como parámetro**. Si `Report` también la necesita, añade un método que la reciba y conserva `render(result)` como está.

El otro tropiezo es cambiar el formato del informe y «actualizar» `ReportTest` para que pase. Ese test es un acuerdo anterior: si hay que cambiarlo, lo decides tú.

## Fuentes

- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [Google Engineering Practices: What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html)
