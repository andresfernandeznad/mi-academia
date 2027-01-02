---
id: verificacion
title: "Dale una comprobación que pueda ejecutar"
minutes: 7
sources:
  - https://code.claude.com/docs/en/best-practices
  - https://learn.chatgpt.com/guides/best-practices
---
## Por qué importa

Sin nada que ejecutar, el agente se detiene cuando el trabajo **parece** terminado. Entonces la comprobación eres tú, y cada fallo espera a que lo encuentres.

## Idea central

Dale algo que devuelva **bien o mal** y que él pueda leer. Con eso cierra el bucle solo: cambia, comprueba, lee el error y corrige.

| Tipo de cambio | Comprobación |
| --- | --- |
| Error en la lógica | Un test que falla antes y pasa después |
| Refactor | Los tests existentes, sin modificarlos |
| Endpoint | Una petición real y su código de estado |
| Pantalla | Una captura en móvil y escritorio |
| Rendimiento | La misma medición, antes y después |

Cuanto más rápida, más veces la usará. Dile cómo ejecutar **un solo test** y reserva la suite completa para el final.

Hay varios niveles de exigencia:

1. **Pedirlo** en el encargo: «ejecuta los tests y no pares hasta que pasen». El modelo decide si cumple.
2. **Imponerlo** con un hook que se ejecuta cuando intenta terminar y le devuelve los errores. Se aprende en la lección 21.
3. **Exigirlo en CI** antes de fusionar, con la rama protegida. No depende de la sesión ni de la herramienta.

Pide siempre **evidencia**: el comando y su salida, o la captura. Leerla es más rápido que repetir la prueba, y a veces descubrirás que los tests ni se han ejecutado.

## Error típico

Confundir «compila y los tests pasan» con «hace lo que pedí». Los tests solo cubren lo que alguien pensó en comprobar. Abre la aplicación y prueba el caso real al menos una vez.

Cuando algo del entorno falla, como una base de datos apagada, algunas IA sustituyen la prueba real por un *mock* y siguen adelante. El resultado sale en verde y no ha comprobado nada. Pide que se detenga y te avise si no puede ejecutar la comprobación.

## Fuentes

- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [OpenAI Codex: Best practices](https://learn.chatgpt.com/guides/best-practices)
