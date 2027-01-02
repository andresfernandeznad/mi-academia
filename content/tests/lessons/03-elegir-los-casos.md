---
id: elegir-los-casos
title: "Elegir los casos"
minutes: 9
sources:
  - https://docs.junit.org/6.1.2/writing-tests/parameterized-classes-and-tests.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/ZonedDateTime.html
outside:
  open: "Papel, o un fichero de texto vacío."
  how: "Coge una regla del ejercicio que aún no hayas probado. Antes de abrir el editor, escribe todos los casos que se te ocurran, uno por línea, con su resultado calculado a mano. Después tacha los que sobran."
  learn: "A pensar los casos desde la regla y no desde el código."
  project: true
---
## Por qué importa

«Recoger la bici con más de 7 días de retraso cuesta 5 €». Hay un test con 3 días y otro con 20, los dos en verde. El cliente que llega justo el séptimo día paga 5 € que no debe. El fallo está en un solo carácter, `>=` en lugar de `>`, y ningún test pasa por ahí.

## Idea central

No se puede probar todo. Se eligen pocos casos, y buenos, con dos ideas.

**1. Grupos que se comportan igual.** Entre 8 y 200 días de retraso la regla hace lo mismo: un caso por grupo basta. Diez casos del mismo grupo cuestan diez veces más y encuentran lo mismo.

**2. Las fronteras.** Los fallos viven donde se cambia de grupo. De cada frontera se prueba **el valor justo y el de al lado**:

```java
@ParameterizedTest(name = "{0} días: {1} céntimos")
@CsvSource({
    "0, 0",
    "7, 0",    // Todavía no
    "8, 500",  // Ya sí
    "200, 500",
})
void lateCollectionCostsFiveEuros(int days, int expected) {
  assertThat(Storage.feeCents(days)).isEqualTo(expected);
}
```

Un test **parametrizado** es el mismo con otros datos. Queda como una tabla que puede leer hasta quien no programa, y cada fila falla por separado.

**Una lista para no dejarte ninguna:**

| Pregunta | Ejemplos |
| --- | --- |
| ¿Y si no hay nada? | Lista vacía, texto vacío, sin fecha de fin |
| ¿Y si hay uno? ¿Y si hay muchos? | Una pieza; dos iguales |
| ¿Y si llegan en otro orden? | La última, primero |
| ¿Y si se pisan, se tocan o uno contiene a otro? | Dos reservas del mismo elevador |
| ¿Y el valor justo de cada límite? | 7 días, 0 €, el máximo |
| ¿Y el redondeo? | Un resultado que acaba en medio céntimo |
| ¿Y el calendario? | Febrero, 31 de diciembre, el cambio de hora |

**El calendario merece párrafo propio.** Un día no siempre tiene 24 horas: en España, el último domingo de marzo tiene 23 y el último de octubre, 25. «El día 1 a las 00:30» en Madrid es todavía el día anterior en UTC. Si una regla habla de días o de meses, pregunta **de qué zona** y prueba esos dos domingos.

**Elige datos que distingan.** Si pruebas un descuento del 10 % sobre 0 €, cualquier fórmula acierta. Con 4.000 céntimos y dos unidades, `2 + 2` y `2 * 2` dan lo mismo. Busca números donde una equivocación **se note**.

## Error típico

Mirar los `if` del código y escribir un test por rama. Encuentra lo que el código hace, no lo que olvidó: el caso que nadie pensó no tiene `if`. Empieza por la regla escrita.

Una IA propone muchos casos parecidos y se salta la frontera rara del negocio, porque no la conoce. Pídele la lista de casos antes que el código, y añade tú los que solo sabe quien trabaja allí.

## Fuentes

- [JUnit: tests parametrizados](https://docs.junit.org/6.1.2/writing-tests/parameterized-classes-and-tests.html)
- [Java: fechas con zona](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/ZonedDateTime.html)
