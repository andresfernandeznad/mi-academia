---
id: esquema-ajeno
title: "Entender una base de datos que no has hecho tú"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/app-psql.html
  - https://www.postgresql.org/docs/18/catalog-pg-constraint.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Dibuja el esquema heredado de «taller-datos» y escribe las tres consultas que enseñan datos que no deberían existir."
  learn: "A entrar en una base de datos ajena sin documentación y a distinguir una regla de una costumbre."
  workshop: true
---
## Por qué importa

Primer día en un proyecto con diez años. La base de datos tiene tablas llamadas `cit` y `pac`, nadie recuerda qué significa el estado `3` y el documento que lo explicaba enlaza a una web que ya no existe. Antes de cambiar nada, tienes que averiguar qué hay de verdad.

## Idea central

La base de datos es la mejor documentación que queda, porque no puede estar desactualizada. Se le pregunta en este orden.

**1. Entra sin poder romper nada.** Una sesión de solo lectura rechaza cualquier escritura, también las que se te escapen:

```sql
SET default_transaction_read_only = on;
```

**2. Lo que está declarado.** En `psql`:

| Orden | Qué enseña |
| --- | --- |
| `\dt+` | Tablas, con su tamaño: por dónde empezar |
| `\d cit` | Columnas, índices, restricciones, claves foráneas y disparadores |
| `\dv`, `\df` | Vistas y funciones |
| `\sf nombre`, `\d+ vista` | El código de una función o de una vista |

Al final de `\d pac`, «Referenced by» dice quién apunta a esa tabla. Con eso se dibuja el diagrama: una línea por clave foránea.

**3. Lo que pasa sin que nadie lo pida.** Un **disparador** (*trigger*) es una función que la base ejecuta sola al insertar o modificar. Insertas una cita y cambia otra tabla: en el código de la aplicación no verás por qué.

**4. Cómo se ha llegado aquí.** Con Flyway, la tabla `flyway_schema_history` dice qué versiones se aplicaron, cuándo y si terminaron. Si la carpeta de migraciones y esa tabla no coinciden, manda la tabla.

**5. Lo que es costumbre y no regla.** Aquí están las sorpresas. «Todas las citas tienen paciente» es una regla solo si hay una restricción. Si no la hay, es una suposición, y se comprueba con datos:

```sql
-- Huérfanas: apuntan a algo que no existe
SELECT count(*) FROM cit c
WHERE c.num_pac IS NOT NULL
  AND NOT EXISTS (SELECT FROM pac p WHERE p.num = c.num_pac);

-- Repetidos: el mismo documento en varias fichas
SELECT dni, count(*) FROM pac GROUP BY dni HAVING count(*) > 1;

-- Qué valores hay de verdad en un código sin explicar
SELECT est, count(*), min(dia), max(dia) FROM cit GROUP BY est;
```

Dos textos que una persona daría por iguales, como `12345678-z` y `12345678Z`, para la base son distintos. Para encontrarlos, agrupa por el valor **normalizado**: `upper(replace(dni, '-', ''))`. Cada dato tiene su propia normalización.

Una columna sospechosa: se llama igual que la clave de otra tabla y no tiene clave foránea.

**6. Apunta lo que sabes y cómo lo sabes.** «El estado 3 es "no se presentó"» vale si lo dice una función. Si lo has deducido, escribe «supongo» y pregunta a quien usa el programa.

## Error típico

Fiarse del nombre. `fecha_baja` puede ser la baja del paciente o la baja laboral que se le dio. Mira diez filas antes de usar una columna en una consulta importante.

Un agente hace un diagrama precioso a partir de las migraciones o del código. Lo que no está en el código no lo ve: los cambios que alguien hizo a mano en producción, los disparadores olvidados y los datos que no cumplen la regla. Pídele el diagrama, pero compruébalo contra la base.

## Fuentes

- [PostgreSQL: psql](https://www.postgresql.org/docs/18/app-psql.html)
- [PostgreSQL: pg_constraint](https://www.postgresql.org/docs/18/catalog-pg-constraint.html)
