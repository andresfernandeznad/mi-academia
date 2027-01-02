---
id: refactorizar-con-red
title: "Cambiar código antiguo sin romperlo"
minutes: 8
sources:
  - https://refactoring.com/catalog/
  - https://docs.junit.org/current/user-guide/
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "Guarda la salida de tres cierres y moderniza el programa en pasos pequeños, comparando la salida después de cada commit."
  learn: "A mejorar código que está en uso sin que nadie note el cambio, salvo quien tenga que leerlo."
  workshop: true
---
## Por qué importa

Hay que añadir una regla a un método de 120 líneas que nadie entiende y que no tiene tests. Si lo cambias directamente, no sabrás qué más has cambiado. Si lo reescribes, tampoco.

## Idea central

**Refactorizar** es cambiar la forma del código **sin cambiar lo que hace**. Para saber que no ha cambiado, primero hay que fijar lo que hace hoy.

**1. Pon la red.** Un **test de caracterización** no dice lo que el código *debería* hacer, sino lo que **hace**, también lo raro. Lo ejecutas, copias el resultado y lo dejas como valor esperado:

```java
@Test
void keepsTheCurrentLetter() throws IOException {
    String letter = new LetterPrinter().print(sampleOrder());

    assertThat(letter).isEqualTo(Files.readString(Path.of("src/test/resources/carta.txt")));
}
```

Si descubres algo que parece un fallo, **anótalo y no lo arregles ahora**. Alguien puede depender de ello.

**2. Da pasos pequeños.** Un cambio, tests, commit. Si se ponen en rojo, deshaces un minuto de trabajo y no una tarde. Los más útiles:

- **Extraer método:** un trozo con un comentario encima suele ser un método con ese nombre.
- **Renombrar,** cuando ya sabes qué es cada cosa.
- **Sacar por parámetro** lo que el método va a buscar: la fecha de hoy, una configuración o un fichero. De golpe se puede probar.
- **Separar fases:** leer, calcular y escribir en tres sitios distintos.
- **Cambiar un texto o un número suelto por un tipo:** un `enum`, un `record`.

Deja que el editor haga los mecánicos. «Extraer método» y «Renombrar» no se equivocan con los usos; tú sí.

**3. Añade lo nuevo** cuando haya un sitio claro para ello. Primero haz que el cambio sea fácil; después, haz el cambio fácil.

**Un commit es un refactor o es un arreglo, nunca los dos.** Si la salida cambia en un refactor, sabes que es un error. Si se mezclan, nadie puede saberlo.

¿Cuándo **no** tocar? Si funciona, no hay que cambiarlo y nadie lo lee, déjalo. El código feo que no se mueve no cuesta nada.

## Error típico

Reescribirlo de cero «porque así no hay quien lo entienda». El método de 120 líneas tiene dentro veinte casos reales que no están escritos en ningún otro sitio, y la versión limpia los pierde.

También lo es pedirle a una IA que «limpie este fichero» y revisar un diff de 300 líneas. Entre los cambios de forma se cuela uno de comportamiento, como un `<` donde había un `<=`. Pídele un paso cada vez, con la red puesta.

## Fuentes

- [Catálogo de refactorizaciones de Martin Fowler](https://refactoring.com/catalog/)
- [JUnit User Guide](https://docs.junit.org/current/user-guide/)
