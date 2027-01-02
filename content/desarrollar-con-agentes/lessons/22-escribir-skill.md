---
id: escribir-skill
title: "Escribe una skill que se use sola"
minutes: 7
sources:
  - https://code.claude.com/docs/en/skills
  - https://agentskills.io/specification
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Resuelve una reclamación, convierte ese recorrido en una skill y pruébala en una sesión limpia sin nombrarla."
  learn: "A escribir procedimientos que un agente sigue y otra persona puede revisar."
  workshop: true
---
## Por qué importa

Has explicado tres veces cómo se prepara el informe mensual: qué comando, qué se comprueba, a quién avisar. Si lo escribes una vez en el sitio correcto, el agente lo hará igual en tu ordenador y en el de tu compañera.

## Idea central

Una skill es un procedimiento escrito. Vive en el repositorio y se revisa como el resto del código:

```markdown
---
name: cierre-mensual
description: Prepara y comprueba el cierre mensual de ventas. Úsala cuando pidan el cierre, el informe del mes o cuadrar las ventas.
---

1. Pide el mes si no lo han dicho. Formato: 2026-04.
2. Ejecuta `make cierre MES=<mes>`. Si falla, para y enseña el error.
3. Compara el total con `data/caja/<mes>.csv`. Si no cuadra, lista las
   diferencias y no sigas.
4. Entrega: el total, el número de ventas y lo que no cuadre.

No envíes nada a contabilidad. Eso lo hace una persona.
```

En Claude Code va en `.claude/skills/cierre-mensual/SKILL.md`; otros agentes usan `.agents/skills/`.

**La descripción decide si se usa.** El agente solo ve el nombre y la descripción hasta que la abre. Di qué hace y **cuándo**, con las palabras que escribiría una persona. «Utilidades de informes» no se activará nunca.

**El cuerpo es un encargo**: pasos, comandos exactos, qué hacer si algo falla, qué se entrega y qué no se hace. Si un paso es siempre igual, ponlo en un script dentro de la carpeta y que lo ejecute: un script no improvisa.

**Lo peligroso no se activa solo.** Si publica, envía o borra, añade `disable-model-invocation: true` en Claude Code y solo la lanzarás tú, escribiendo `/cierre-mensual`.

**Pruébala con una sesión limpia**, tres veces:

1. pide la tarea **sin nombrar** la skill: ¿la usa?;
2. pide algo parecido que no le corresponde: ¿se queda quieta?;
3. provoca el fallo de un paso: ¿para donde debe?

Si no se activa, cambia la descripción. Si se salta un paso, el texto es ambiguo o demasiado largo.

## Error típico

Escribirla antes de hacer la tarea. Sale un procedimiento imaginado, con pasos que nadie sigue. Hazla primero con el agente, corrige y pide que escriba la skill a partir de **lo que ha funcionado**.

Las IA las llenan de consejos generales: «escribe código limpio», «sé riguroso». No cambian nada y ocupan contexto. Deja solo lo que no sabría sin leerlo.

## Fuentes

- [Claude Code: skills](https://code.claude.com/docs/en/skills)
- [Agent Skills: el formato](https://agentskills.io/specification)
