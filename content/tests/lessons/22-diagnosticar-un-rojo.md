---
id: diagnosticar-un-rojo
title: "Del rojo a la causa"
minutes: 10
sources:
  - https://maven.apache.org/surefire/maven-surefire-plugin/examples/single-test.html
  - https://git-scm.com/docs/git-bisect
  - https://docs.junit.org/6.1.2/writing-tests/test-execution-order.html
outside:
  open: "Una terminal en la carpeta «compensations/api» del ejercicio."
  how: "Ejecuta un solo test con «mvn test -Dtest=CompensationRulesTest». Cambia el resultado esperado para que falle, abre el fichero de texto que deja en «target/surefire-reports» y busca la primera línea que nombra una clase tuya. Después, pon un punto de parada en esa línea y ejecútalo desde el editor en modo depuración."
  learn: "A ir de un mensaje de error a la línea que importa, y a mirar los valores en lugar de suponerlos."
  project: true
---
## Por qué importa

La integración continua está en rojo: 34 tests fallan, en cinco clases, y en tu ordenador pasan todos. Se puede ir abriendo ficheros hasta que algo suene raro. O se puede ir recortando el problema hasta que solo quepa en un sitio.

## Idea central

Diagnosticar es **descartar mitades**. En este orden:

**1. Lee el primer error, no el último.** Con 34 rojos suele haber una causa. «*ApplicationContext failure threshold exceeded*» en todas las clases dice que Spring no arrancó, y el motivo está una sola vez, en el primero, al final de la cadena de `Caused by`. Los demás son eco.

**2. Lee el mensaje entero.** *expected* es lo que pide el test y *but was*, lo que dio el código. Muchas veces basta: una diferencia de una hora es una zona horaria; de un céntimo, un redondeo; un elemento de más, datos de otro test.

**3. Ejecuta uno solo.** Si falla, tienes un caso pequeño que repetir en segundos:

```bash
mvn test -Dtest=StorageTest#lateCollectionCostsFiveEuros
```

**4. Si solo pasa, el problema es la compañía.** Otro test le deja algo: una variable `static`, una fila, un servidor sin cerrar. Cambia el orden a propósito hasta verlo:

```bash
mvn test -Dtest=StorageTest \
  '-Djunit.jupiter.testmethod.order.default=org.junit.jupiter.api.MethodOrderer$Random' \
  -Djunit.jupiter.execution.order.random.seed=1
```

Con la misma semilla, el mismo orden: ya se repite cuando quieras.

**5. Si pasa aquí y falla allí, busca la diferencia.** La zona horaria (en las máquinas de integración continua suele ser UTC), la versión de Java o de Node, una variable de entorno, las mayúsculas en los nombres de fichero, menos procesador. La zona se imita fácil:

```bash
mvn test -Dtest=StorageTest -DargLine=-Duser.timezone=UTC
```

**6. Si ayer funcionaba, pregunta a Git.** `git bisect` busca el cambio que lo rompió probando por la mitad: con 200 *commits*, unos ocho intentos.

```bash
git bisect start HEAD v1.2 --   # Este falla, aquel iba bien
git bisect run mvn -q test -Dtest=StorageTest
git bisect reset
```

Si no ha cambiado nada y antes pasaba, lo que ha cambiado es **el calendario**: el test depende de la fecha de hoy.

**7. Y entonces, el depurador.** Con un caso que falla siempre, un punto de parada te enseña los valores de verdad. Antes de seguir, di en voz alta qué esperas ver. Cuando no coincida, has llegado.

**Arreglado no es «ya no falla».** Es poder decir **por qué** fallaba y provocarlo otra vez. Después decide dónde está el error: en el test, en el código o en la regla.

## Error típico

Cambiar tres cosas a la vez y volver a ejecutar. Si pasa, no sabes cuál era. Una cada vez, y deshaz la que no sirvió.

Una IA con un test en rojo propone un arreglo en el primer intento, sin haber repetido el fallo. Pídele que enseñe la orden con la que lo reproduce y la causa en una frase, antes de tocar nada.

## Fuentes

- [Maven Surefire: ejecutar un solo test](https://maven.apache.org/surefire/maven-surefire-plugin/examples/single-test.html)
- [Git: bisect](https://git-scm.com/docs/git-bisect)
- [JUnit: el orden de los tests](https://docs.junit.org/6.1.2/writing-tests/test-execution-order.html)
