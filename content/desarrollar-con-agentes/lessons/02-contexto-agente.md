---
id: contexto-agente
title: "Contexto: qué sabe y cuándo empezar de cero"
minutes: 7
sources:
  - https://code.claude.com/docs/en/how-claude-code-works
  - https://code.claude.com/docs/en/best-practices
---
## Por qué importa

El agente propone borrar los tickets cerrados. En el código nada lo impide, pero en una reunión se decidió conservarlos cinco años. No ha razonado mal: nadie se lo ha dicho.

## Idea central

La **ventana de contexto** es todo lo que el modelo ve al decidir: tus mensajes, los ficheros leídos, las salidas de los comandos y las instrucciones del repositorio. Lo que no está ahí no existe para él. Una sesión nueva empieza vacía, salvo las instrucciones y notas que la herramienta carga al arrancar.

Antes de escribirle algo, hazte dos preguntas: ¿puede encontrarlo leyendo el código? ¿Iría a mirarlo? Si las dos respuestas son sí, sobra.

| Lo encuentra solo | Tienes que contárselo |
| --- | --- |
| Estructura de carpetas | Decisiones tomadas en una reunión |
| Framework de tests | Por qué se descartó la opción obvia |
| Cómo están hechas otras clases | Qué variable necesita un test de integración |

Las ventanas actuales son grandes y las herramientas **compactan** la conversación cuando se llenan, es decir, la resumen. Llenarla ya no suele ser el problema. El ruido sí: tres tareas mezcladas en una sesión cuestan más y distraen. Además, un detalle dicho al principio puede perderse al compactar, así que las reglas permanentes van en un fichero.

**Una sesión por tarea.** Y si has corregido lo mismo dos veces y sigue mal, no corrijas una tercera: empieza una sesión limpia con un encargo mejor, que incluya lo aprendido. Si no, el agente sigue leyendo sus dos intentos fallidos.

## Error típico

Pegar documentación y ficheros enteros «por si acaso». El agente ya sabe leerlos, y lo importante queda enterrado.

Las IA rellenan los huecos con lo más habitual y rara vez avisan. Si falta un dato de negocio, verás una suposición razonable escrita como un hecho. Pídele que liste sus **suposiciones** antes de programar.

## Fuentes

- [Claude Code: How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works)
- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
