---
id: dinero-y-redondeo
title: "Dinero: BigDecimal y redondeo"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/RoundingMode.html
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "Haz el objetivo «Dinero exacto»: ningún importe usa double y el total sale como dice el contrato."
  learn: "A calcular importes que cuadran con los de Contabilidad y a convertir una cláusula en código."
  workshop: true
---
## Por qué importa

Una tienda cobra 2,67 y el banco dice 2,68. Un céntimo parece una tontería hasta que Contabilidad tiene que explicar 4.000. Casi todos estos fallos vienen de usar `double` o de redondear en el momento equivocado.

## Idea central

`double` guarda números en base 2, y 0,1 no se puede escribir exacto en base 2. Lo que guarda es lo más parecido:

```java
0.1 + 0.2                // 0.30000000000000004
new BigDecimal("0.1")    // 0.1 exacto
new BigDecimal(0.1)      // 0.1000000000000000055511151231257827…
```

`BigDecimal` guarda decimales exactos. Créalo **desde texto**, no desde un `double`: si no, heredas el error.

Es inmutable. `total.add(precio)` devuelve otro objeto y no cambia `total`.

```java
BigDecimal total = BigDecimal.ZERO;
for (Entrada e : entradas) total = total.add(e.precio());
```

**Dividir obliga a decidir.** Un tercio no tiene final, y Java no decide por ti:

```java
diez.divide(tres);                            // ArithmeticException
diez.divide(tres, 2, RoundingMode.HALF_UP);   // 3.33
```

**El modo de redondeo cambia el resultado** cuando queda justo en medio:

| | 0,125 a dos decimales |
| --- | --- |
| `HALF_UP` | 0,13: el de toda la vida |
| `HALF_EVEN` | 0,12: a la cifra par, para no sumar siempre hacia el mismo lado |

**Cuándo redondear no lo decide el código.** Tres productos de 0,333 redondeados uno a uno dan 0,99; sumados antes, 1,00. Las dos cuentas son correctas. Cuál vale lo dice un contrato o una norma, así que se pregunta y se deja escrito. Mientras calculas, guarda los decimales de sobra y redondea solo donde diga la regla.

**Comparar tiene trampa.** `2.0` y `2.00` valen lo mismo, pero no son `equals`, porque su escala es distinta:

```java
new BigDecimal("2.0").equals(new BigDecimal("2.00"))     // false
new BigDecimal("2.0").compareTo(new BigDecimal("2.00"))  // 0: mismo valor
```

Por eso en los tests se usa `isEqualByComparingTo`, y por eso una `BigDecimal` es mala clave de un mapa.

Si solo sumas y restas importes ya redondeados, también valen los **céntimos en un `long`**: `1999` son 19,99 €. Es exacto y rápido. Con porcentajes o precios por hora, usa `BigDecimal`.

## Error típico

Calcular con `double` y «arreglarlo» al final con `Math.round(x * 100) / 100.0`. El error ya está dentro, y el resultado vuelve a ser un `double`.

Las IA usan `BigDecimal.valueOf(precio * cantidad)`, que parece correcto y no lo es: la multiplicación ya se hizo con `double`. Lo exacto tiene que serlo desde el fichero hasta la pantalla.

## Fuentes

- [Javadoc de BigDecimal](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html)
- [Javadoc de RoundingMode](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/RoundingMode.html)
