---
id: corregir-datos
title: "Corregir datos reales sin estropear más"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/sql-update.html
  - https://www.postgresql.org/docs/18/dml-returning.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Ensaya con ROLLBACK la limpieza de clientes de «taller-datos» y pásala a una migración."
  learn: "A corregir datos que usan otros sin perder ninguno."
  workshop: true
---
## Por qué importa

«Hay 200 pacientes con el médico equivocado, ¿lo puedes cambiar en la base?». Es un encargo normal y es el momento en que más fácil es hacer daño: no hay tests, no hay botón de deshacer y un `WHERE` mal escrito son 40.000 filas.

## Idea central

**Seis pasos, siempre los mismos.**

**1. Cuenta antes de tocar.** Un `SELECT` con el mismo `WHERE` que tendrá el cambio. Si esperabas 200 y salen 4.000, lo has descubierto gratis.

**2. Guarda lo que había.** Una tabla con las filas afectadas, tal como están:

```sql
CREATE TABLE arreglo_citas_0412 AS
SELECT num, num_med FROM cit WHERE num_med = 17 AND dia >= '2026-04-01';
```

**3. Cambia dentro de una transacción** y mira el resultado antes de decidir:

```sql
BEGIN;
UPDATE cit SET num_med = 23
WHERE num_med = 17 AND dia >= '2026-04-01'
RETURNING num, dia, num_med;
-- ¿UPDATE 200? ¿Son las que esperabas?
ROLLBACK;   -- la primera vez, siempre. Cuando cuadre, COMMIT
```

No dejes esa transacción abierta mientras lo consultas: esas filas están bloqueadas para los demás.

**4. Comprueba lo que no debía cambiar:** el total de filas, la suma de los importes, los demás médicos.

**5. Que otra persona lo lea** antes de ejecutarlo en producción.

**6. Guárdalo en Git,** como migración o como script con fecha. Dentro de un mes alguien preguntará.

**Cambiar usando otra tabla.** `UPDATE … FROM` une las dos:

```sql
UPDATE cit SET num_med = c.nuevo
FROM cambios c
WHERE c.num_cita = cit.num;
```

Si `cambios` tuviera dos filas para la misma cita, se usaría una cualquiera, sin avisar. Comprueba antes que no se repite.

**Unir duplicados** es el caso más delicado, porque de una ficha cuelgan cosas. El orden es: decidir cuál se queda, **mover lo que cuelga** y borrar al final.

```sql
CREATE TEMPORARY TABLE sobran AS
SELECT num, first_value(num) OVER (PARTITION BY dni ORDER BY creada, num) AS queda
FROM pac WHERE dni IS NOT NULL;

UPDATE cit SET num_pac = s.queda
FROM sobran s WHERE s.num = cit.num_pac AND s.num <> s.queda;

DELETE FROM pac USING sobran s
WHERE s.num = pac.num AND s.num <> s.queda;
```

Busca **todas** las tablas que cuelgan: las que dice «Referenced by» y las que no tienen clave foránea. Sin ella, el `DELETE` no protesta y deja huérfanos.

Una tabla temporal es de tu sesión: desaparece sola al cerrarla.

**Insertar filas con su número puesto** tiene una consecuencia escondida. Las columnas `serial` e `identity` sacan el siguiente número de un contador aparte, la **secuencia**, que no se entera de lo que insertas a mano. Si metes el 500 y el contador va por 480, dentro de veinte altas habrá un choque. Se adelanta así:

```sql
SELECT setval(pg_get_serial_sequence('pac', 'num'), (SELECT max(num) FROM pac));
```

## Error típico

Escribir `UPDATE cit SET num_med = 23;` y darle a Enter antes que al `WHERE`. Empieza siempre por `BEGIN;` o escribe primero el `WHERE`.

Las IA unen duplicados borrando los que sobran y ya está. Si hay claves foráneas, falla. Si además has puesto `ON DELETE CASCADE`, funciona, y se lleva las citas por delante. Pregunta siempre: «¿qué cuelga de estas filas y adónde va?».

## Fuentes

- [PostgreSQL: UPDATE](https://www.postgresql.org/docs/18/sql-update.html)
- [PostgreSQL: RETURNING](https://www.postgresql.org/docs/18/dml-returning.html)
