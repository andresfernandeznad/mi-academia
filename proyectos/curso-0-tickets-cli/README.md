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
- Escribir tus propios tests y comprobar que detectan fallos.

Algunas partes del módulo solo se comprueban con preguntas, porque este programa no las necesita: JShell, los text blocks, la herencia, la composición, `equals` y `hashCode` escritos a mano, los comodines de los genéricos, `try-with-resources` y las zonas horarias. La composición la practicarás en la guía de Spring Boot.

## Qué necesitas

- Una cuenta de [GitHub](https://github.com/).
- [Git](https://git-scm.com/downloads) y tu editor de siempre.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25).
- [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior.

Comprueba que Maven usa el JDK 25: `mvn -version` debe decir `Java version: 25`. Si dice otra, apunta `JAVA_HOME` al JDK 25 (es el «error típico» de la lección 1).

## Cómo empezar

**1. Crea tu repositorio.** Abre [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base) y pulsa **Use this template** → **Create a new repository**. Llámalo `helpdesk-ia` y déjalo **público**: si no, la app no puede leer el resultado. Lo usarás en todos los módulos. Si ya lo tienes y trae la carpeta `tickets-cli`, no lo crees otra vez ni lo vuelvas a clonar: entra en él y empieza en `git switch -c curso-0`.

**2. Descárgalo y crea la rama del ejercicio.** Cambia `TU-USUARIO` por el tuyo:

```bash
git clone https://github.com/TU-USUARIO/helpdesk-ia.git
cd helpdesk-ia
git switch -c curso-0
cd tickets-cli
```

Si habías empezado este ejercicio en una copia de `mi-academia`, copia tu carpeta `src/main` sobre la de `tickets-cli`.

**3. Ejecuta los tests.** Tienen que fallar: es el punto de partida.

```bash
mvn test
```

**4. Programa objetivo a objetivo.** Empieza por `Priority.parse` y sigue el orden de los objetivos. Para ejecutar solo los tests de una clase:

```bash
mvn test -Dtest=PriorityTest
```

**5. Guarda y sube tu trabajo.** Puedes hacerlo tantas veces como quieras, aunque queden tests en rojo:

```bash
git add .
git commit -m "feat: parse ticket priority"
git push -u origin curso-0
```

Cada push a `curso-0` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples, qué falla y por dónde seguir. Cuando pasan todos, el módulo queda «Superado».

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Si se cita una lección, léela antes, no mientras escribes. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.

En este ejercicio todo va a mano. En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Leer prioridades y estados.** `Priority.parse` y `Status.parse`. Tests: `PriorityTest` y `StatusTest`.
  - **A mano, con la guía de la academia:** la [lección 2](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/tipos-y-texto) para limpiar el texto y la [lección 5](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/enums-sealed-pattern-matching) para los enums.
- [ ] **Tickets siempre válidos.** No se puede crear un `Ticket` incorrecto. Tests: `TicketTest`. Lección 4.
  - **A mano, con la documentación oficial:** los constructores compactos en [JEP 395: Records](https://openjdk.org/jeps/395).
- [ ] **Importar sin detenerse.** `TicketImporter` separa los tickets válidos de los errores, e `ImportResult` no se puede modificar. Tests: `TicketImporterTest`.
  - **A mano, con la guía de la academia:** la sección «Reglas del importador» dice qué hacer en cada caso. Para el cómo, la [lección 2](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/tipos-y-texto) para separar las columnas, la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/records-e-inmutabilidad), la [lección 7](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/colecciones), la [lección 10](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/excepciones) y la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/fechas).
  - **A mano, con la documentación oficial:** la fecha, con [`LocalDate.parse`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/LocalDate.html#parse(java.lang.CharSequence)). Mira qué lanza cuando el texto no es una fecha.
- [ ] **Contar el trabajo.** `TicketStats` cuenta por estado y por prioridad. Tests: `TicketStatsTest`. Lecciones 7 y 9.
  - **A mano, con la documentación oficial:** [`Collectors`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Collectors.html), en especial `groupingBy` y `counting`, y [`EnumMap`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/EnumMap.html).
- [ ] **Informe para la oficina.** `Report` escribe el texto que leerá quien corrija la hoja. Tests: `ReportTest`. Lección 2.
  - **A mano, con la documentación oficial:** [`StringBuilder`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/StringBuilder.html). El texto exacto está en `ReportTest`.

### Los compruebas tú

- [ ] **Prueba con datos tuyos.** Crea un CSV de al menos 10 filas con errores que no estén en `tickets.csv`. El informe tiene que decir qué corregir en cada una.
  - **A mano, con la guía de la academia:** las secciones «El formato» y «Reglas del importador». Inventa tú los errores: pensarlos es el ejercicio. Guarda el fichero como UTF-8 **sin BOM**: con él, la primera línea no coincide con la cabecera.
- [ ] **Escribe dos tests tuyos.** En una clase nueva terminada en `Test`, comprueba dos reglas de esta guía con tus propios datos. Rompe el código a propósito: si tus tests siguen en verde, no comprueban nada.
  - **A mano, con la guía de la academia:** la [lección 12](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/tests).
- [ ] **Modela un estado con datos.** En una clase de prueba aparte, sin tocar la CLI, representa los estados de un ticket: «en curso» lleva el agente y «cerrado», la fecha y el motivo. Un método describe cualquiera y otro busca el agente, que puede no existir. Listo cuando, al añadir un estado nuevo, el compilador te señala qué falta. Después trátalo o quítalo: si subes código que no compila, la corrección no puede comprobar ningún objetivo.
  - **A mano, con la documentación oficial:** [JEP 409: Sealed Classes](https://openjdk.org/jeps/409), [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441) y [`Optional`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Optional.html).
- [ ] **Explícalo sin mirar el código.** En dos minutos y en voz alta: por qué una línea inválida no detiene la importación y dónde se valida cada dato.
  - **A mano, con la guía de la academia:** repasa antes la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/records-e-inmutabilidad) y la [lección 10](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/excepciones). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** La CLI, explicada en un README tuyo.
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

La hoja solo guarda el día, sin hora ni zona: por eso aquí se usa `LocalDate` y no `Instant`.

## Reglas del importador

1. Si la primera línea es la cabecera `id;prioridad;estado;creado`, se salta. Si no, es un dato más.
2. Las líneas en blanco se ignoran, pero **cuentan** para numerar las líneas.
3. Una línea inválida **no detiene** la importación: se convierte en un error con su número, como `Línea 6: prioridad desconocida «URGENTISIMA»`. Motivos de error:
   - no tiene exactamente 4 columnas, y una columna vacía también cuenta;
   - el id está vacío;
   - la prioridad o el estado son desconocidos (el mensaje incluye el valor);
   - la fecha no es ISO (el mensaje incluye el valor);
   - el id ya lo tiene un ticket válido anterior: se conserva el primero.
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

`-Dstdout.encoding=UTF-8`: desde Java 18 los ficheros se leen en UTF-8, pero `System.out` usa la codificación de la consola o, si la salida no es una consola (Git Bash, un fichero), la del sistema, que en Windows suele ser `Cp1252`. Con esta opción siempre escribe UTF-8. Si en `cmd` o PowerShell ves mal las tildes, ejecuta antes `chcp 65001`.

`tickets.csv` tiene a propósito una línea en blanco, un id repetido y tres líneas inválidas. La salida esperada empieza así:

```text
Tickets importados: 4
Errores: 4
  - Línea 6: prioridad desconocida «URGENTISIMA»
```

## Antes de pedir ayuda a una IA

Escribe tú la primera versión. Si después le pides a una IA que la revise, comprueba sus cambios contra los tests y contra las lecciones: `default` en un `switch` sobre un enum, `==` entre `String`, `catch` vacíos y `YYYY` en fechas son sus errores habituales.

## Para tu portfolio

Cuando pasen los tests, escribe un `README.md` en la carpeta `tickets-cli` de tu repositorio con:

1. **El problema** en dos frases: quién lo tiene y qué le cuesta.
2. **Una demo:** un CSV con errores y el informe que produce.
3. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, por qué los errores se acumulan en lugar de lanzar una excepción.
4. **Qué hiciste tú y qué venía dado:** el esqueleto y los tests eran parte del ejercicio, y la empresa es un supuesto.
5. **Qué harías después** si alguien lo fuera a usar cada semana.

Súbelo y une tu rama a `main`, que es lo primero que ve quien entra en tu repositorio:

```bash
git switch main
git merge curso-0
git push
```

Usa solo datos inventados: nunca incidencias reales de clientes.
