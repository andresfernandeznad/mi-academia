---
id: entregar-pull-request
title: "Entregar un pull request fácil de revisar"
minutes: 7
sources:
  - https://google.github.io/eng-practices/review/developer/cl-descriptions.html
  - https://google.github.io/eng-practices/review/developer/small-cls.html
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Abre un PR en tu repositorio con el trabajo del taller y escribe tú el porqué, la evidencia y qué mirar."
  learn: "A entregar trabajo hecho con agentes de forma que otra persona pueda fiarse."
  workshop: true
---
## Por qué importa

Tu cambio funciona desde el martes. Es viernes y nadie lo ha revisado: son 900 líneas, y la descripción dice «varios arreglos». Entregar bien es parte del trabajo, y con agentes, una parte cada vez mayor.

## Idea central

Quien revisa tiene diez minutos y no estuvo en tu conversación con el agente. Antes de pedir su tiempo:

1. **Léelo tú entero**, en la pantalla del PR. Encontrarás el `println` olvidado y el fichero que sobra.
2. **Un propósito.** ¿Refactor y función nueva? Dos PR, o al menos dos commits que se puedan leer por separado.
3. **Actualiza la rama** y espera a CI en verde.

La descripción tiene dos partes. El **título** dice qué hace, en una línea que se entienda sola dentro de un año: «Cobra una sola vez cuando se repite el aviso de pago», no «Fix bug». El **cuerpo** cuenta lo que el diff no enseña:

```markdown
## Por qué
El proveedor repite el aviso si tardamos más de 5 s. Cada repetición
creaba un cobro (incidencia 481, tres clientes en marzo).

## Qué cambia
Se guarda el identificador del aviso y los repetidos se ignoran.

## Cómo lo he comprobado
- `PagoRepetidoTest` falla en main y pasa aquí.
- A mano: el mismo aviso dos veces; un solo cobro. Salida abajo.

## Qué mirar
La restricción única de `V7__avisos.sql`. Los cobros antiguos no se tocan.
```

**«Qué mirar» ahorra más tiempo que nada**: señala la línea de la que dudas. Decir «no he podido probar con el proveedor real» no te hace peor; que lo descubra otra persona, sí.

El agente puede escribir el borrador. Tú comprueba que **cada frase sea cierta**, sobre todo en «Cómo lo he comprobado»: tienen que ser cosas que se han ejecutado. Si tu equipo pide indicar que has usado IA, indícalo. En cualquier caso, lo firmas tú: «lo hizo el agente» no contesta a ninguna pregunta.

Si es un cambio de pantalla, adjunta la captura de antes y la de después.

## Error típico

Una descripción que traduce el diff: «se añade el método X, se modifica la clase Y». Eso ya se ve. Lo que nadie puede ver es el motivo.

Las IA escriben descripciones largas y seguras: «mejora la robustez y el rendimiento». Borra todo lo que no hayas medido o probado.

## Fuentes

- [Google: descripciones](https://google.github.io/eng-practices/review/developer/cl-descriptions.html)
- [Google: cambios pequeños](https://google.github.io/eng-practices/review/developer/small-cls.html)
