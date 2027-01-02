---
id: quien-prueba-a-los-tests
title: "¿Quién prueba a los tests?"
minutes: 9
sources:
  - https://pitest.org/quickstart/maven
  - https://martinfowler.com/bliki/TestCoverage.html
outside:
  open: "Una terminal en la carpeta «compensations/api» del ejercicio."
  how: "Ejecuta «mvn test-compile org.pitest:pitest-maven:mutationCoverage» con las opciones que da la guía. Abre en el navegador el informe que deja en «target/pit-reports» y busca una línea en rojo: es un cambio que tus tests no notaron. Decide si falta un caso o si el cambio no importa."
  learn: "A medir si tus tests encuentran fallos, y no solo si pasan por las líneas."
  project: true
---
## Por qué importa

«Tenemos un 92 % de cobertura», dice el informe del taller. Alguien borra por error la línea que aplica el descuento y los 240 tests siguen en verde. El 92 % era verdad: esa línea se ejecutaba. Nadie miraba qué salía de ella.

## Idea central

La forma honesta de saber si una suite encuentra fallos es **ponerle fallos**.

Las **pruebas de mutación** lo hacen solas. Una herramienta cambia una cosa pequeña del código, ejecuta los tests y mira si alguno falla:

| El código dice | El mutante dice |
| --- | --- |
| `days > 7` | `days >= 7` |
| `total - discount` | `total + discount` |
| `return fee;` | `return 0;` |
| `messages.send(…)` | (nada) |

- Si algún test falla, el mutante **muere**. Bien.
- Si todos pasan, **sobrevive**: has encontrado algo que nadie comprueba.

En Java la herramienta habitual es **PIT**. Es lenta si la sueltas por todo el proyecto, así que se usa donde están las reglas importantes.

Un superviviente se lee, no se persigue. Puede faltar un caso, casi siempre una frontera. O puede ser **equivalente**: el cambio no altera nada que se vea desde fuera, y no hay test posible. Buscar el 100 % acaba en tests absurdos.

Sin herramienta se hace igual: comenta una línea, ejecuta los tests y mira. Es la mejor manera de revisar los de otra persona.

**Los tests que escribe una IA** se revisan así, porque por fuera son impecables. Un orden que funciona:

1. **Tú escribes la lista de casos,** desde la regla y en una línea cada uno.
2. El agente escribe los tests, **sin tocar el código** que se prueba.
3. Rompes el código en cinco sitios. ¿Quién se entera?
4. Tiras los que nunca fallan y los que repiten.

## Error típico

Poner la cobertura como objetivo: «no se une nada con menos del 80 %». Aparecen tests que ejecutan líneas y no comprueban nada. Úsala para ver qué zonas nadie mira.

Pide a una IA «sube la cobertura al 90 %» y lo hará, con esos mismos tests. Pídele que mate mutantes concretos.

## Fuentes

- [PIT: empezar con Maven](https://pitest.org/quickstart/maven)
- [Martin Fowler: cobertura](https://martinfowler.com/bliki/TestCoverage.html)
