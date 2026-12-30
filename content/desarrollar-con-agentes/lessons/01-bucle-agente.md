---
id: bucle-agente
title: "Qué hace un agente de código"
minutes: 6
sources:
  - https://code.claude.com/docs/en/how-claude-code-works
---
## Por qué importa

Pides «arregla los tests de importación» y un minuto después hay cuatro ficheros cambiados. Si no sabes qué ha pasado en medio, solo puedes aceptar o rechazar a ciegas. Si conoces el bucle, sabes dónde intervenir.

## Idea central

Un chat responde con texto. Un **agente** además actúa: un modelo decide el siguiente paso, usa una herramienta, lee el resultado y vuelve a decidir. El programa que le da las herramientas y gestiona lo que ve se llama **arnés** (*harness*): Claude Code, Codex o el agente de Copilot lo son.

El bucle tiene tres fases que se mezclan:

| Fase | Qué hace | Qué puedes aportar tú |
| --- | --- | --- |
| Reunir contexto | Busca y lee ficheros | Lo que no está en el código |
| Actuar | Edita y ejecuta comandos | Límites: qué puede tocar |
| Verificar | Compila, lanza tests, lee errores | Una comprobación fiable |

Las lecciones de este módulo siguen esas tres columnas. Casi todos los malos resultados salen de una de ellas: le faltaba información, podía hacer demasiado o no tenía forma de saber que se había equivocado.

Formas parte del bucle: puedes interrumpir en cualquier momento y corregir el rumbo sin empezar de cero.

## Error típico

Tratar el resumen final como prueba. «He corregido el importador y todos los tests pasan» es texto generado por el modelo. La prueba es la **salida del comando** y el **diff**. Pide que te muestre qué ejecutó y qué devolvió, y míralo.

El error contrario es dictar cada paso: «abre este fichero, ve a la línea 40...». El agente sabe buscar. Dale el objetivo y las restricciones, y reserva tu atención para revisar.

## Fuentes

- [Claude Code: How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works)
