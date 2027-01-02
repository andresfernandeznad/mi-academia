---
id: importar-datos
title: "Importar ficheros y poder repetirlo"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/sql-copy.html
  - https://www.postgresql.org/docs/18/sql-insert.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Importa dos veces «datos/equipos.csv» y comprueba que la segunda no cambia nada."
  learn: "A cargar ficheros ajenos con errores sin perder filas ni duplicarlas."
  workshop: true
---
## Por qué importa

Cada lunes llega un CSV de otra empresa. Un día trae una fecha imposible y se cae la carga entera. Otro día alguien lo carga dos veces y los pacientes salen duplicados. Un fichero ajeno siempre acaba trayendo algo raro: el diseño tiene que contar con ello.

## Idea central

**Tres fases: meter en bruto, separar y guardar.**

**1. Meter en bruto** en una **tabla de paso**, con todo de tipo `text` y sin reglas. Así el fichero entra siempre, con sus errores, y los buscas con SQL:

```sql
CREATE TABLE carga_pac (
  linea int GENERATED ALWAYS AS IDENTITY,
  dni text, nombre text, nacimiento text, peso text
);
```

`COPY` es la forma rápida: miles de filas por segundo. Tiene dos versiones:

- `COPY … FROM 'ruta'` lee un fichero **del servidor**, y hace falta un permiso especial;
- `\copy`, de `psql`, lee uno **de tu ordenador** y lo envía. Es la que usarás casi siempre. Va en una sola línea.

```text
\copy carga_pac (dni, nombre, nacimiento, peso) from pacientes.csv csv header
```

Muchos ficheros hechos con Excel en español separan con `;` y no vienen en UTF-8. Se dice al final: `csv header delimiter ';' encoding 'WIN1252'`. Si los decimales llevan coma, entran como texto y los cambias después con `replace(peso, ',', '.')`.

Con `csv`, una celda vacía entra como `NULL` y una entre comillas vacías, `""`, como texto vacío. Comprueba los dos: `coalesce(trim(nombre), '') = ''`.

**2. Separar.** Cada fila mala se aparta **con su motivo**, para devolvérselo a quien envió el fichero:

```sql
INSERT INTO rechazos (linea, motivo)
SELECT linea, motivo FROM (
  SELECT linea, CASE
    WHEN coalesce(trim(dni), '') = '' THEN 'Falta el DNI'
    WHEN coalesce(peso, '') !~ '^\d+(\.\d+)?$' THEN 'El peso no es un número: ' || coalesce(peso, 'vacío')
    WHEN peso::numeric > 400 THEN 'Peso imposible: ' || peso
  END AS motivo
  FROM carga_pac
) revisadas
WHERE motivo IS NOT NULL;
```

`CASE` se para en la primera condición que se cumple, así que la conversión solo se hace con textos que ya son números. En un `WHERE` con `AND` no hay esa garantía: la base puede convertir antes de filtrar y fallar.

`!~` significa «no encaja con esta expresión regular». Para saber si un texto **se puede convertir** a un tipo está `pg_input_is_valid('2026-02-30', 'date')`, que responde falso en lugar de fallar. Ojo con lo que acepta cada tipo: para `numeric`, `NaN` e `Infinity` son válidos, y `NaN` se considera mayor que cualquier número.

**3. Guardar, pudiendo repetir.** `ON CONFLICT` decide qué hacer si la clave ya existe:

```sql
INSERT INTO pac (dni, nombre)
SELECT trim(dni), trim(nombre) FROM carga_pac c
WHERE NOT EXISTS (SELECT FROM rechazos r WHERE r.linea = c.linea)
ON CONFLICT (dni) DO UPDATE SET nombre = EXCLUDED.nombre;
```

`EXCLUDED` es la fila que se quería insertar. Lo que no nombras en `SET` se queda como estaba. `(dni)` necesita una restricción `UNIQUE` o una clave primaria.

**El mismo código dos veces en el fichero** hace fallar esa orden: «cannot affect row a second time». Hay que elegir antes cuál vale, numerando las filas de cada código:

```sql
row_number() OVER (PARTITION BY dni ORDER BY linea DESC)
```

La que recibe un 1 es la última. Numera **solo las buenas**: si una mala entra en el reparto, puede quedarse con el 1 y dejar fuera a la que valía.

**Repetible** quiere decir que cargar dos veces deja lo mismo que una. Dos trampas: sumar (`total = total + EXCLUDED.total`) y no vaciar lo de la carga anterior.

Todo va **en una transacción**: o se ve la carga entera o nada. Después de una grande, `ANALYZE pac` actualiza las estadísticas con las que se eligen los planes.

## Error típico

Arreglar el fichero a mano en una hoja de cálculo. Funciona hoy, no queda constancia y el lunes que viene hay otro. Además, al abrirlo, el programa cambia fechas y quita ceros a la izquierda por su cuenta.

Las IA escriben un programa que lee línea a línea e inserta de una en una, con un `try` que se traga los errores. Con 200.000 filas tarda minutos y nadie sabe cuántas se perdieron. Pide siempre el recuento: leídas = guardadas + rechazadas.

## Fuentes

- [PostgreSQL: COPY](https://www.postgresql.org/docs/18/sql-copy.html)
- [PostgreSQL: INSERT … ON CONFLICT](https://www.postgresql.org/docs/18/sql-insert.html)
