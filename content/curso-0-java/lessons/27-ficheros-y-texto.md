---
id: ficheros-y-texto
title: "Ficheros: codificación, líneas y expresiones regulares"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/nio/file/Files.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/regex/Pattern.html
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "Resuelve el aviso de las tabletas viejas: averigua qué tiene ese fichero, haz que se pueda leer y que un error diga qué fichero falló."
  learn: "A tratar con ficheros de otros, que nunca vienen exactamente como dicen."
  workshop: true
---
## Por qué importa

Un proveedor manda un fichero y en la pantalla sale «CompaÃ±Ã­a». Otro tiene 3 GB y el programa se queda sin memoria. Intercambiar ficheros sigue siendo la forma más común de conectar dos empresas, y casi siempre fallan las mismas cosas.

## Idea central

Un fichero contiene **bytes**. Para leer letras hace falta saber la **codificación**, y el fichero no la dice. La `ñ` son dos bytes en UTF-8 y uno en `windows-1252`, que es lo que aún guardan muchos programas antiguos.

Lo que ves te dice qué ha pasado:

| Ves | Ha pasado |
| --- | --- |
| `Ã±` en lugar de `ñ` | era UTF-8 y se leyó como windows-1252 |
| `�` en lugar de `ñ` | era windows-1252 y se leyó como UTF-8 |
| `MalformedInputException` | lo mismo, con un método estricto |

`Files.readString` y `Files.readAllLines` usan UTF-8 y son **estrictos**: si hay bytes que no encajan, fallan. Es una suerte: mejor un error que letras cambiadas en la base de datos. Otra codificación se indica:

```java
List<String> lineas = Files.readAllLines(fichero, Charset.forName("windows-1252"));
```

Al revés no hay aviso: casi cualquier secuencia de bytes es válida en windows-1252. Por eso UTF-8 se prueba primero.

Algunos programas ponen al principio una marca invisible, el **BOM** (`\uFEFF`). La primera columna deja de llamarse `id` y no la encuentras: mira si la primera línea empieza por ese carácter y quítalo.

**Ficheros grandes.** `readAllLines` lo mete todo en memoria. `Files.lines` va línea a línea, pero deja el fichero abierto, así que hay que cerrarlo:

```java
try (Stream<String> lineas = Files.lines(fichero)) {
    return lineas.filter(l -> l.contains("ERROR")).count();
}
```

**Expresiones regulares,** para sacar trozos de un texto con forma fija:

```java
private static final Pattern LECTURA =
        Pattern.compile("(?<matricula>\\d{4}[A-Z]{3})\\s+(?<km>\\d+) km");

var m = LECTURA.matcher("1234BCD 18500 km");
if (m.matches()) {
    String matricula = m.group("matricula");   // 1234BCD
}
```

`\\d` es una cifra, `{4}` cuatro veces, `+` una o más y `(?<nombre>…)` guarda ese trozo. `matches()` exige que encaje **todo** el texto; `find()` busca dentro. En Java, cada `\` se escribe doble.

**CSV no es `split`.** Sirve si controlas el fichero y los valores no llevan separadores. Con comillas, separadores o saltos de línea dentro de un campo, usa una librería como Apache Commons CSV.

## Error típico

Arreglar los caracteres raros con `replace("Ã±", "ñ")`. Hay una sustitución para cada letra y siempre falta una. El dato se leyó mal: se corrige al leer, no después.

Otro es fiarse de la extensión: un `.csv` no dice qué separador lleva, en qué codificación está ni si trae cabecera. Pregúntalo, escríbelo y comprueba la primera línea antes de importar mil.

## Fuentes

- [Javadoc de Files](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/nio/file/Files.html)
- [Javadoc de Pattern](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/regex/Pattern.html)
