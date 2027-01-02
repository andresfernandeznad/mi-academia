---
id: restricciones
title: "Restricciones: que los datos imposibles no entren"
minutes: 10
sources:
  - https://www.postgresql.org/docs/18/ddl-constraints.html
  - https://www.postgresql.org/docs/18/indexes-expressional.html
  - https://www.postgresql.org/docs/18/errcodes-appendix.html
---
## Por qué importa

Tu API valida que una visita terminada tenga hora de fin. Un compañero corrige datos con un script, y otro servicio escribe en la misma tabla. Seis meses después hay 400 visitas terminadas sin hora, y nadie sabe desde cuándo.

## Idea central

La validación de la API sirve para **explicar** el error a quien lo comete. La restricción de la base de datos sirve para que el dato malo **no exista**, lo escriba quien lo escriba. Hacen falta las dos.

```sql
CREATE TABLE visits (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code          uuid NOT NULL DEFAULT gen_random_uuid(),
  technician_id bigint NOT NULL REFERENCES technicians,
  address       text NOT NULL CHECK (trim(address) <> '' AND length(address) <= 200),
  result        text CHECK (result IN ('FIXED', 'NOT_HOME')),
  requested_at  timestamptz NOT NULL DEFAULT now(),
  starts_at     timestamptz NOT NULL,
  ends_at       timestamptz,
  CHECK (ends_at > starts_at),
  UNIQUE (technician_id, starts_at)
);
```

- `NOT NULL`: el dato es obligatorio. Un texto vacío o con espacios no es nulo: para eso está el `CHECK` de `address`.
- `DEFAULT`: el valor que se pone si el `INSERT` no menciona la columna. No impide escribir otro.
- `CHECK`: una condición sobre **esa fila**. Puede mirar varias columnas.
- `UNIQUE`: no hay dos filas iguales en esas columnas. Por defecto, dos `NULL` no cuentan como iguales.
- `REFERENCES`: el técnico tiene que existir, y no se puede borrar mientras tenga visitas.

Una condición del tipo «A si y solo si B» se escribe comparando dos verdaderos o falsos: `CHECK ((result IS NULL) = (ends_at IS NULL))`.

Si la unicidad no es sobre el valor tal cual, sino sobre un cálculo, se usa un índice único: `CREATE UNIQUE INDEX ON parts (upper(code))` impide tener `ab1` y `AB1`.

Cada fallo tiene un código fijo que tu aplicación puede distinguir: 23502 (`NOT NULL`), 23503 (clave foránea), 23505 (`UNIQUE`) y 23514 (`CHECK`).

## Error típico

Creer que `CHECK` impide los nulos. Una condición que da `NULL` **se acepta**: `CHECK (price > 0)` deja pasar un precio nulo. Si es obligatorio, añade `NOT NULL`.

Las IA suelen proponer `ON DELETE CASCADE` en todas las claves foráneas porque evita errores al borrar. También borra en silencio la historia de visitas al eliminar un técnico. Úsalo solo cuando el hijo no tenga sentido sin el padre.

## Fuentes

- [PostgreSQL: Constraints](https://www.postgresql.org/docs/18/ddl-constraints.html)
- [PostgreSQL: Indexes on Expressions](https://www.postgresql.org/docs/18/indexes-expressional.html)
- [PostgreSQL: Error Codes](https://www.postgresql.org/docs/18/errcodes-appendix.html)
