# La base de datos de un servicio de avisos

El esquema, las migraciones y las consultas de un operador de internet que no puede perder avisos, repartirlos dos veces ni tardar cuatro segundos en enseñar los pendientes. Es el proyecto del módulo de bases de datos y la segunda pieza de **HelpDesk IA** en el servidor.

**Se hace en el ordenador, no en la app.** Escribes SQL, lo pruebas contra un PostgreSQL de verdad y unos tests te dicen qué falta. La parte 1 la escribes tú. En la parte 2 escribes los tests y un agente, la consulta.

## Para qué sirve

La API del operador ya recibe avisos, pero los guarda en memoria: cada reinicio los borra. Además, en cada cambio de turno se repiten las mismas preguntas y nadie tiene la respuesta: qué pueblo está peor, a quién no ha contestado nadie, quién puede coger otro caso. Y cuando entran veinte avisos a la vez, dos personas llaman al mismo cliente mientras otro espera.

El operador pide que los datos **sobrevivan, sean correctos y respondan deprisa** también dentro de tres años, con 200.000 avisos.

El operador es un supuesto y los datos son inventados, pero el problema es el de cualquier empresa que atiende peticiones.

Todavía no conectas la API: eso es el módulo 1.3. Aquí dejas preparado lo que usará.

## Qué vas a aprender

- Convertir un problema en tablas que rechazan datos imposibles.
- Cambiar el esquema de una base de datos en uso sin perder nada.
- Responder preguntas de negocio con SQL, sin contar de más ni de menos.
- Leer un plan de ejecución y crear el índice que hace falta, no cinco.
- Repartir trabajo entre varias personas a la vez sin duplicarlo.
- Comprobar una consulta escrita por un agente con datos que has calculado a mano.

## Qué necesitas

- Una cuenta de [GitHub](https://github.com/), [Git](https://git-scm.com/downloads) y tu editor de siempre.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `mvn -version` debe decir `Java version: 25`. Solo ejecuta los tests: aquí escribes SQL.
- [Docker](https://docs.docker.com/get-started/get-docker/), para arrancar PostgreSQL sin instalarlo. `docker compose version` debe responder. Docker Desktop es gratis para uso personal y para aprender.
- Para la parte 2, un agente de código, el que prefieras. Mi Academia no usa ni paga ninguno.

No hace falta haber terminado el módulo 1.1: los tests de este módulo no usan tu API.

## Cómo empezar

**1. Prepara tu repositorio.** Elige tu caso:

- **Aún no tienes `helpdesk-ia`.** Abre [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base), pulsa **Use this template** → **Create a new repository**, llámalo `helpdesk-ia`, déjalo **público** y clónalo. Entra en su carpeta y ejecuta `git switch -c modulo-1-2`.
- **Ya lo tienes, de un módulo anterior.** Trae los ficheros nuevos. Solo añade los de este módulo; no toca tu código:

```bash
git switch main
git pull
git switch -c modulo-1-2
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- compose.yaml database .github/workflows/modulo-1-2.yml
git commit -m "chore: add module 1.2 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente.

**2. Arranca PostgreSQL,** desde la raíz del repositorio y con Docker en marcha:

```bash
docker compose up -d --wait
```

Los datos se conservan al apagar el ordenador. `docker compose down -v` los borra y empieza de cero. Si el puerto 5432 está ocupado, es que ya tienes otro PostgreSQL: páralo antes.

**3. Entra con `psql`:**

```bash
docker compose exec postgres psql -U helpdesk
```

Ves `helpdesk=#`. Prueba `SELECT version();` y sal con `\q`.

**4. Ejecuta los tests.** Tienen que fallar: es el punto de partida. Usan otra base de datos, `helpdesk_test`, que crean y borran ellos.

```bash
cd database
mvn test
```

**5. Trabaja objetivo a objetivo.** Las migraciones van en `backend/src/main/resources/db/migration/` (crea la carpeta si no existe) y las consultas, en `database/queries/`. Para probar solo el primero:

```bash
mvn test -Dtest=SchemaTest
```

**6. Prueba en `psql` lo que escribes.** Aplica tus migraciones a tu base de datos y llénala:

```bash
mvn flyway:migrate
docker compose exec postgres psql -U helpdesk -f sample-data.sql
```

Mientras no hayas subido una migración, puedes corregirla: `mvn flyway:clean flyway:migrate` borra tu base de datos local y la rehace. Con datos reales, nunca.

**7. Sube tu trabajo** cuando quieras, aunque queden tests en rojo:

```bash
git add -A
git commit -m "feat: create ticket schema"
git push -u origin modulo-1-2
```

Cada push a `modulo-1-2` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples y qué falla.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Esquema que rechaza datos imposibles.** `V1` crea las tres tablas y PostgreSQL impide lo que no puede pasar. Tests: `SchemaTest`. Lecciones 2, 3 y 4.
  - **A mano, con la guía de la academia:** la sección «Las tablas» de esta página y la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/restricciones).
- [ ] **Cambiar el esquema sin perder datos.** `V2` añade la prioridad a una tabla que ya tiene avisos. Tests: `MigrationTest`. Lección 5.
  - **A mano, con la documentación oficial:** [modificar tablas](https://www.postgresql.org/docs/18/ddl-alter.html) en PostgreSQL. Lee antes la sección «La prioridad».
- [ ] **Consultas del cambio de turno.** Cuatro preguntas, cuatro ficheros. Tests: `ShiftQueriesTest`. Lecciones 6, 7 y 8.
  - **A mano, con la guía de la academia:** la sección «Las consultas» y las lecciones [6](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/joins), [7](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/agregar) y [8](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/ultimo-de-cada-grupo).
- [ ] **Listado rápido con 200.000 avisos.** Los 20 pendientes más recientes de un municipio se leen en unos pocos bloques, no en miles. Tests: `FastListTest`. Lecciones 9, 10 y 11.
  - **A mano, con la documentación oficial:** [índices parciales](https://www.postgresql.org/docs/18/indexes-partial.html) e [índices y orden](https://www.postgresql.org/docs/18/indexes-ordering.html). Decide el índice mirando el plan, no probando al azar.
- [ ] **Repartir sin pisarse.** Veinte personas piden caso a la vez y cada una recibe uno distinto, sin esperar. Tests: `TakeNextTicketTest`. Lecciones 12 y 15.
  - **A mano, con la guía de la academia:** la [lección 15](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/repartir-trabajo) para elegir la fila y la [lección 12](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/transacciones) para hacerlo todo en una orden.
- [ ] **Tests propios del informe.** Parte 2. Están escritos antes de delegar, en el paquete `own`.
  - **A mano, con la guía de la academia:** la sección «Parte 2» y la [lección 7](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/agregar). Calcula tú cada resultado antes de ejecutar nada.
- [ ] **Informe de tiempos de respuesta.** Parte 2. Dice cuánto se tarda en contestar en cada municipio, sin esconder a quien nadie contestó. Lecciones 7 y 8.
  - **Con un agente:** escribe él la consulta, sin permiso para tocar tus tests ni las migraciones ya subidas.

### Los compruebas tú

- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el SQL.
  - **A mano, con la guía de la academia:** las lecciones del módulo. Preguntar un concepto sí vale.
- [ ] **Mide antes y después.** En `database/NOTAS.md` están los dos planes del listado, sin tu índice y con él, y una frase tuya que explica la diferencia de bloques.
  - **A mano, con la documentación oficial:** [cómo usar EXPLAIN](https://www.postgresql.org/docs/18/using-explain.html). La sección «Medir» dice cómo obtenerlos.
- [ ] **Rompe una regla entre dos terminales.** Has visto fallar la norma de los cinco casos con dos niveles de aislamiento y cumplirse con el tercero, y lo cuentas en `NOTAS.md`.
  - **A mano, con la guía de la academia:** la sección «Dos terminales» y la [lección 14](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/reglas-entre-filas).
- [ ] **Revisa al agente.** Has leído la consulta entera, sabes explicar cada línea y has apuntado qué corregiste.
  - **A mano, con la guía de la academia:** la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios), del módulo «Desarrollar con agentes».
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: qué pasa si dos personas piden caso en el mismo instante, y qué pasa si una se arrepiente.
  - **A mano, con la guía de la academia:** repasa antes la [lección 15](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/repartir-trabajo). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

### Las tablas

Van en `V1__create_tickets.sql`, con estos nombres, porque los tests y el módulo siguiente los usan. Tú eliges los tipos y las restricciones. Para las listas cerradas, usa `text` con una regla, no un tipo `ENUM`.

| Tabla | Columnas |
| --- | --- |
| `agents` | `id`, `name`, `email` |
| `tickets` | `id`, `category`, `town`, `description`, `contact_phone`, `status`, `assignee_id`, `created_at`, `closed_at` |
| `ticket_events` | `id`, `ticket_id`, `type`, `agent_id`, `created_at` |

Lo que cuenta el operador:

- Cada aviso tiene una clave que se da al cliente. Nadie debe poder adivinar la de otro. La de una persona del equipo y la de un evento son números. Las tres las genera la base de datos.
- Un aviso es una avería (`OUTAGE`), una factura (`BILLING`) o una consulta (`QUESTION`). Está abierto (`OPEN`), en curso (`IN_PROGRESS`) o cerrado (`CLOSED`). Si nadie dice otra cosa, está abierto y es de ahora mismo.
- Sin municipio o sin descripción no se puede atender, y unos espacios en blanco no son un municipio. Como mucho, 100 y 2.000 caracteres.
- El teléfono es opcional. También quien lo atiende, pero si hay alguien, esa persona existe.
- Todo aviso cerrado tiene fecha de cierre, y solo los cerrados. Nadie cierra un aviso antes de que entre.
- A lo largo del caso pasan cosas: se asigna (`ASSIGNED`), se contesta al cliente (`REPLY`) o se deja una nota (`NOTE`). Cada una tiene su fecha, que es ahora si nadie dice otra. A veces se sabe quién lo hizo, y entonces esa persona existe.
- Lo que ha pasado no se borra: ni un aviso con historia, ni alguien que tenga avisos o aparezca en esa historia.
- De cada persona del equipo se saben el nombre y el correo. Dos personas no comparten correo, y `Ana@…` y `ana@…` son el mismo.

### La prioridad

El operador ya usa tu esquema y pide una novedad: cada aviso tiene prioridad, `LOW`, `NORMAL` o `HIGH`, en una columna `priority`. Va en `V2__add_priority.sql`, porque `V1` ya está aplicada.

- Las averías que **ya** están guardadas pasan a `HIGH`. El resto, a `NORMAL`.
- Durante el despliegue, la aplicación vieja sigue registrando avisos sin saber que la prioridad existe. No puede fallar: esos avisos quedan en `NORMAL`.

### Las consultas

Cada una va en su fichero de `database/queries/`, con una sola orden. Los parámetros se escriben `$1`, `$2`… Un aviso está **pendiente** si no está cerrado.

| Fichero | Pregunta | Columnas | Orden |
| --- | --- | --- | --- |
| `pending-by-town.sql` | ¿Cuántos pendientes hay en cada municipio y desde cuándo espera el más antiguo? | `town`, `pending`, `oldest` | Más pendientes primero; si empatan, por municipio |
| `agent-load.sql` | ¿Cuántos pendientes lleva cada persona? También quien no lleva ninguno | `name`, `pending` | Menos carga primero; si empatan, por nombre |
| `unanswered.sql` | ¿Qué pendientes entraron antes de `$1` y no tienen ninguna respuesta al cliente? | `id`, `town`, `created_at` | El más antiguo primero |
| `latest-event.sql` | ¿Qué es lo último que pasó en cada pendiente? Si no ha pasado nada, sale vacío | `id`, `town`, `last_type`, `last_at` | El aviso más antiguo primero |
| `pending-page.sql` | ¿Cuáles son los `$2` pendientes más recientes del municipio `$1`? | `id`, `created_at` y las que quieras | El más reciente primero; si empatan, por `id` descendente |
| `take-next-ticket.sql` | La persona `$1` pide caso: ¿cuál le toca? | `id` | Una fila, o ninguna si no hay abiertos |

Las cuatro primeras son las del cambio de turno. `pending-page.sql` es la del listado rápido y necesita un índice, en `V3`. Créalo con un `CREATE INDEX` normal: aquí nadie está escribiendo. La tabla `tickets` puede tener como mucho tres, contando la clave primaria.

**`take-next-ticket.sql` no solo lee.** Elige el aviso abierto de mayor prioridad y, entre iguales, el más antiguo. Lo pone en curso a nombre de esa persona y añade un evento `ASSIGNED` con ella. Si no hay ninguno, no apunta nada.

**Para probar una consulta con parámetros en `psql`,** dale un nombre y ejecútala:

```sql
PREPARE q AS SELECT id FROM tickets WHERE town = $1 LIMIT $2;
EXECUTE q('Villanueva', 5);
DEALLOCATE q;
```

### Medir

Con tu base de datos llena (paso 6), ejecuta la consulta del listado para `Villanueva` y 20 avisos con `EXPLAIN (ANALYZE, BUFFERS)` delante, escribiendo los valores en lugar de `$1` y `$2`. Guarda el plan. Para verlo sin tu índice, no hace falta borrarlo:

```sql
BEGIN;
DROP INDEX el_nombre_de_tu_indice;
-- aquí, tu EXPLAIN
ROLLBACK;
```

Antes de mirar cada plan, escribe qué esperas ver. Si aciertas, lo has entendido.

### Dos terminales

Norma del operador: **nadie lleva más de cinco casos en curso**. Abre `psql` en dos terminales. En una, prepara una tabla pequeña, aparte de las tuyas:

```sql
CREATE TABLE lab (id int PRIMARY KEY, agent text);
INSERT INTO lab VALUES (1,'Ana'), (2,'Ana'), (3,'Ana'), (4,'Ana'), (5,NULL), (6,NULL);
```

Ana tiene cuatro. Haz esto, alternando entre las terminales A y B:

| Paso | Terminal A | Terminal B |
| --- | --- | --- |
| 1 | `BEGIN ISOLATION LEVEL READ COMMITTED;` | `BEGIN ISOLATION LEVEL READ COMMITTED;` |
| 2 | `SELECT count(*) FROM lab WHERE agent = 'Ana';` | La misma |
| 3 | `UPDATE lab SET agent = 'Ana' WHERE id = 5;` | `UPDATE lab SET agent = 'Ana' WHERE id = 6;` |
| 4 | `COMMIT;` | `COMMIT;` |

Las dos han contado cuatro, así que las dos podían añadir uno. ¿Cuántos tiene Ana ahora?

Deshazlo con `UPDATE lab SET agent = NULL WHERE id IN (5, 6);` y repite con `REPEATABLE READ` y con `SERIALIZABLE`. **Antes de cada vuelta, apunta qué crees que pasará.** Al terminar, `DROP TABLE lab;`.

En `NOTAS.md`: qué ha pasado en cada nivel, qué tendría que hacer tu aplicación con el error, y cómo lo resolverías bloqueando una fila en lugar de usar `SERIALIZABLE`.

## Parte 2: con un agente

**El encargo:** «Quiero saber cuánto tardamos en dar la primera respuesta en cada municipio, mes a mes, para decidir dónde reforzar». La consulta resume un solo periodo: se ejecuta una vez por mes.

1. **Instrucciones.** Añade a tu `AGENTS.md`, en «Mi proyecto», cómo se arranca la base de datos, cómo se lanzan los tests y que no se edita una migración ya subida.
2. **Tests.** Escribe los tuyos en `database/src/test/java/dev/miacademia/helpdesk/database/own/` y míralos fallar. `TestDatabase` explica al principio cómo usarla. Piensa qué datos harían mentir a una consulta que parece correcta.
3. **Construcción.** Encárgaselo al agente en una sesión limpia, sin permiso para tocar los tests ni las migraciones ya subidas.
4. **Revisión.** Lee la consulta completa antes de subirla.

| Parte | Lo mínimo |
| --- | --- |
| Fichero | `database/queries/response-times.sql` |
| `$1` y `$2` | Principio y final del periodo. Cuentan los avisos que **entraron** desde `$1`, incluido, hasta `$2`, sin incluir |
| `town` | Una fila por municipio con avisos en el periodo, por orden alfabético |
| `tickets` | Cuántos entraron, cerrados o no |
| `answered` | A cuántos se ha contestado alguna vez, aunque fuera después del periodo |
| `median_minutes` | Mediana de los minutos entre la entrada y la **primera** respuesta (`REPLY`). Sin respuestas, `NULL` |

Los tests oficiales de esta parte no vienen en tu copia, para que pienses primero los tuyos. Están en la [rama del corrector](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader): míralos solo después.

## Qué no practica

Aquí todo lo has escrito tú y nadie más lo usa. Entender una base ajena, encontrar la consulta lenta entre muchas, resolver un atasco, cambiar una tabla mientras otros escriben, importar ficheros y dar permisos se practican después, en el taller [La base de datos que dejó otro equipo](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/taller).

## Para tu portfolio

Añade al README de tu repositorio un apartado propio con:

1. **El problema** en dos frases: qué pasa cuando los avisos se pierden, se reparten dos veces o tardan en salir.
2. **Un diagrama** de las tres tablas y sus relaciones. GitHub dibuja los de [Mermaid](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams).
3. **Un antes y un después medido:** los bloques leídos sin tu índice y con él.
4. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, por qué una regla está en la base de datos y no solo en Java.
5. **Cómo trabajaste con el agente:** qué caso de tus tests habría colado un informe falso.
6. **Qué venía dado:** los nombres de las tablas, los datos de ejemplo y los tests de corrección. El operador es un supuesto.

Usa solo datos inventados: nunca nombres, teléfonos ni averías reales.
