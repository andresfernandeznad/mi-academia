---
id: dependencias-inventadas
title: "Dependencias y APIs inventadas"
minutes: 7
sources:
  - https://arxiv.org/pdf/2605.17062
  - https://docs.github.com/en/copilot/tutorials/review-ai-generated-code
---
## Por qué importa

El agente añade una librería con un nombre perfecto para lo que necesitas. No existía hasta la semana pasada: alguien vio que las IA la recomendaban y publicó un paquete malicioso con ese nombre.

## Idea central

Un modelo genera texto probable, y a veces un nombre probable no existe. Con una **API inventada** tienes suerte: en Java no compila. Una **dependencia inventada** es peor, porque instalarla ejecuta o incorpora código de quien haya registrado el nombre. El ataque se llama ***slopsquatting***.

Un estudio de 2026 con cinco modelos encontró que entre el 3,6 % y el 5 % de los paquetes que mencionaban no existían. Midió Python y JavaScript, no Maven, y los cinco compartían 104 nombres inventados: que dos IA coincidan **no demuestra** que algo exista.

Antes de aceptar una dependencia:

| Pregunta | Dónde mirar |
| --- | --- |
| ¿Hace falta? | El JDK, Spring o lo que ya usas |
| ¿Es la auténtica? | La documentación oficial del proyecto, no el resumen del agente |
| ¿Está viva? | Versiones recientes, mantenedores, avisos de seguridad |
| ¿Puedo usarla? | La licencia |
| ¿Existe esa versión? | `maven-metadata.xml` en Maven Central o `npm view` |

Las versiones son un caso aparte: el modelo recuerda las de su entrenamiento. Suelen existir y estar anticuadas, así que compilan y nadie se entera.

## Error típico

Comprobar solo que el paquete **existe**. En un ataque, existe. Lo que buscas es que sea el que enlaza la documentación oficial.

Con las APIs, las IA mezclan versiones: configuran Spring Security con clases retiradas hace años o usan módulos de Angular en un proyecto *standalone*. Indica la versión en `AGENTS.md` y pide que consulte la documentación de **esa** versión.

## Fuentes

- [Re-evaluating LLM Package Hallucinations on the 2026 Frontier-Model Cohort](https://arxiv.org/pdf/2605.17062)
- [GitHub Docs: Review AI-generated code](https://docs.github.com/en/copilot/tutorials/review-ai-generated-code)
