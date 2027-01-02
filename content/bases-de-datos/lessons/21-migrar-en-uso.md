---
id: migrar-en-uso
title: "Migrar una tabla grande sin parar"
minutes: 10
sources:
  - https://www.postgresql.org/docs/18/sql-altertable.html
  - https://www.postgresql.org/docs/18/explicit-locking.html#LOCKING-TABLES
  - https://github.com/flyway/flyway/blob/main/documentation/Reference/Script%20Configuration.md
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Añade la regla y la columna obligatoria de «taller-datos» con el mostrador trabajando a la vez."
  learn: "A cambiar una tabla grande sin que nadie lo note, y a saber qué bloquea cada paso."
  workshop: true
---
## Por qué importa

Una línea, `ALTER TABLE cit ALTER COLUMN canal SET NOT NULL`, y la aplicación entera deja de responder durante minutos. No es que el cambio sea lento: es que ha cerrado la puerta, y detrás se ha formado una cola.

## Idea central

**Casi todo `ALTER TABLE` necesita la tabla para él solo,** en un bloqueo que no deja ni leer. Hay dos peligros distintos.

**Peligro 1: la cola.** Aunque el cambio dure un milisegundo, tiene que esperar a que terminen las transacciones que ya usan la tabla. Mientras espera, todas las nuevas esperan detrás. Un informe de cinco minutos se convierte en cinco minutos de parada. Solución: **rendirse pronto y volver a intentarlo.**

```sql
SET LOCAL lock_timeout = '300ms';
ALTER TABLE cit ADD COLUMN canal text;
```

`SET LOCAL` vale hasta el final de la transacción: con Flyway ya estás en una; en `psql`, escribe antes `BEGIN`.

Si no lo consigue, falla con `55P03`, no cambia nada y los demás siguen. Con Flyway, se repite `migrate`.

**Peligro 2: el trabajo dentro del bloqueo.** Lo que recorre la tabla con ella cerrada:

| Cambio | ¿Recorre la tabla? |
| --- | --- |
| Añadir una columna, también con un `DEFAULT` fijo | No |
| Añadir un `CHECK` o una clave foránea | Sí, salvo con `NOT VALID` |
| `SET NOT NULL` | Sí, salvo si un `CHECK` validado ya lo garantiza |
| Cambiar el tipo de una columna | Casi siempre la reescribe entera |
| `CREATE INDEX` | Sí, y no deja escribir. `CONCURRENTLY` sí deja |

**Una regla nueva, en dos pasos.** `NOT VALID` la aplica desde ahora y no mira lo que ya hay. `VALIDATE` lo mira después, **sin cerrar la tabla**:

```sql
-- migración 1
ALTER TABLE cit ADD CONSTRAINT cit_duracion_ck CHECK (minutos > 0) NOT VALID;
-- migración 2
ALTER TABLE cit VALIDATE CONSTRAINT cit_duracion_ck;
```

Van en migraciones separadas: en la misma transacción, el bloqueo de la primera duraría hasta el final. «Desde ahora» incluye los `UPDATE`: **si alguien toca una fila antigua que incumple, falla**, aunque cambie otra columna. Corrige antes las que puedas, y no pongas una regla que incumplen miles de filas que la aplicación todavía modifica.

**Una columna obligatoria, en cinco pasos.** Por ejemplo, `canal`, que se calcula a partir del teléfono:

1. **Añadirla** sin obligar.
2. **Que las filas nuevas la traigan.** La aplicación de ahora no la conoce. Si el valor es fijo, basta un `DEFAULT`. Si depende de otros datos, un disparador `BEFORE INSERT` la pone mientras conviven las dos versiones.
3. **Rellenar las antiguas por lotes.** Un solo `UPDATE` de toda la tabla bloquea todas sus filas hasta el final. En lotes de unos miles, cada uno con su `COMMIT`, nadie espera más que un instante.
4. **Comprobar** que no queda ninguna: `CHECK (canal IS NOT NULL) NOT VALID` y, en otra migración, `VALIDATE`.
5. **Obligar:** `SET NOT NULL`, que ya no recorre nada, y quitar el `CHECK`.

Un disparador de los del paso 2:

```sql
CREATE FUNCTION cit_pone_canal() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.canal IS NULL THEN
    NEW.canal := CASE WHEN NEW.tel IS NULL THEN 'web' ELSE 'telefono' END;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER cit_canal BEFORE INSERT ON cit
FOR EACH ROW EXECUTE FUNCTION cit_pone_canal();
```

Y los lotes del paso 3. Un bloque `DO` puede confirmar dentro del bucle si no está ya en una transacción:

```sql
DO $$
DECLARE
  desde bigint := 0;
  fin bigint := (SELECT max(num) FROM cit);
BEGIN
  WHILE desde < fin LOOP
    UPDATE cit SET canal = CASE WHEN tel IS NULL THEN 'web' ELSE 'telefono' END
    WHERE num > desde AND num <= desde + 5000 AND canal IS NULL;
    COMMIT;
    desde := desde + 5000;
  END LOOP;
END $$;
```

Flyway abre una transacción para cada migración. Para esta, pon al lado un fichero con su nombre y `.conf` detrás, `V31__rellena_canal.sql.conf`, con `executeInTransaction=false`. Como ya no se deshace sola, tiene que poder repetirse: por eso el `canal IS NULL`.

**Borrar millones de filas antiguas** se hace igual, por lotes. Cada `UPDATE` y cada `DELETE` dejan la versión anterior de la fila ocupando sitio. PostgreSQL la limpia solo, con *autovacuum*, y reutiliza el hueco, pero el fichero no suele encoger.

**Renombrar** usa la misma idea, sin atajos: columna nueva, escribir en las dos, rellenar, leer de la nueva y, cuando ya nadie use la vieja, quitarla. Son varios despliegues.

**En una tabla pequeña no hace falta nada de esto.** Con mil filas, el cambio directo con `lock_timeout` es lo correcto.

## Error típico

Ensayarlo con la base parada. Todo tarda medio segundo y parece bien. Ensaya con alguien escribiendo y con una transacción larga abierta, que es cuando aparece la cola.

Las IA escriben los tres pasos, añadir, rellenar y obligar, en un solo fichero. Es correcto y deja la tabla cerrada hasta que termina el relleno: los bloqueos se sueltan al final de la transacción, no al final de cada orden.

## Fuentes

- [PostgreSQL: ALTER TABLE](https://www.postgresql.org/docs/18/sql-altertable.html)
- [PostgreSQL: bloqueos de tabla](https://www.postgresql.org/docs/18/explicit-locking.html#LOCKING-TABLES)
- [Flyway: ejecutar sin transacción](https://github.com/flyway/flyway/blob/main/documentation/Reference/Script%20Configuration.md)
