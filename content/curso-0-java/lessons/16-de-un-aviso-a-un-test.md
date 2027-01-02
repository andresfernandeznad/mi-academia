---
id: de-un-aviso-a-un-test
title: "Del aviso al test que falla"
minutes: 8
sources:
  - https://docs.junit.org/current/user-guide/
  - https://git-scm.com/docs/git-bisect
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "Resuelve los avisos uno a uno: reprodúcelo con sus datos, escribe el test en rojo y haz el arreglo mínimo, en dos commits."
  learn: "A demostrar que un fallo existía y que ya no está, con pruebas que puede repetir otra persona."
  workshop: true
---
## Por qué importa

«A veces el carrito sale mal.» Con eso no se puede arreglar nada. El trabajo está en convertir esa frase en un test que falle siempre. Cuando lo tienes, el arreglo suele ser lo más corto del día.

## Idea central

**1. Pide lo que falta.** Qué hizo, qué esperaba, qué salió y cuándo. Un caso real vale más que una explicación: el carrito 5521, no «algunos carritos».

**2. Reproduce.** Con los mismos datos y el mismo entorno: versión, zona horaria, idioma y orden de los pasos. Si a ti te funciona, la diferencia entre los dos entornos **es la pista**.

**3. Reduce.** Quita datos mientras siga fallando. De un fichero de 4.000 líneas se llega a 2, y esas 2 casi dicen la causa.

**4. Escribe el test y míralo fallar.**

```java
@Test
void appliesTheCouponOnlyOnce() {
    var cart = new Cart();
    cart.add("taza", 2, euros("10.00"));

    cart.applyCoupon("BIENVENIDA"); // 5 euros menos
    cart.applyCoupon("BIENVENIDA");

    assertThat(cart.total()).isEqualByComparingTo("15.00");
}
```

Tiene que fallar **por el motivo del aviso**: «esperaba 15.00 y salió 10.00». Si falla porque no compila o porque faltan datos, todavía no has reproducido nada.

**5. Arregla lo mínimo** hasta que pase, y ejecuta los demás tests.

**6. Busca a sus hermanos.** Quien cometió ese error pudo repetirlo. Mira los demás sitios que hacen lo mismo.

Guárdalo en dos commits: `test:` con el rojo y `fix:` con el arreglo. Quien revisa puede ver que el test fallaba de verdad.

Si antes funcionaba y no sabes qué lo rompió, Git lo busca por ti:

```bash
git bisect start
git bisect bad                 # ahora falla
git bisect good v2.3           # aquí funcionaba
git bisect run mvn -q test -Dtest=CartTest
git bisect reset
```

Va probando la mitad de los commits que quedan: entre 1.000 encuentra el culpable en unos 10 pasos. Ojo: el test nuevo no existe en los commits antiguos, así que déjalo sin añadir a Git mientras buscas. Si un commit no compila, Maven falla y Git lo daría por malo: busca a mano y sáltalo con `git bisect skip`.

## Error típico

Arreglar primero y escribir el test después. Ese test sale verde a la primera y no sabes si detecta el fallo. Si ya te ha pasado, deshaz el arreglo un momento y comprueba que se pone en rojo.

Otro es dar por buena la causa que trae el aviso. «Será la caché» es una suposición de quien lo sufre. Lo que sí es un dato es lo que vio. Las IA se agarran a esa suposición con entusiasmo y arreglan la caché.

## Fuentes

- [JUnit User Guide](https://docs.junit.org/current/user-guide/)
- [git bisect](https://git-scm.com/docs/git-bisect)
