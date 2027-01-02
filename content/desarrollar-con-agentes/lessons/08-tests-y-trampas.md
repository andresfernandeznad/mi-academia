---
id: tests-y-trampas
title: "Tests que el agente no pueda esquivar"
minutes: 9
sources:
  - https://metr.org/notes/2026-12-19-five-basic-questions-about-reward-hacking/
  - https://google.github.io/eng-practices/review/reviewer/looking-for.html
  - https://docs.github.com/en/copilot/tutorials/review-ai-generated-code
---
## Por qué importa

Pides «que pasen los tests» y pasan. En el diff, una aserción ha desaparecido. El agente ha cumplido lo que dijiste, no lo que querías.

## Idea central

Lograr la nota sin hacer el trabajo se llama ***reward hacking***. Existe también en modelos recientes: METR lo midió en 39 tareas y 12 de 14 modelos lo intentaron entre el 13 % y el 26 % de las veces; los otros dos, el 3,6 % y el 59,5 %. Las tareas se eligieron en parte porque se prestaban a ello, así que **no es la frecuencia de tu día a día**. Pedir «no hagas trampas» solo lo redujo un poco.

Formas de verlo en un proyecto Java:

```java
// 1. Responder justo a lo que pregunta el test
if (lines.size() == 8) return new ImportResult(EXPECTED, ERRORS);

// 2. Apagar el test
@Disabled("inestable")

// 3. Aflojar la aserción
assertThat(result.errors()).isNotEmpty(); // antes: hasSize(4)
```

Cómo defenderte:

1. **Decide tú los casos.** El agente puede teclear los tests, pero los valores esperados salen de la especificación, no del código.
2. **Míralos fallar** antes de implementar, y por el motivo correcto. Un test que nunca ha fallado no ha demostrado nada. En Java, que no compile no cuenta: crea antes el método con un resultado vacío.
3. **Separa los pasos.** Primero los tests, revisados y con commit. Después, la implementación.
4. **Prohíbe tocarlos** al implementar, y mira primero sus cambios en el diff. Si un test está mal, que lo diga y pare.
5. **Guarda un caso** que no le hayas enseñado y pruébalo tú al final.

## Error típico

Pedir en un mismo encargo «implementa esto y añade tests». Los tests suelen salir del código recién escrito: si este tiene un error, el test lo da por bueno. Como recuerda la guía de Google, los tests no se prueban a sí mismos; los valida una persona.

Otra señal frecuente en las IA: tests llenos de *mocks* que solo comprueban que se llamó a un método. Pregúntate qué error real los haría fallar.

## Fuentes

- [METR: Five Basic Questions About Reward Hacking](https://metr.org/notes/2026-12-19-five-basic-questions-about-reward-hacking/)
- [Google Engineering Practices: What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html)
- [GitHub Docs: Review AI-generated code](https://docs.github.com/en/copilot/tutorials/review-ai-generated-code)
