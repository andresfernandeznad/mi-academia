---
id: cambiar-sin-tests
title: "Refactorizar sin tests, con un agente"
minutes: 7
sources:
  - https://code.claude.com/docs/en/common-workflows
  - https://google.github.io/eng-practices/review/developer/small-cls.html
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Haz el objetivo «Cambia lo que nadie probó»: fija las compensaciones de hoy, encarga el refactor y añade la regla nueva en otro commit."
  learn: "A delegar un refactor y poder demostrar que no cambia nada."
  workshop: true
---
## Por qué importa

El cálculo tiene cuatro `if` anidados, variables de una letra y ningún test. Un agente lo deja precioso en un minuto. ¿Hace lo mismo? Nadie puede contestar, porque nadie escribió lo que hacía.

## Idea central

Ya sabes poner una red: tests que fijan lo que el código hace hoy, también lo raro. Con un agente, el reparto importa:

| Paso | Quién | Por qué |
| --- | --- | --- |
| Listar las ramas y los límites | Agente, citando líneas | Lo hace rápido y se comprueba leyendo |
| Elegir los casos | **Tú** | Aquí se decide qué no puede cambiar |
| Obtener los valores | **El programa antiguo** | Ni tú ni él: se ejecuta y se copia |
| Escribir los tests | Cualquiera | Tú los revisas |
| Refactorizar | Agente, sin permiso para tocar esos tests | Un paso y un commit cada vez |

El punto delicado es el tercero. Si el agente **calcula** el valor esperado leyendo el código, repite en el test el mismo malentendido que tendrá en el refactor, y los dos coinciden. Ejecuta el programa y copia lo que sale.

Comprueba la red antes de usarla: cambia un `<=` por `<` o borra una rama. Si ningún test se pone en rojo, falta un caso.

Cuando aparezca una regla extraña, hay tres posibilidades:

- **Está acordada:** hay un documento que lo dice. Se queda, con su test y un nombre claro.
- **Es un fallo:** se corrige después, en su propio commit, cuando alguien lo confirme.
- **Nadie la usa:** no lo supongas por los datos de ejemplo. Pregunta y, si se confirma, quítala aparte.

La función nueva llega al final, cuando haya un sitio claro para ella. Refactor primero, función después, y nunca en el mismo commit: quien revisa tiene que poder decir «aquí no cambia nada» de uno y «aquí cambia esto» del otro.

## Error típico

Encargar «refactoriza esto y añade la regla nueva». Vuelve un diff donde todo ha cambiado. Si un importe sale distinto, puede ser la regla o puede ser un error, y hay que mirarlo todo.

Las IA **corrigen rarezas sin avisar**. Ven que el primer mes se cobra doble, les parece un error y lo «arreglan» de paso. Pide que anote lo que le parezca raro en vez de cambiarlo.

## Fuentes

- [Claude Code: flujos habituales](https://code.claude.com/docs/en/common-workflows)
- [Google: cambios pequeños](https://google.github.io/eng-practices/review/developer/small-cls.html)
