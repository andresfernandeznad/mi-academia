---
id: un-test-que-se-lee
title: "Un test que se lee"
minutes: 8
sources:
  - https://docs.junit.org/6.1.2/writing-tests/parameterized-classes-and-tests.html
  - https://docs.assertj.dev/assertj-core/3.27/
---
## Por qué importa

Son las seis de la tarde y un test en rojo impide publicar. Se llama `test3` y dice `expected: <true> but was: <false>`. Lo escribió alguien que ya no está. Hay dos salidas: dedicarle una hora o borrarlo. Casi siempre se borra.

## Idea central

Un test tiene tres partes, en este orden: **preparar**, **hacer** y **comprobar**.

```java
@Test
void membersPayTenPercentLess() {
  Quote quote = new Quote(member, List.of(item("Revisión", 4000)));

  int total = quote.totalCents();

  assertThat(total).isEqualTo(3600);
}
```

**El nombre dice la regla.** Si falla, la lista de tests en rojo ya cuenta qué se ha roto: «los socios pagan un 10 % menos». `testTotal` no cuenta nada.

**Una sola razón para fallar.** Puede haber varias comprobaciones si hablan de lo mismo. Si un test registra, cobra y entrega, al fallar no sabes qué parte fue, y las de detrás no se llegan a mirar.

**Los números se ven.** El resultado esperado se escribe a mano: `3600`. Si lo calculas con la misma fórmula que el código, los dos se equivocan juntos:

```java
assertThat(total).isEqualTo(4000 * 90 / 100); // Copia la regla en lugar de comprobarla
```

**Lo importante, a la vista; lo demás, fuera.** Si para probar un descuento hacen falta veinte líneas de cliente, dirección y teléfono, nadie ve qué importa. Un método como `item("Revisión", 4000)` esconde lo que da igual.

**La comprobación, lo más concreta posible.** AssertJ, que viene con Spring Boot, da mensajes útiles si le preguntas bien:

| En lugar de | Escribe | Si falla, lees |
| --- | --- | --- |
| `assertThat(list.size() == 2).isTrue()` | `assertThat(list).hasSize(2)` | Qué había en la lista |
| `assertThat(list.get(0).name())…` | `assertThat(list).extracting(Repair::bike).containsExactly("Roja", "Azul")` | Qué sobra y qué falta |
| `try { … fail() } catch …` | `assertThatThrownBy(() -> …).isInstanceOf(Closed.class)` | Qué excepción llegó |

**Prueba lo que se ve desde fuera,** no cómo está hecho. Si el test sabe que por dentro hay una lista y se recorre dos veces, cualquier mejora lo rompe. Pregunta a la clase lo mismo que le preguntaría quien la usa.

## Error típico

`assertThat(quote.totalCents());` y nada más. Compila, sale en verde y no comprueba nada: falta el `isEqualTo`. Lo encuentras viendo fallar el test.

Una IA tiende a escribir tests largos con nombres correctos y comprobaciones flojas: `isNotNull()`, `isPositive()`. Un total de un céntimo también es positivo. Lee primero la última línea de cada test.

## Fuentes

- [JUnit: escribir tests](https://docs.junit.org/6.1.2/writing-tests/parameterized-classes-and-tests.html)
- [AssertJ: documentación](https://docs.assertj.dev/assertj-core/3.27/)
