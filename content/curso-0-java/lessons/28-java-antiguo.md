---
id: java-antiguo
title: "De Java 8 a hoy: leer y actualizar código antiguo"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/migrate/getting-started.html
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/jdeprscan.html
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Date.html
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "En el refactor, cambia Date por java.time, los tipos crudos por genéricos y las clases de datos por records, un commit cada vez."
  learn: "A modernizar un programa en uso sin cambiar sus resultados."
  workshop: true
---
## Por qué importa

Mucho software de empresa sigue en Java 8 u 11. Te van a pedir las dos cosas: arreglar algo allí sin poder usar lo nuevo, y ayudar a subirlo de versión sin parar el negocio.

## Idea central

**Reconocerlo.** Lo que verás y su equivalente de hoy:

| Antes | Ahora |
| --- | --- |
| `new Comparator<Socio>() { public int compare(…) }` | una lambda o `Comparator.comparing` |
| `List` sin tipo y `(Socio) lista.get(i)` | `List<Socio>` |
| `Date`, `Calendar`, `SimpleDateFormat` | `java.time` |
| `Vector`, `Hashtable`, `StringBuffer` | `ArrayList`, `HashMap`, `StringBuilder` |
| cerrar en un `finally` | `try`-with-resources |
| constantes `int` para los estados | `enum` |
| `javax.servlet`, `javax.persistence` | `jakarta.…`, desde Jakarta EE 9 |

**Fechas en la frontera.** No hace falta cambiarlo todo de golpe. Convierte donde entra y donde sale, y usa `java.time` en medio:

```java
LocalDate dia = fecha.toInstant().atZone(MADRID).toLocalDate();
Date fecha = Date.from(dia.atStartOfDay(MADRID).toInstant());
```

`Date` es un instante, aunque se llame fecha. Para saber el día **hay que elegir la zona**. `java.sql.Date` es distinta: su `toInstant()` lanza `UnsupportedOperationException` y se usa `toLocalDate()`.

**Subir de versión,** de la menos a la más invasiva:

1. Ten los tests en verde en la versión de hoy. Sin ellos no sabrás qué se ha roto.
2. Actualiza las librerías y los plugins de Maven a versiones que admitan el JDK nuevo.
3. Ejecuta con el JDK nuevo sin recompilar. Después compila con `<maven.compiler.release>`.
4. Busca lo que va a desaparecer: `jdeprscan --release 25 --for-removal app.jar` y los avisos del compilador con `-Xlint:all`.
5. Salta de una versión LTS a otra, no todas juntas, y despliega entre una y otra.
6. **Solo entonces** cambia el estilo del código, cuando ya toques ese fichero por otro motivo.

Dos cambios que dan sorpresas: desde Java 17, las bibliotecas que entran por reflexión en las clases internas del JDK fallan; y desde Java 18, la codificación por defecto es UTF-8 en todos los sistemas.

**Cuándo no modernizar.** Si funciona, no se toca y no tiene tests, cambiar `for` por `stream` solo añade riesgo. Moderniza lo que vas a modificar, lo que da avisos de eliminación y lo que esconde fallos, como los tipos crudos.

## Error típico

Un pull request de 90 ficheros titulado «modernizar a Java 25», con cambio de versión, librerías y estilo a la vez. Nadie lo puede revisar y, si algo falla, no se sabe qué parte fue.

Los agentes convierten código antiguo muy rápido, y ahí está el riesgo. `SimpleDateFormat` convierte «31/02/2026» en 3 de marzo. `DateTimeFormatter.ofPattern("dd/MM/yyyy")` lo deja en 28 de febrero, y solo lo rechaza con `uuuu` y `ResolverStyle.STRICT`. Son **tres comportamientos distintos**, y hay que decidir cuál quieres.

## Fuentes

- [Oracle: migrar a JDK 25](https://docs.oracle.com/en/java/javase/25/migrate/getting-started.html)
- [jdeprscan](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jdeprscan.html)
- [Javadoc de Date](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Date.html)
