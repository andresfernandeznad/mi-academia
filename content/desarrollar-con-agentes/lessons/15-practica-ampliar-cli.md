---
id: practica-ampliar-cli
title: "Práctica: amplía la CLI con un agente"
minutes: 8
sources:
  - https://code.claude.com/docs/en/best-practices
  - https://google.github.io/eng-practices/review/reviewer/looking-for.html
---
## Por qué importa

Leer sobre agentes no enseña a dirigirlos. Esta práctica recorre el ciclo completo sobre código que conoces: la CLI de tickets del Curso 0, ya resuelta por ti. Necesitas el ordenador y entre dos y tres horas.

## Idea central

**El encargo del cliente:** «Quiero que el informe avise de los tickets estancados». Nada más. Lo que falta por decidir es parte del ejercicio.

Trabaja en una rama y haz un commit en cada paso:

1. **Instrucciones.** Escribe un `AGENTS.md` de menos de 30 líneas: comandos, reglas y trampas.
2. **Especificación.** Pide al agente que te entreviste. Decide el plazo, si cuentan los cerrados, qué pasa el día exacto del límite y el orden. Escribe también qué queda fuera.
3. **Tests.** Escribe tú los casos, incluido el del límite, y míralos fallar.
4. **Plan.** Pide un plan sin tocar código y corrígelo.
5. **Construcción.** En una sesión limpia, con permiso para ejecutar `mvn test` y sin permiso para cambiar los tests.
6. **Revisión.** Lee el diff en el orden de la lección 9. Después, pide otra revisión a una sesión nueva y compara.
7. **Prueba real.** Ejecuta la CLI con `tickets.csv` y con un caso que el agente no haya visto.

**Está terminado cuando** los tests antiguos pasan sin modificarlos, cada criterio tiene su test y puedes explicar el cambio sin mirar el código.

Anota tres cosas: qué corregiste, qué habría evitado cada corrección y qué línea añades por ello a `AGENTS.md`.

## Error típico

Aceptar un `LocalDate.now()` dentro del cálculo. Es lo primero que suele escribir una IA, y el test que hoy pasa fallará dentro de dos semanas. La fecha de referencia debe llegar **como parámetro**. Si `Report` también la necesita, añade un método que la reciba y conserva `render(result)` como está.

El otro tropiezo es cambiar el formato del informe y «actualizar» `ReportTest` para que pase. Ese test es un acuerdo anterior: si hay que cambiarlo, lo decides tú.

## Fuentes

- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [Google Engineering Practices: What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html)
