---
id: cuando-no-delegar
title: "Cuándo no delegar"
minutes: 8
sources:
  - https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results
  - https://metr.org/blog/2026-02-24-uplift-update/
  - https://www.anthropic.com/research/AI-assistance-coding-skills
---
## Por qué importa

Si delegas todo, dentro de un año tendrás una aplicación que no sabes explicar. Si no delegas nada, irás más despacio que tu equipo. El criterio para repartir es parte del oficio.

## Idea central

Tres preguntas antes de delegar: **¿puedo comprobar el resultado? ¿Qué pasa si está mal? ¿Necesito aprender esto?**

| Delega | Hazlo tú, o muy de cerca |
| --- | --- |
| Tareas acotadas con tests | Requisitos sin decidir |
| Cambios mecánicos y repetidos | Autenticación, permisos, datos personales |
| Explorar código que no conoces | Un incidente en producción |
| Un prototipo que vas a tirar | Lo que estás aprendiendo |

La columna derecha se parece mucho a lo que GitHub recomienda no asignar a su propio agente. «De cerca» no significa sin IA: puede buscar, explicar o discutir opciones mientras decides tú.

**Qué se sabe de la productividad.** Menos de lo que parece. En un ensayo de METR de principios de 2025, desarrolladores con experiencia tardaron un 19 % **más** con IA. En la repetición de finales de ese año, los participantes que volvieron tardaron un 18 % menos, pero el margen iba del 38 % menos al 9 % más, y entre los participantes nuevos fue solo un 4 % menos. La propia METR considera poco fiable el dato y cree que la mejora real es mayor. Mide tu caso y desconfía de la sensación de velocidad.

**Qué se sabe de aprender.** En un ensayo de Anthropic, que vende estas herramientas, 52 programadores usaron una librería nueva. Con IA sacaron un 50 % en el examen posterior; sin ella, un 67 %. Quienes preguntaban para entender obtuvieron mejores notas, aunque los grupos eran muy pequeños.

De ahí el método de esta academia: **el núcleo, a mano; la ampliación, con un agente**.

## Error típico

Delegar justo lo que no entiendes. Es lo más tentador y lo que peor podrás revisar. Primero pide una explicación, resuelve tú un caso pequeño y delega el resto.

Una IA casi nunca te dirá «esto deberías decidirlo tú». Aceptará el encargo y elegirá por ti.

## Fuentes

- [GitHub Docs: Get the best results from Copilot cloud agent](https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results)
- [METR: actualización del estudio de productividad](https://metr.org/blog/2026-02-24-uplift-update/)
- [Anthropic: How AI assistance impacts coding skills](https://www.anthropic.com/research/AI-assistance-coding-skills)
