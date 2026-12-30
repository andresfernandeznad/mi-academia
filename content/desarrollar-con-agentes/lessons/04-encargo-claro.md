---
id: encargo-claro
title: "Un encargo claro"
minutes: 7
sources:
  - https://learn.chatgpt.com/guides/best-practices
  - https://code.claude.com/docs/en/best-practices
  - https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results
---
## Por qué importa

«Arregla la importación» puede significar cinco cosas. El agente elegirá una, la hará entera y tú descubrirás después que era otra. Dos minutos escribiendo el encargo ahorran media hora de correcciones.

## Idea central

Un buen encargo se parece a una buena incidencia para una persona del equipo que acaba de llegar. Tiene cuatro partes:

| Parte | Ejemplo |
| --- | --- |
| **Objetivo** | Al importar un CSV guardado con Excel, la primera línea da error aunque es correcta |
| **Contexto** | Pasa en `TicketImporter`. Creemos que el fichero empieza con un BOM. Adjunto uno que falla |
| **Restricciones** | Sin dependencias nuevas. No cambies los mensajes de error |
| **Hecho cuando** | Hay un test que reproduce el fallo, pasa, y el resto sigue en verde |

La última es la más útil y la que más se olvida: le dice al agente cuándo parar y a ti qué comprobar.

Separa lo que **sabes** de lo que **supones**. «Creemos que es el BOM» invita a comprobarlo. «El problema es el BOM» lleva a arreglar eso aunque la causa sea otra.

Si hay dos soluciones razonables y te importa cuál, dilo. Si el proyecto ya tiene un ejemplo bueno, señálalo: «hazlo como `Status.parse`».

No todo necesita cuatro partes. Para explorar, «¿qué mejorarías en esta clase?» es un encargo perfecto.

## Error típico

Describir la solución y callar el problema: «añade un `replace` en la línea 30». Si la idea era mala, el agente la implementará bien.

Las IA tienden a completar el encargo ambiguo sin preguntar. Si quieres preguntas, pídelas: «antes de tocar nada, dime qué no está claro».

## Fuentes

- [OpenAI Codex: Best practices](https://learn.chatgpt.com/guides/best-practices)
- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [GitHub Docs: Get the best results from Copilot cloud agent](https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results)
