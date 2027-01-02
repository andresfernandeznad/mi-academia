---
id: dividir-trabajo
title: "Dividir el trabajo y hacerlo en paralelo"
minutes: 9
sources:
  - https://google.github.io/eng-practices/review/developer/small-cls.html
  - https://code.claude.com/docs/en/worktrees
---
## Por qué importa

Un agente puede entregar 2.000 líneas en el tiempo de un café. Tú no puedes revisarlas en ese tiempo. Cuando escribir es barato, el cuello de botella eres tú, y conviene darle trabajo del tamaño que puedas comprobar.

## Idea central

La guía de Google para cambios pequeños se escribió pensando en personas y encaja igual de bien aquí: **un cambio hace una sola cosa, incluye sus tests y deja el sistema funcionando**. Como orientación, unas 100 líneas suele ser razonable y unas 1.000, demasiado.

Formas de cortar:

| Corte | Ejemplo en HelpDesk IA |
| --- | --- |
| **Vertical**: una función completa y pequeña | Ver la lista de tickets, de la base de datos a la pantalla |
| **Por capas**, con un contrato acordado | Primero el OpenAPI; después, API y pantalla por separado |
| **Refactor aparte** | Primero mover la clase sin cambiar nada; luego, la función nueva |

Prefiere el corte vertical cuando puedas: cada trozo se puede probar de verdad. Haz un **commit** en cada punto que funcione. Es tu forma de volver atrás cuando el siguiente paso salga mal.

**En paralelo** solo van las piezas independientes. Si dos agentes editan la misma carpeta, se pisan. Con `git worktree`, cada uno tiene su directorio y su rama sobre el mismo repositorio:

`git worktree add ../helpdesk-filtros -b filtros`

Un worktree separa **ficheros**, no lo demás: la base de datos local y los puertos siguen siendo compartidos. Tampoco trae lo que ignora Git, como `.env` o las dependencias instaladas. Al acabar, se juntan las ramas, se ejecutan **todos** los tests y se quita con `git worktree remove`. Cómo se juntan, en la lección 24.

## Error típico

Lanzar cinco agentes porque se puede. Si la tercera tarea depende de una decisión de la primera, tendrás versiones incompatibles. Y cinco cambios esperando tu revisión no son cinco cambios terminados.

A las IA se les va el alcance: aprovechan un arreglo para renombrar, reformatear y «mejorar» lo que hay al lado. Pide que lo anote en vez de hacerlo.

## Fuentes

- [Google Engineering Practices: Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html)
- [Claude Code: Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees)
