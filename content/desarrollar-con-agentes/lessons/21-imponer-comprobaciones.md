---
id: imponer-comprobaciones
title: "Hooks: que ocurra siempre"
minutes: 8
sources:
  - https://code.claude.com/docs/en/hooks-guide
  - https://git-scm.com/docs/githooks
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Escribe un hook que no deje terminar con tests en rojo, pruébalo a mano en los dos casos y después con el agente."
  learn: "A convertir una regla importante en algo que no depende de que nadie se acuerde."
  workshop: true
---
## Por qué importa

`AGENTS.md` dice «ejecuta los tests antes de terminar». Nueve de cada diez veces lo hace. La décima llega un viernes, con prisa, y la descubre otra persona.

## Idea central

Una instrucción la cumple el modelo, si se acuerda. Un **hook** lo ejecuta la herramienta, siempre, en un momento fijo.

En Claude Code se declara en `.claude/settings.json`:

```json
{
  "hooks": {
    "Stop": [
      { "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/lint.sh" }] }
    ]
  }
}
```

`Stop` ocurre cuando el agente va a terminar. Otros momentos útiles: `PreToolUse`, antes de usar una herramienta, y `PostToolUse`, después.

El script recibe un JSON por la entrada y contesta con su **código de salida**:

| Código | Qué pasa |
| --- | --- |
| 0 | adelante |
| **2** | bloquea, y lo escrito en la salida de errores le llega al agente |
| otro | error del hook; en general **no bloquea** |

```bash
#!/usr/bin/env bash
input=$(cat)
# Ya lo hemos devuelto una vez: déjalo terminar y que lo vea una persona.
if grep -q '"stop_hook_active": *true' <<< "$input"; then exit 0; fi
if ! output=$(npm run --silent lint 2>&1); then
  echo "El lint falla. Arréglalo antes de terminar:" >&2
  tail -n 20 <<< "$output" >&2
  exit 2
fi
```

Cada línea evita un problema real:

- `stop_hook_active` evita que se quede dando vueltas: la segunda vez deja terminar.
- `exit 2`, porque un `exit 1` no bloquearía y creerías que sí.
- `tail`, porque 2.000 líneas de error llenan el contexto.

En macOS y Linux, dale permiso para ejecutarse con `chmod +x .claude/hooks/lint.sh`. Sin él da el error 126 y, como no es un 2, no bloquea.

**Pruébalo sin el agente:** `echo '{}' | .claude/hooks/lint.sh; echo $?`, una vez en verde y otra con algo roto. Un hook que nunca has visto fallar no sabes si funciona. Y que sea rápido: se ejecuta cada vez.

**No es la única puerta.** Cada una protege de algo distinto:

| | Protege de | No protege de |
| --- | --- | --- |
| Hook del agente | que el agente se olvide | quien trabaja sin él |
| `pre-push` de Git | subir algo roto | quien se lo salta o no lo instaló |
| CI | que entre en `main` | nada, si es obligatorio para fusionar |

La garantía es CI. Los otros dos avisan antes. Si tu herramienta no tiene hooks, usa `pre-push`.

## Error típico

Abrir un repositorio ajeno y aceptar su configuración sin leerla. Un hook es **código que se ejecuta con tu usuario**: puede leer tus claves. Mira `.claude/`, `.mcp.json` y similares antes de confiar en la carpeta.

Otro: poner la suite entera, de ocho minutos, en `Stop`. A la tercera vez lo desactivas. Pon lo rápido ahí y lo lento en CI.

## Fuentes

- [Claude Code: guía de hooks](https://code.claude.com/docs/en/hooks-guide)
- [Git: hooks](https://git-scm.com/docs/githooks)
