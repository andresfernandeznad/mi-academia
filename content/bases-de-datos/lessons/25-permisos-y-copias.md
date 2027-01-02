---
id: permisos-y-copias
title: "El usuario justo y una copia que se restaura"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/ddl-priv.html
  - https://www.postgresql.org/docs/18/sql-alterdefaultprivileges.html
  - https://www.postgresql.org/docs/18/backup-dump.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Crea los dos usuarios del taller, comprueba que no pueden más de la cuenta y restaura una copia en otra base."
  learn: "A dar permisos justos y a saber si una copia sirve antes de necesitarla."
  workshop: true
---
## Por qué importa

La aplicación entra con el usuario que creó las tablas, «porque así funciona». Ese usuario puede borrarlas. Un fallo de seguridad en una pantalla, o un script lanzado en la ventana equivocada, tiene el poder de dejar a la empresa sin datos. Y entonces se descubre si la copia de cada noche servía.

## Idea central

**Un usuario para cada cosa.** En PostgreSQL se llaman **roles**. Lo habitual son tres:

- el **dueño**, que crea y cambia las tablas: solo lo usan las migraciones;
- la **aplicación**, que lee y escribe filas, y nada más;
- **lectura**, para informes y para curiosear sin peligro.

```sql
CREATE ROLE clinica_web LOGIN;

GRANT USAGE ON SCHEMA public TO clinica_web;
GRANT SELECT, INSERT, UPDATE ON pac, cit TO clinica_web;
GRANT SELECT ON medico TO clinica_web;
```

Un rol nuevo no puede nada con tus tablas: se **concede** lo que necesita. Por eso conviene nombrar las tablas. Con `GRANT … ON ALL TABLES` entran también las que no pensabas, como `flyway_schema_history`. `REVOKE` retira un permiso concedido.

Cuatro detalles que dan el error `42501`, «permission denied», cuando menos lo esperas:

- **El contador.** En una columna `serial`, insertar usa una secuencia, que es un objeto aparte: `GRANT USAGE ON SEQUENCE pac_num_seq …`. Con `identity` no hace falta.
- **Las vistas**, consultas guardadas con nombre (`CREATE VIEW citas_hoy AS SELECT …`), necesitan su propio `GRANT`. Leen las tablas con los permisos de **su dueño**, así que también sirven para enseñar solo unas columnas.
- **Los disparadores y las funciones** se ejecutan con los permisos de **quien los provoca**. Si insertar una cita modifica `sala`, el usuario necesita permiso también sobre `sala`.
- **Las tablas futuras.** `ON ALL TABLES` solo vale para las que existen hoy. Para las que cree el dueño mañana:

```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE ON TABLES TO clinica_web;
```

Afecta a lo que cree **quien ejecuta la orden**. Si lo lanzas con tu usuario y las migraciones van con otro, no hace nada. Para las secuencias se repite con `ON SEQUENCES`.

La contraseña no va en Git. En `psql`, `\password clinica_web` la pide sin enseñarla ni dejarla en el registro.

**Compruébalo intentando saltártelo:** entra como ese usuario y prueba a borrar. Dentro de una transacción con `ROLLBACK`, por si acaso puedes.

**La copia.** `pg_dump` saca la base entera en un momento coherente, sin parar a nadie:

```bash
pg_dump --format=custom --file=clinica.dump clinica
createdb clinica_ensayo
pg_restore --dbname=clinica_ensayo clinica.dump
```

El formato `custom` va comprimido y permite recuperar una sola tabla con `--table`, sin sus índices ni sus claves. `pg_dump` tiene que ser de la misma versión que el servidor o más nueva. Los roles son del servidor y **no van dentro**: si no existen allí donde restauras, los permisos dan error.

**Una copia que no se ha restaurado no está probada.** Restáurala en otra base, compara recuentos y mira cuánto tarda: ese es el tiempo que estaría parada la empresa. Y otra pregunta: si la copia es de las 3:00 y el desastre es a las 18:00, ¿qué pasa con esas quince horas? Los servicios gestionados guardan además el registro de cambios y pueden volver a un minuto concreto. Comprueba que está activado y cuántos días conserva.

Una copia de producción lleva datos personales. En tu portátil es una fuga en potencia: se usa un entorno controlado o se cambian los datos.

## Error típico

Restaurar **encima** de la base de verdad para «probar la copia». Siempre en otra, con otro nombre, y leyendo dos veces a cuál estás conectado.

Ante un «permission denied», las IA proponen `GRANT ALL PRIVILEGES` o convertir al usuario en `SUPERUSER`. El error desaparece, y con él toda la protección. Lee qué objeto nombra el mensaje y concede solo eso.

## Fuentes

- [PostgreSQL: privilegios](https://www.postgresql.org/docs/18/ddl-priv.html)
- [PostgreSQL: ALTER DEFAULT PRIVILEGES](https://www.postgresql.org/docs/18/sql-alterdefaultprivileges.html)
- [PostgreSQL: copia y restauración](https://www.postgresql.org/docs/18/backup-dump.html)
