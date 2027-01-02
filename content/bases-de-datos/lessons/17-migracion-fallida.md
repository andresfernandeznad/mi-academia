---
id: migracion-fallida
title: "Cuando una migración falla en otro entorno"
minutes: 9
sources:
  - https://github.com/flyway/flyway/blob/main/documentation/Reference/Commands/Repair.md
  - https://www.postgresql.org/docs/18/sql-createindex.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Lee el error de «V5__reglas.sql», mira el historial y decide dónde va el arreglo."
  learn: "A sacar adelante una migración que falla por los datos sin apagar las comprobaciones."
  workshop: true
---
## Por qué importa

En tu ordenador y en los tests, la migración pasa. En producción, a las nueve de la mañana, el despliegue se para: «check constraint is violated by some row». La aplicación no arranca y todo el mundo mira a quien la escribió. La diferencia casi siempre es la misma: allí hay datos.

## Idea central

**Lee el error entero.** Trae el fichero, el código y el mensaje, y a veces un detalle con el valor culpable. El **código SQLSTATE** dice de qué familia es:

| Código | Qué ha pasado |
| --- | --- |
| `23502`, `23503`, `23505`, `23514` | Los datos no cumplen la regla nueva: nulo, clave foránea, repetido o `CHECK` |
| `42P07`, `42701` | Eso ya existe: alguien lo creó a mano |
| `55P03` | No consiguió el bloqueo a tiempo |
| `42501` | El usuario no tiene permiso |

Con una clave foránea o un repetido, PostgreSQL enseña **un** valor que incumple. Con un `CHECK` o un nulo solo dice que hay alguna fila. Nunca dice cuántas: cuéntalas tú.

**Mira en qué estado ha quedado.** En PostgreSQL, Flyway ejecuta cada migración en una transacción. Si falla, se deshace entera y **no queda ni apuntada** en `flyway_schema_history`. Las anteriores de esa misma ejecución sí están aplicadas. Después de corregir, basta con repetir.

La excepción son las que no pueden ir en una transacción, como `CREATE INDEX CONCURRENTLY`. Si se cortan, dejan restos: la fila sale con `success = false` y el índice existe, pero marcado `INVALID` en `\d`. No sirve para consultar y sigue costando al escribir. Se borra, se limpia el historial con `repair` y se repite.

**Decide dónde va el arreglo:**

- **Ya terminó en alguna base que se conserva.** No se edita: su huella (*checksum*) no coincidiría y Flyway se negaría a seguir. Escribes otra con un número **mayor**.
- **No ha terminado en ninguna que se conserve.** Puedes editarla, o poner una antes, como `V7.1`, entre la 7 y la 8. Flyway admite puntos en el número.
- **En unas sí y en otras no,** por ejemplo en la de pruebas. Manda el primer caso para las que la tienen. Una intermedia con número menor tampoco vale allí: Flyway ve que llega tarde, da error y no aplica ni esa ni las siguientes. Se habla con el equipo antes de tocar.

**`flyway repair` no arregla migraciones.** Solo cambia la tabla del historial: quita las filas fallidas y ajusta las huellas a los ficheros de ahora. Sirve después de limpiar un resto a mano, o si alguien cambió un comentario. Si lo usas para callar un error de huella, tu base y las demás ya no son iguales, y nadie lo sabrá.

**Para que no vuelva a pasar,** ensaya con una copia parecida a la de verdad, con sus datos raros y sin datos personales. Y antes de añadir una regla, cuenta las filas que la incumplen.

## Error típico

Hacer que pase. Si la regla falla por 37 filas, lo rápido es borrar esas 37 o quitar la regla. Las dos opciones son decisiones de negocio y no te tocan a ti: lleva el número, un ejemplo y una propuesta.

Las IA proponen `repair`, `baselineOnMigrate` o `outOfOrder=true` en cuanto ven un error de Flyway. Son opciones que apagan la comprobación, no el problema.

## Fuentes

- [Flyway: Repair](https://github.com/flyway/flyway/blob/main/documentation/Reference/Commands/Repair.md)
- [PostgreSQL: CREATE INDEX](https://www.postgresql.org/docs/18/sql-createindex.html)
