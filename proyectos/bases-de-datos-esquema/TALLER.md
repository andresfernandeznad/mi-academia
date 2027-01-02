# La base de datos que dejó otro equipo

Seis años de alquileres, seis tablas con nombres ajenos, una migración que falla y un mostrador que no puede parar. Es el taller de «Bases de datos»: en el proyecto diseñas una base desde cero; aquí mantienes una que ya se usa.

**Se hace en el ordenador, no en la app.** Es independiente del proyecto de avisos: otra carpeta, `taller-datos/`, otra rama y otro PostgreSQL, en otro puerto.

## Para qué sirve

Una cadena de alquiler de maquinaria ha comprado a otra más pequeña. Quien mantenía su base de datos ya no está y no dejó documentación. Hay 300.000 alquileres, clientes apuntados dos veces, una ficha que tarda en abrirse y una última migración que nadie consiguió aplicar.

Quieren datos de los que fiarse, una aplicación que no se quede colgada y poder cambiar las tablas sin cerrar el mostrador.

La empresa es un supuesto y los datos son inventados. Los problemas son los que se encuentran en los primeros meses de casi cualquier trabajo con bases de datos.

## Qué vas a aprender

- Entender un esquema ajeno y comprobar qué reglas no protege.
- Encontrar la consulta culpable cuando solo sabes que «va lento».
- Averiguar qué sesión bloquea a las demás y corregir un interbloqueo.
- Sacar adelante una migración que falla por los datos, sin perder ninguno.
- Cambiar una tabla grande mientras otros escriben en ella.
- Importar un fichero con errores, dar los permisos justos y restaurar una copia.

## Qué necesitas

- Haber leído las lecciones 1 a 15 del módulo o tener soltura con consultas, índices y transacciones.
- Tu repositorio `helpdesk-ia`, [JDK 25](https://adoptium.net/temurin/releases/?version=25), [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior y [Docker](https://docs.docker.com/get-started/get-docker/).
- Entre 12 y 15 horas, en varios días. Todo el taller es SQL: Maven solo aplica las migraciones y ejecuta tus tests.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Trae el punto de partida a `main` y crea tu rama,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- taller-datos .github/workflows/taller-datos.yml
git add -A
git commit -m "chore: add database workshop starting point"
git push
git switch -c taller-datos
```

Si Git dice que `base` ya existe, sigue con la línea siguiente. Si dice que no hay nada que guardar, tu repositorio ya traía el taller: sigue.

**2. Arranca la base y rellénala.** Son las cuatro migraciones que ya estaban aplicadas y los datos:

```bash
cd taller-datos
docker compose up -d --wait
mvn flyway:migrate -Dflyway.target=4
docker compose exec postgres psql -1 -f datos/semilla.sql
```

**3. Entra a mirar.** Dentro, `\dt` enseña las tablas, `\x auto` ordena las filas anchas y `\q` sale:

```bash
docker compose exec postgres psql
```

**4. Para empezar de cero** cuando algo se tuerza, `docker compose down -v` borra esta base y repites el paso 2. Cuesta un minuto: no te dé miedo romperla.

**5. Sube tu trabajo** con `git push -u origin taller-datos`. GitHub ejecuta tests que no están en tu copia, contra otra base con datos que no has visto, y la app te enseña qué objetivos pasan.

**Dónde va cada cosa,** siempre dentro de `taller-datos/`:

| Qué | Dónde |
| --- | --- |
| Cambios de tablas y de datos | `migraciones/`, con el número que dice cada objetivo |
| Consultas | `consultas/`, un fichero cada una |
| Permisos | `permisos.sql` |
| Lo que averiguas y cómo lo has sabido | `NOTAS.md` |

Las migraciones V1 a V4 ya están aplicadas en producción: no se tocan.

**Qué haces a mano.** Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces.
- **A mano, con la guía de la academia:** escribes tú, con la lección o la sección indicada.
- **Con un agente:** lo encargas y después lo compruebas.

## Objetivos

### Los comprueban los tests

- [ ] **Lo que el esquema no dice.** Tres consultas que enseñan datos que no deberían existir, como pide «Las tres consultas». Lo comprueba `FindingsTest`.
  - **A mano, con la guía de la academia:** la lección [Entender una base de datos que no has hecho tú](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/esquema-ajeno).
- [ ] **La migración que falla.** `V5__reglas.sql` se aplica en la base de verdad, con los datos arreglados según «La limpieza» y sin perder ni un alquiler. Lo comprueba `CleanupTest`.
  - **A mano, con la guía de la academia:** las lecciones [Cuando una migración falla](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/migracion-fallida) y [Corregir datos reales](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/corregir-datos).
- [ ] **Encuentra la consulta culpable.** La que más tiempo total consume lee 25 bloques o menos, y no queda ningún índice que repita el trabajo de otro. En una migración entre la V6 y la V9. Lo comprueba `SlowQueryTest`.
  - **A mano, con la guía de la academia:** la lección [De «va lento» a la consulta culpable](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/encontrar-lo-lento).
  - **A mano, con la documentación oficial:** [`pg_stat_statements`](https://www.postgresql.org/docs/18/pgstatstatements.html).
- [ ] **Traspasos sin interbloqueos.** `traspasar` hace lo mismo que antes, pero dos traspasos en sentidos contrarios ya no se matan. También entre la V6 y la V9. Lo comprueba `TransferTest`.
  - **A mano, con la guía de la academia:** la lección [Quién bloquea a quién](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/bloqueos-en-vivo).
  - **A mano, con la documentación oficial:** [interbloqueos](https://www.postgresql.org/docs/18/explicit-locking.html#LOCKING-DEADLOCKS).
- [ ] **Cambia la tabla sin parar el mostrador.** Una regla y una columna obligatoria en `alq`, en migraciones entre la V10 y la V19, mientras otros escriben. Reglas en «El cambio en marcha». Lo comprueba `OnlineMigrationTest`.
  - **A mano, con la guía de la academia:** la lección [Migrar una tabla grande sin parar](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/migrar-en-uso).
  - **A mano, con la documentación oficial:** [`ALTER TABLE`](https://www.postgresql.org/docs/18/sql-altertable.html).
- [ ] **Importa el catálogo dos veces.** Las filas buenas entran, las malas quedan apartadas con su motivo y repetirlo no cambia nada. Reglas en «El catálogo». Lo comprueba `ImportTest`.
  - **A mano, con la guía de la academia:** la lección [Importar ficheros y poder repetirlo](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/importar-datos).
  - **A mano, con la documentación oficial:** [`INSERT … ON CONFLICT`](https://www.postgresql.org/docs/18/sql-insert.html#SQL-ON-CONFLICT).
- [ ] **El informe del año.** `consultas/informe-anual.sql`, con tests tuyos escritos antes que la consulta. Reglas en «El informe». Lo comprueba `YearReportTest`, después de ejecutar los tuyos.
  - **A mano, con la guía de la academia:** los tests, con las lecciones [Informes por día y por mes](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/informes-por-fecha) y [`jsonb`](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/jsonb).
  - **Con un agente:** la consulta, si quieres, cuando tus tests ya puedan decirle si se equivoca.
- [ ] **Permisos justos.** La aplicación y los informes dejan de entrar como dueños de todo. Reglas en «Los permisos». Lo comprueba `PermissionsTest`.
  - **A mano, con la guía de la academia:** la lección [El usuario justo y una copia que se restaura](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/permisos-y-copias).
  - **A mano, con la documentación oficial:** [privilegios](https://www.postgresql.org/docs/18/ddl-priv.html) y [privilegios por defecto](https://www.postgresql.org/docs/18/sql-alterdefaultprivileges.html).

### Los compruebas tú

- [ ] **Haz el mapa.** Un diagrama de las tablas en `NOTAS.md`, hecho con lo que dice la base, y las cinco preguntas de «El mapa» contestadas antes de abrir las respuestas.
  - **A mano, con la guía de la academia:** la lección [Entender una base de datos que no has hecho tú](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/esquema-ajeno).
- [ ] **El antes y el después.** En `NOTAS.md`, la tabla de consultas por tiempo total antes y después de tu índice, y el plan de la culpable en los dos momentos.
  - **A mano, con la guía de la academia:** la sección «La carga» de esta guía.
- [ ] **«La aplicación no responde».** Has encontrado la sesión que bloquea a las demás y la has liberado sin tocar las otras. En `NOTAS.md`, quién esperaba a quién y a quién habrías avisado antes.
  - **A mano, con la guía de la academia:** la lección [Quién bloquea a quién](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/bloqueos-en-vivo) y la sección «El atasco» de esta guía.
- [ ] **Una copia que se restaura.** Has copiado la base, la has restaurado en otra con otro nombre y los recuentos de las seis tablas coinciden. Los comandos y el tiempo que tarda cada uno, en `NOTAS.md`. Dónde se escribe el fichero, en «La copia».
  - **A mano, con la documentación oficial:** [`pg_dump`](https://www.postgresql.org/docs/18/app-pgdump.html) y [`pg_restore`](https://www.postgresql.org/docs/18/app-pgrestore.html).
- [ ] **Explica el cambio.** Un pull request de `taller-datos` a `main` con lo que pide «Para tu portfolio».
  - **A mano, con la guía de la academia:** la lección [Entregar un pull request](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/entregar-pull-request).

## El orden

El de esta lista: el mapa, las tres consultas, la migración que falla, la consulta lenta, el atasco, los traspasos, el cambio en marcha y, al final, el catálogo, el informe, los permisos y la copia. Mientras la V5 no se pueda aplicar, los demás objetivos no pueden pasar: Flyway no salta una migración que falla.

## El mapa

Contesta con `psql`, no con suposiciones:

1. ¿Qué significan las tres letras de `alq.est`, y cómo lo has deducido?
2. Insertas un pago. ¿Qué otra tabla puede cambiar, y por qué?
3. ¿Qué columna apunta a otra tabla sin que la base lo sepa?
4. ¿Dónde está guardado que una máquina es de una marca?
5. ¿Qué migraciones se han aplicado aquí, y cuándo?

<details>
<summary>Ábrelo solo cuando hayas contestado las cinco</summary>

1. `A` es abierto, `C` es cerrado y `X`, anulado. `A` y `C` se deducen de la función que cierra los alquileres pagados y de la vista de abiertos. Con `X` solo hay indicios: no tiene ningún pago. Lo correcto es apuntarlo como suposición y preguntarlo. Aquí te lo confirman: es anulado.
2. `alq`: un disparador de `pag` cierra el alquiler si con ese pago está pagado entero. Nadie que lea la aplicación lo vería.
3. `alq.id_cli`. Se llama igual que la clave de `cli`, pero no hay clave foránea.
4. En `maq.extra`, una columna `jsonb`, con la clave `marca`.
5. De la 1 a la 4, según `flyway_schema_history`. La 5 no aparece ni como fallida.

</details>

## Las tres consultas

Solo leen. Cada una en su fichero de `consultas/`, con estas columnas y en orden ascendente por la primera:

| Fichero | Columnas | Qué enseña |
| --- | --- | --- |
| `huerfanos.sql` | `id_cli`, `alquileres` | Números de cliente que salen en `alq` y no tienen ficha, y cuántos alquileres tiene cada uno |
| `repetidos.sql` | `correo`, `fichas` | Correos que comparten varias fichas, sin distinguir mayúsculas ni espacios alrededor. El correo sale en minúsculas y sin espacios |
| `fechas-al-reves.sql` | `id` | Alquileres que terminan antes de empezar. Terminar en el mismo instante es válido |

Quien no tiene correo no está repetido.

<details>
<summary>Cuánto tiene que salir en tu base recién rellenada</summary>

9 números de cliente sin ficha, que suman 37 alquileres; 12 correos repetidos, que suman 25 fichas; y 5 alquileres con las fechas al revés.

</details>

## La limpieza

Ejecuta `mvn flyway:migrate` y lee el error entero. Después mira qué dice `flyway_schema_history`.

V5 se probó en una base vacía de pruebas que ya no existe. Nunca ha terminado en ninguna que se conserve. Decide si arreglas los datos en la propia V5 o en otra migración que vaya antes, como `V4.1__….sql`, y escribe en `NOTAS.md` por qué se puede y cuándo no se podría.

Lo que ha decidido la empresa:

- **Alquileres sin cliente.** Los pagos tienen que seguir cuadrando: no se borra ninguno. Se crea una ficha para cada número que falta, **con ese mismo número**, el nombre `Ficha borrada` y sin correo ni teléfono.
- **Fichas repetidas.** Se queda la más antigua, que es la de número más bajo, tal como está. Los alquileres de las otras pasan a esa, y las otras se borran.
- **Las altas de después siguen funcionando,** también dentro de unos años. Piensa de dónde sale el número de un cliente nuevo.
- Las dos reglas de V5 quedan puestas y comprobadas.

Ensaya los cambios dentro de una transacción que acabe en `ROLLBACK` antes de escribirlos en la migración.

## La carga

La queja es: «Desde el mostrador va lento a ratos, sobre todo cuando entra mucha gente». Prepara la medición y lanza medio minuto de trabajo de la aplicación:

```bash
docker compose exec postgres psql -c "create extension if not exists pg_stat_statements"
docker compose exec postgres psql -c "select pg_stat_statements_reset()"
docker compose exec postgres sh laboratorio/carga.sh
```

Después busca la culpable en `pg_stat_statements`. Una pista sobre el método y no sobre la respuesta: la consulta más lenta y la que más tiempo consume no tienen por qué ser la misma.

La prueba dura siempre lo mismo. Si la aplicación va más rápida, hace más trabajo en ese rato y otra consulta pasa a ser la primera: no es que haya empeorado. Compara las veces, la media y los bloques de la culpable, y cuántas transacciones caben en los 30 segundos.

Con los índices, no te fíes de un recuento de usos: una base recién creada no ha visto todo el trabajo de un mes, y un índice muy usado puede sobrar si otro haría lo mismo. Justifica en `NOTAS.md` cada uno que quites y uno que hayas dudado en quitar.

## El atasco

En una terminal:

```bash
docker compose exec postgres sh laboratorio/atasco.sh
```

En otra, averigua qué sesión tiene enganchadas a las demás. Termina solo esa y mira en la primera si el mostrador 2 ha recibido su respuesta. No abras el script antes: es la solución. `Ctrl+C` lo cierra.

Después, los traspasos. Lanza esto y mira cuántos fallan; luego lee en el registro quién esperaba a quién:

```bash
docker compose exec postgres sh laboratorio/traspasos.sh
docker compose logs postgres | grep -A 12 deadlock
```

Corrige la función en una migración nueva. Sigue fallando con el mismo mensaje si no hay unidades, y la suma de unidades de cada máquina no cambia. Repite la prueba: cero interbloqueos.

## El cambio en marcha

Dos cambios en `alq`, que tiene 300.000 filas:

1. **Ningún alquiler termina antes de empezar.** Una restricción de la base. En los cinco que están mal se teclearon las fechas al revés: se intercambian.
2. **Cada alquiler dice de qué sede es:** una columna `id_sede`, obligatoria y con clave foránea a `sede`. En los que ya existen es la de su máquina, `maq.ubi`. La aplicación de hoy no conoce la columna y seguirá unas semanas: si no manda la sede, se pone la de la máquina. La próxima versión la mandará, y entonces se respeta.

La condición es hacerlo con el mostrador abierto:

- ninguna escritura falla;
- ninguna espera más de un segundo;
- siempre hay algún informe leyendo la tabla durante varios segundos.

Ensáyalo así. En una terminal, el mostrador; en otra, tus migraciones, repitiendo si una se rinde por no conseguir el bloqueo:

```bash
docker compose exec postgres sh laboratorio/mostrador.sh 120
mvn flyway:migrate
```

Deja que la primera termine: el resumen sale al acabar los 120 segundos. Con `Ctrl+C` se cierra sin enseñarlo.

Para repetir el ensayo, vuelve al principio (paso 4 de «Cómo empezar») y, antes de abrir el mostrador, aplica lo anterior al cambio. Si no, la V5 y los índices se aplicarían con gente escribiendo y el resumen saldría mal por ellos:

```bash
mvn flyway:migrate "-Dflyway.target=9?"
```

El `?` significa «hasta la 9, aunque no haya ninguna con ese número».

Si el ensayo da errores en escrituras de alquileres antiguos, no culpes al script: piensa qué reglas se comprueban cuando alguien toca una fila que aún no has rellenado.

## El catálogo

Llega `datos/equipos.csv`, con las máquinas que la empresa grande pone en la sede Polígono. Lo escribió alguien a mano.

**La migración** V20 crea dos tablas:

- `carga_maq`: `linea`, un entero que pone la base empezando en 1, y `codigo`, `descripcion`, `familia`, `precio_dia` y `unidades`, todas de texto y sin restricciones;
- `carga_rechazos`: `linea` y `motivo`.

**La carga** se hace siempre así, también en la corrección:

```bash
docker compose exec postgres psql \
  -c "truncate carga_maq restart identity" \
  -c "\copy carga_maq (codigo, descripcion, familia, precio_dia, unidades) from datos/equipos.csv csv header"
docker compose exec postgres psql -1 -f consultas/importar.sql
```

**`consultas/importar.sql`** es tuyo y cumple esto:

- Una fila es mala si le falta el código, la descripción o la familia; si el precio no es un número mayor que cero, con punto y dos decimales como mucho; o si las unidades no son un entero de cero en adelante.
- Si un código sale varias veces, vale la última fila buena. Las demás buenas se rechazan por repetidas.
- Una máquina nueva tiene su sede en Polígono, la 3. De una que ya existía se cambian la descripción, la familia y el precio, y nada más.
- Las unidades son las que hay en Polígono, no las que se suman.
- `carga_rechazos` queda con las malas de **esta** carga, cada una una sola vez y con un motivo que entienda quien escribió el fichero.
- Repetir la carga entera deja todo igual.

## El informe

Contabilidad quiere ver un año de un vistazo. `consultas/informe-anual.sql` recibe el año en `$1` y devuelve doce filas, en orden:

| Columna | Qué lleva |
| --- | --- |
| `mes` | `2026-01` |
| `alquileres` | Los que empezaron ese mes |
| `importe` | Su suma, o 0 |
| `acumulado` | La suma desde enero |
| `sin_revision` | Cuántos eran de máquinas sin fecha de revisión: la fecha está en `maq.extra`, en `revision` |

Los anulados no cuentan. Los meses son los de Madrid, no los del servidor. Un mes sin alquileres también sale.

Escribe antes los tests, en `src/test/java/dev/miacademia/taller/datos/`, con pocas filas y el resultado calculado a mano. Usa un año sin datos, como 2026, para que solo estén las tuyas. La clase `TestDatabase` ya está hecha y se usa como dice su comentario. El nombre de las tuyas tiene que acabar en `Test`. Preparar la base tarda unos segundos: hazlo una vez por clase, en `@BeforeAll`. Se ejecutan con:

```bash
mvn test
```

Piensa qué caso descubriría cada error: una fila en el borde del mes, un anulado caro, una máquina sin la clave y otra con la clave a `null`.

## Los permisos

Hoy todo entra con `taller`, que puede borrar cualquier tabla. Crea dos usuarios, que son de todo el servidor y por eso no van en una migración. Las contraseñas no se guardan en Git: `\password` las pide sin enseñarlas.

```sql
create role alquiler_app login;
create role alquiler_lectura login;
\password alquiler_app
\password alquiler_lectura
```

Lo que puede cada uno va en `permisos.sql`, que se tiene que poder ejecutar dos veces:

- **`alquiler_app`** lee, da de alta y modifica clientes, máquinas, alquileres y existencias. Ve las sedes y la pantalla de abiertos. Los pagos los lee y los añade, pero no los cambia. No borra filas de ninguna tabla, no crea ni cambia tablas y no toca el historial de Flyway.
- **`alquiler_lectura`** solo lee: clientes, máquinas, alquileres, pagos, existencias, sedes y abiertos.
- Las tablas que cree `taller` en migraciones futuras quedan listas: la aplicación lee, inserta y modifica, y los informes leen.

Comprueba que no puede entrando como él: `docker compose exec postgres psql -h localhost -U alquiler_app`. Un permiso que no has probado a saltarte no está probado. Desde dentro del contenedor, PostgreSQL no pide la contraseña, ni a este usuario ni a ninguno: es la configuración de la imagen para desarrollo.

## La copia

Hazla dentro del contenedor. Esta carpeta se ve allí en solo lectura, así que el fichero va en `/tmp`:

```bash
docker compose exec postgres bash
cd /tmp
```

Desde ahí, `pg_dump`, `createdb` y `pg_restore` ya saben a qué servidor conectarse. Pon `time` delante para medir cada uno y sal con `exit`. Entrar primero con `bash` evita además que Git Bash cambie las rutas que empiezan por `/`. Lo que hay en `/tmp` se pierde al borrar el contenedor: en un trabajo, la copia se guarda en otro sitio.

## Para tu portfolio

Un pull request en tu repositorio con:

- qué reglas no protegía el esquema, cuántas filas las incumplían y qué se hizo con ellas;
- el antes y el después de la consulta culpable, en bloques y en tiempo total;
- la secuencia del cambio en marcha: qué bloquea cada paso, cuánto y qué pasa si se corta a la mitad;
- qué no has hecho y qué preguntarías antes de aplicarlo en producción.

**Para contarlo en dos minutos:** «Heredé una base de datos sin documentación, con una migración que fallaba. Encontré alquileres de clientes que ya no existían, los arreglé sin perder un pago y añadí una columna obligatoria a una tabla de 300.000 filas con el mostrador trabajando: ninguna escritura falló ni esperó más de un segundo».
