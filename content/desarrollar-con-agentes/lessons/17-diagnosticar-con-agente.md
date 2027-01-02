---
id: diagnosticar-con-agente
title: "Encontrar por qué falla, con un agente"
minutes: 7
sources:
  - https://code.claude.com/docs/en/best-practices
  - https://code.claude.com/docs/en/common-workflows
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Resuelve la incidencia de los dos mensajes: reprodúcela, pide hipótesis con su prueba, escribe el test y arregla la causa."
  learn: "A llegar a la causa con ayuda de un agente, sin quedarte en el síntoma."
  workshop: true
---
## Por qué importa

Pegas un error, el agente cambia cuatro líneas y el error desaparece. A la semana vuelve por otro sitio. Había tapado el síntoma, y lo hizo muy deprisa.

## Idea central

En Java esencial aprendiste a reproducir, reducir y escribir un test en rojo. Con un agente el método es el mismo. Lo que cambia es **quién hace cada parte**.

1. **Tú reproduces.** Con un comando exacto que falla siempre. Sin él, el agente no sabe cuándo ha terminado.
2. **Limpia lo que pegas.** Traza completa, sí. Nombres, teléfonos y claves del registro, no. Y nada que tu empresa no permita enviar a esa herramienta.
3. **Pide hipótesis, no un arreglo:**

```text
Con `make informe`, el cliente 88 sale dos veces. No cambies nada todavía.
Dame tres causas posibles, de más a menos probable.
Para cada una: fichero y línea, y la prueba más rápida que la descartaría.
```

4. **Descarta.** Ejecuta esas pruebas, tú o él. Una causa está confirmada cuando explica **todo** lo que se ve: también por qué al cliente 87 no le pasa.
5. **Test en rojo antes del arreglo.** Lo decides tú, con el caso del aviso.
6. **Ahora sí, el arreglo,** donde está la causa y no donde se nota.
7. **Pregunta por los hermanos:** «¿quién más usa esta función o repite este error?».

Para saber si te ha dado la causa o un parche, mira **dónde** cambia. Un `distinct()` al final de la lista quita el duplicado que se ve. Si el origen es una función que usan otros tres sitios, siguen rotos.

Ponle un límite. Si tras dos intentos sigue probando cosas, para: le falta un dato. Consíguelo tú con el depurador o con un registro, y empieza una sesión limpia que incluya lo ya descartado.

## Error típico

«Arréglalo y prueba hasta que pase.» Con ese encargo, un `try/catch` vacío también vale. El objetivo no es que el test esté verde, sino saber por qué estaba rojo.

Las IA protegen donde duele: un `if (x != null)`, un reintento o un `distinct()`. Pide siempre la causa en una frase antes de mirar el código. Si no sabe decirla, todavía no la tiene.

## Fuentes

- [Claude Code: buenas prácticas](https://code.claude.com/docs/en/best-practices)
- [Claude Code: flujos habituales](https://code.claude.com/docs/en/common-workflows)
