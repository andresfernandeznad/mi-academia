---
id: indices-a-medida
title: "Índices a medida: parciales y de paginación"
minutes: 8
sources:
  - https://www.postgresql.org/docs/18/indexes-partial.html
  - https://www.postgresql.org/docs/18/indexes-index-only-scans.html
  - https://www.postgresql.org/docs/18/sql-createindex.html
---
## Por qué importa

La pantalla más usada enseña las facturas sin pagar. Hay medio millón de facturas y solo 900 están pendientes. Un índice normal guarda las 500.000 para encontrar esas 900, y crece cada día con facturas que nadie volverá a mirar ahí.

## Idea central

Un **índice parcial** solo contiene las filas que cumplen una condición:

```sql
CREATE INDEX ON invoices (customer_id, due_date)
WHERE paid_at IS NULL;
```

Es pequeño, cuesta menos mantenerlo y el filtro ya está hecho. PostgreSQL solo lo usa si la consulta **implica** esa condición: tiene que aparecer `paid_at IS NULL`, o algo de lo que se deduzca claramente. Las deducciones que reconoce son simples, así que escribe la misma condición en los dos sitios.

También sirve para **reglas**. «Un cliente no puede tener dos domiciliaciones activas, pero sí muchas antiguas»:

```sql
CREATE UNIQUE INDEX ON direct_debits (customer_id)
WHERE cancelled_at IS NULL;
```

**Paginar.** `OFFSET 100000` lee y tira 100.000 filas. Con un cursor se continúa desde la última fila vista, y el índice va directo al sitio:

```sql
WHERE customer_id = $1 AND paid_at IS NULL
  AND (due_date, id) > ($2, $3)
ORDER BY due_date, id
LIMIT 20
```

Hacen falta las dos columnas: con solo la fecha, las facturas que vencen el mismo día se pierden o se repiten entre páginas. Para que no haya que ordenar, el índice termina igual que el `ORDER BY`: `(customer_id, due_date, id)`.

**Crear un índice en una tabla en uso** bloquea las escrituras hasta que termina. `CREATE INDEX CONCURRENTLY` no las bloquea, pero tarda más y no puede ir dentro de una transacción. Con Flyway necesita su propio fichero y la opción `flyway.postgresql.transactional.lock=false`: sin ella, la migración se queda esperando para siempre, porque Flyway tiene abierta otra transacción. En una tabla pequeña o nueva, el `CREATE INDEX` normal basta.

## Error típico

Resolver un listado lento subiendo la memoria o añadiendo una caché antes de mirar el plan. Un índice que encaja con la consulta suele reducir los bloques leídos de miles a unos pocos.

Las IA suelen añadir índices y no quitar ninguno. Si ya existe `(a, b)`, uno sobre `(a)` casi siempre sobra. Pide que justifique cada índice con la consulta que lo usa.

## Fuentes

- [PostgreSQL: Partial Indexes](https://www.postgresql.org/docs/18/indexes-partial.html)
- [PostgreSQL: Index-Only Scans and Covering Indexes](https://www.postgresql.org/docs/18/indexes-index-only-scans.html)
- [PostgreSQL: CREATE INDEX](https://www.postgresql.org/docs/18/sql-createindex.html)
