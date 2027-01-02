---
id: tests-a-fondo
title: "Tests que aguantan: límites, datos y ficheros"
minutes: 8
sources:
  - https://docs.junit.org/current/writing-tests/parameterized-classes-and-tests.html
  - https://docs.junit.org/current/writing-tests/built-in-extensions.html
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "Escribe al menos un test por aviso y compruébalos deshaciendo cada arreglo por separado."
  learn: "A dejar tests que avisan de verdad, no que suben un porcentaje."
  workshop: true
---
## Por qué importa

Hay 200 tests y el fallo ha llegado a producción. Todos probaban el caso normal. Otros dos fallan algunos lunes, y el equipo ya los relanza sin mirar. Un test solo sirve si cubre donde se rompe y si te fías de él.

## Idea central

**Los fallos viven en los límites.** Para «envío gratis desde 50 €», los casos que importan son 49,99, 50,00 y 50,01. Busca siempre:

- justo antes, en y justo después del límite;
- cero, uno y muchos;
- vacío, `null` y repetido;
- el caso que debe ser rechazado.

Con datos que no caben en un `@CsvSource`, usa `@MethodSource`:

```java
@ParameterizedTest
@MethodSource
void freeShippingFromFifty(BigDecimal amount, BigDecimal expected) {
    assertThat(shipping(amount)).isEqualByComparingTo(expected);
}

static Stream<Arguments> freeShippingFromFifty() {   // mismo nombre, static
    return Stream.of(
            arguments(new BigDecimal("49.99"), new BigDecimal("4.95")),
            arguments(new BigDecimal("50.00"), BigDecimal.ZERO));
}
```

**Ficheros de verdad, en una carpeta que se borra sola:**

```java
@Test
void skipsTheHeader(@TempDir Path folder) throws IOException {
    Path file = Files.writeString(folder.resolve("socios.csv"), "id;nombre\n1;Ana\n");

    assertThat(new MemberReader().read(file)).hasSize(1);
}
```

**Preparación común** en un método `@BeforeEach`, que se ejecuta antes de **cada** test. JUnit crea un objeto nuevo de la clase por test, así que los campos no se comparten, salvo los `static`. `@Nested` agrupa en clases internas los que parten de la misma situación.

Si el *preparar* ocupa veinte líneas, crea un método que dé un objeto válido y cambia solo lo que importa en ese test: `cliente().conCiudad(null)`.

**Un test que a veces falla** depende de algo que no controla:

| Depende de | Se arregla con |
| --- | --- |
| la hora o el día | un `Clock` fijo |
| la zona o el idioma del ordenador | indicarlos en el código, o `@DefaultTimeZone` y `@DefaultLocale` en el test |
| el orden de un `HashMap` | `containsExactlyInAnyOrder`, o una colección ordenada |
| otro test que se ejecutó antes | no compartir estado `static` ni ficheros |
| una espera fija (`sleep`) | esperar a que se cumpla la condición |

El nombre del test es la frase que leerás cuando falle. `rejectsNegativeKilos` dice qué se ha roto; `test3`, no.

## Error típico

Relanzar el test que falla a veces hasta que salga verde. Puede que el intermitente no sea el test, sino el código, y que en producción pase lo mismo.

Perseguir el 100 % de cobertura también engaña. La cobertura dice qué líneas **se ejecutaron**, no qué se comprobó. Una IA llega al 100 % con tests que no exigen nada. Pregunta otra cosa: si cambio este `>=` por `>`, ¿alguien se entera?

## Fuentes

- [JUnit: tests parametrizados](https://docs.junit.org/current/writing-tests/parameterized-classes-and-tests.html)
- [JUnit: carpetas temporales, zona e idioma](https://docs.junit.org/current/writing-tests/built-in-extensions.html)
