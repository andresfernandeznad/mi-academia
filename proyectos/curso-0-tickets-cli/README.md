# Importador de tickets por línea de comandos

Una CLI que lee un CSV de tickets, los valida y saca estadísticas por estado y prioridad. Es el proyecto del Curso 0 y la primera pieza de **HelpDesk IA**.

**Se hace en el ordenador, no en la app.** El código ya está empezado y los tests de `src/test/java` ya están escritos, pero ahora fallan. Tu trabajo es completar las clases de `src/main/java` hasta que pasen, sin tocar los tests.

## Para qué sirve

Una empresa que atiende incidencias las apunta en una hoja de cálculo y quiere pasarlas a una herramienta de soporte. Antes de hacerlo necesita dos respuestas: **qué filas están mal** y **cuánto trabajo sigue abierto**.

Si la importación se detiene en el primer error, alguien corrige la hoja a ciegas, fila a fila. Si descarta filas en silencio, se pierden incidencias de clientes. Tu CLI importa lo que está bien y dice qué línea corregir y por qué.

La empresa es un supuesto, pero el problema es real: casi todo cambio de sistema empieza importando datos sucios.

## Qué vas a aprender

- Convertir texto que no controlas en objetos que siempre son válidos.
- Informar de los errores sin detener el proceso.
- Usar juntos records, enums, colecciones, streams, excepciones y fechas.
- Trabajar guiándote por tests, con una rama y commits pequeños.

## Qué necesitas

- [Git](https://git-scm.com/downloads) y tu editor de siempre.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25).
- [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior.

Comprueba que Maven usa el JDK 25: `mvn -version` debe decir `Java version: 25`. Si dice otra, apunta `JAVA_HOME` al JDK 25 (es el «error típico» de la lección 1).

## Cómo empezar

**1. Descarga el código y crea una rama.** En una terminal:

```bash
git clone https://github.com/andresfernandeznad/mi-academia.git
cd mi-academia/proyectos/curso-0-tickets-cli
git switch -c curso-0
```

Si ya tenías el repositorio, entra en él, ejecuta `git switch main` y `git pull`, y crea la rama desde ahí.

**2. Ejecuta los tests.** Tienen que fallar: es el punto de partida.

```bash
mvn test
```

**3. Programa objetivo a objetivo.** Empieza por `Priority.parse` y sigue el orden de los objetivos. Para ejecutar solo los tests de una clase:

```bash
mvn test -Dtest=PriorityTest
```

**4. Guarda y sube tu trabajo.** Puedes hacerlo tantas veces como quieras, aunque queden tests en rojo:

```bash
git add .
git commit -m "feat: parse ticket priority"
git push -u origin curso-0
```

Cada push ejecuta los tests en GitHub. La app lee el resultado de la rama `curso-0` y te dice qué objetivos cumples, qué falla y por dónde seguir. Cuando pasan todos, marca el módulo como «Superado».

Si el repositorio no es tuyo, haz antes un fork y clona el tuyo. La app todavía solo comprueba los tests del repositorio original.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.

En este ejercicio todo va a mano. En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Leer prioridades y estados.** `Priority.parse` y `Status.parse`. Tests: `PriorityTest` y `StatusTest`.
  - **A mano, con la guía de la academia:** la [lección 2](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/tipos-y-texto) para limpiar el texto y la [lección 5](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/enums-sealed-pattern-matching) para los enums.
- [ ] **Tickets siempre válidos.** No se puede crear un `Ticket` incorrecto. Tests: `TicketTest`. Lección 4.
  - **A mano, con la documentación oficial:** los constructores compactos en [JEP 395: Records](https://openjdk.org/jeps/395).
- [ ] **Importar sin detenerse.** `TicketImporter` separa los tickets válidos de los errores, e `ImportResult` no se puede modificar. Tests: `TicketImporterTest`.
  - **A mano, con la guía de la academia:** la sección «Reglas del importador» dice qué hacer en cada caso. Para el cómo, la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/records-e-inmutabilidad), la [lección 7](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/colecciones), la [lección 10](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/excepciones) y la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/fechas).
- [ ] **Contar el trabajo.** `TicketStats` cuenta por estado y por prioridad. Tests: `TicketStatsTest`. Lecciones 7 y 9.
  - **A mano, con la documentación oficial:** [`Collectors`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Collectors.html), en especial `groupingBy` y `counting`, y [`EnumMap`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/EnumMap.html).
- [ ] **Informe para la oficina.** `Report` escribe el texto que leerá quien corrija la hoja. Tests: `ReportTest`. Lección 2.
  - **A mano, con la documentación oficial:** [`StringBuilder`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/StringBuilder.html). El texto exacto está en `ReportTest`.

### Los compruebas tú

- [ ] **Prueba con datos tuyos.** Crea un CSV de al menos 10 filas con errores que no estén en `tickets.csv`. El informe tiene que decir qué corregir en cada una.
  - **A mano, con la guía de la academia:** las secciones «El formato» y «Reglas del importador». Inventa tú los errores: pensarlos es el ejercicio.
- [ ] **Explícalo sin mirar el código.** En dos minutos y en voz alta: por qué una línea inválida no detiene la importación y dónde se valida cada dato.
  - **A mano, con la guía de la academia:** repasa antes la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/records-e-inmutabilidad) y la [lección 10](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/excepciones). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Un repositorio público con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## El formato

```text
id;prioridad;estado;creado
T-101;ALTA;ABIERTO;2026-10-26
T-102;media;en_curso;2026-10-27
```

| Columna | Valores |
| --- | --- |
| `id` | Texto no vacío; se ignoran los espacios alrededor |
| `prioridad` | `ALTA`, `MEDIA` o `BAJA`, sin distinguir mayúsculas ni espacios |
| `estado` | `ABIERTO`, `EN_CURSO` o `CERRADO`, igual que la prioridad |
| `creado` | Fecha ISO `AAAA-MM-DD` |

## Reglas del importador

1. Si la primera línea es la cabecera `id;prioridad;estado;creado`, se salta. Si no, es un dato más.
2. Las líneas en blanco se ignoran, pero **cuentan** para numerar las líneas.
3. Una línea inválida **no detiene** la importación: se convierte en un error con su número, como `Línea 6: prioridad desconocida «URGENTISIMA»`. Motivos de error:
   - no tiene exactamente 4 columnas;
   - el id está vacío;
   - la prioridad o el estado son desconocidos (el mensaje incluye el valor);
   - la fecha no es ISO (el mensaje incluye el valor);
   - el id ya apareció antes: se conserva el primero.
4. `ImportResult` devuelve listas que nadie puede modificar después.

## Estadísticas e informe

- `TicketStats.countByStatus`: tickets por estado, con **todos** los estados en el orden del enum (incluidos los que tienen 0).
- `TicketStats.countOpenByPriority`: tickets **no cerrados** por prioridad, con el mismo criterio.
- `Report.render`: el texto exacto está en `ReportTest`.

## Probarlo con el CSV de ejemplo

```bash
mvn -q compile
java -Dstdout.encoding=UTF-8 -cp target/classes dev.miacademia.tickets.Main tickets.csv
```

`-Dstdout.encoding=UTF-8`: desde Java 18 los ficheros se leen en UTF-8, pero `System.out` usa la codificación de la consola, que en Windows suele ser `Cp1252` y estropea las tildes y las comillas «».

`tickets.csv` tiene a propósito una línea en blanco, un id repetido y tres líneas inválidas. La salida esperada empieza así:

```text
Tickets importados: 4
Errores: 4
  - Línea 6: prioridad desconocida «URGENTISIMA»
```

## Antes de pedir ayuda a una IA

Escribe tú la primera versión. Si después le pides a una IA que la revise, comprueba sus cambios contra los tests y contra las lecciones: `default` en un `switch` sobre un enum, `==` entre `String`, `catch` vacíos y `YYYY` en fechas son sus errores habituales.

## Para tu portfolio

Cuando pasen los tests, copia esta carpeta a un repositorio público tuyo y sustituye este README por uno propio con:

1. **El problema** en dos frases: quién lo tiene y qué le cuesta.
2. **Una demo:** un CSV con errores y el informe que produce.
3. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, por qué los errores se acumulan en lugar de lanzar una excepción.
4. **Qué hiciste tú y qué venía dado:** el esqueleto y los tests eran parte del ejercicio, y la empresa es un supuesto.
5. **Qué harías después** si alguien lo fuera a usar cada semana.

Usa solo datos inventados: nunca incidencias reales de clientes.
