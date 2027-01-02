---
id: ampliar-agente
title: "Skills, hooks, MCP y subagentes"
minutes: 9
sources:
  - https://code.claude.com/docs/en/features-overview
  - https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts
  - https://learn.chatgpt.com/guides/best-practices
---
## Por qué importa

Por tercera vez pegas los mismos pasos para preparar una versión. Y por tercera vez el agente se salta el cuarto. Hay piezas para cada uno de esos problemas, y confundirlas es la causa habitual de que no funcionen.

## Idea central

| Pieza | Úsala cuando | Ejemplo |
| --- | --- | --- |
| **Instrucciones** (`AGENTS.md`) | Hay que saberlo siempre | El comando de los tests |
| **Skill** | Es un procedimiento que se usa a veces | Pasos para publicar una versión |
| **Hook** | Tiene que ocurrir **siempre**, sin decidirlo el modelo | Formatear tras cada edición |
| **Servidor MCP** | La información o la acción está en otro sistema | Consultar el gestor de incidencias |
| **Subagente** | Conviene un contexto aparte | Revisar un cambio sin haberlo escrito |

Una **skill** es una carpeta con un `SKILL.md`. El agente ve su nombre y su descripción, y lee el resto solo si la necesita, así que ocupa poco. Claude Code y Codex usan ese mismo formato, en carpetas distintas: `.claude/skills` y `.agents/skills`.

Un **hook** lo ejecuta el arnés en un momento fijo, por ejemplo antes de usar una herramienta. Por eso sirve para imponer y una instrucción, no.

**MCP** (*Model Context Protocol*) es un protocolo abierto para conectar aplicaciones de IA con sistemas externos. Un servidor ofrece **herramientas**, que decide usar el modelo; **recursos**, que gestiona la aplicación; y **prompts**, que elige la persona. En la fase 4 construirás uno.

Aquí decides cuál toca. Cómo se escriben, se prueban y se arreglan está en las lecciones 21, 22 y 23.

Añádelas cuando aparezca el problema, no antes. Si el sistema ya tiene una buena línea de comandos, como `gh`, a menudo basta con eso.

## Error típico

Instalar diez servidores MCP el primer día. Cada uno es código de terceros con tus credenciales y otra vía de entrada para contenido no fiable. Empieza por uno que elimine una tarea manual real.

Las IA suelen proponer una regla en mayúsculas en `AGENTS.md` para algo que debe cumplirse siempre. Si no admite excepciones, es un hook, un permiso o un paso de CI.

## Fuentes

- [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- [Model Context Protocol: Understanding MCP servers](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts)
- [OpenAI Codex: Best practices](https://learn.chatgpt.com/guides/best-practices)
