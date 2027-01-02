---
id: reconducir-agente
title: "Cuando el agente se desvía"
minutes: 7
sources:
  - https://code.claude.com/docs/en/checkpointing
  - https://git-scm.com/docs/git-restore
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Provoca un desvío: da un encargo ambiguo a propósito, páralo, guarda lo que sirva y deshaz lo demás."
  learn: "A recuperar el control sin perder trabajo, antes de que te pase con prisa."
  workshop: true
---
## Por qué importa

Pediste un cambio en una clase. Veinte minutos después hay catorce ficheros tocados, dos buenas ideas y un test que ya no comprueba nada. Hay que salvar lo bueno sin quedarse con el resto.

## Idea central

Señales de que se ha desviado:

- toca ficheros que no estaban en el plan;
- cambia el test, la configuración o el propio objetivo para que «pase»;
- prueba lo mismo con pequeñas variaciones;
- dice que ha terminado y no ha ejecutado la comprobación.

**Para pronto.** Interrumpirlo no pierde nada (en Claude Code, `Esc`). Después mira qué hay, con Git y no con su resumen:

```bash
git status --short         # qué ha tocado, también lo nuevo
git diff --stat            # cuánto
git diff src/Precio.java   # el detalle
```

**Guarda lo bueno y deshaz el resto:**

```bash
git add src/Precio.java && git commit -m "fix: round the price once"
git restore src/ pom.xml   # los ficheros que Git ya conocía vuelven atrás
git clean -nd              # enseña qué ficheros y carpetas nuevos borraría
git clean -fd              # los borra, sin papelera
```

Nunca `git clean -fd` sin mirar antes `-nd`. Si el agente hizo `git add`, usa `git restore --staged --worktree`. Y si había cambios **tuyos** sin guardar en esos ficheros, `restore` también se los lleva. Por eso se hace un commit antes de cada encargo: convierte cualquier desastre en un minuto.

Las herramientas tienen su propio «deshacer». En Claude Code, `/rewind` vuelve a un punto de la conversación y recupera los ficheros que editó. **No recupera** los que solo cambió un comando de la terminal, y su documentación dice que no sustituye a Git. Es cómodo para el último paso; para lo demás, Git.

**Averigua qué falló** antes de repetir:

| Qué falló | Qué cambias |
| --- | --- |
| El encargo era ambiguo | Ponle alcance y criterio de fin |
| Le faltaba un dato | Dáselo, o escríbelo en `AGENTS.md` |
| No tenía cómo comprobarse | Dale el comando |
| Podía tocar lo que no debía | Quítale el permiso |

Empieza limpio con eso. Si falla otra vez en lo mismo, hazlo tú: no todo encargo compensa.

## Error típico

Discutir con él. Cada corrección añade al contexto otra versión equivocada, y acabas con un código que ha pasado por seis manos. Dos correcciones, como mucho.

El contrario es deshacerlo todo por enfado. A menudo la mitad sirve, y el error era de una frase de tu encargo.

## Fuentes

- [Claude Code: puntos de control](https://code.claude.com/docs/en/checkpointing)
- [git restore](https://git-scm.com/docs/git-restore)
