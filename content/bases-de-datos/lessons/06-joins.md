---
id: joins
title: "JOIN: juntar tablas sin perder filas"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/tutorial-join.html
  - https://www.postgresql.org/docs/18/queries-table-expressions.html
  - https://www.postgresql.org/docs/18/functions-subquery.html
---
## Por qué importa

«Dame las visitas que hizo cada técnico». El informe sale perfecto, pero falta Hugo, que entró ayer y aún no tiene ninguna. Nadie se da cuenta, porque una fila que falta no da error.

## Idea central

Un `JOIN` empareja filas de dos tablas según una condición. La diferencia está en qué pasa con las que **no encuentran pareja**:

- `JOIN`: desaparecen.
- `LEFT JOIN`: se quedan todas las de la izquierda, con `NULL` en las columnas de la derecha.

```sql
SELECT t.name, v.starts_at
FROM technicians t
LEFT JOIN visits v ON v.technician_id = t.id AND v.result = 'FIXED';
```

El sitio de cada condición importa. En el `ON` decide **qué es pareja**. En el `WHERE` filtra **el resultado**. Si mueves `v.result = 'FIXED'` al `WHERE`, las filas sin pareja tienen `NULL`, la condición no es verdadera y desaparecen. Tu `LEFT JOIN` se ha convertido en un `JOIN`.

**Un JOIN también multiplica.** Un técnico con cuatro visitas sale cuatro veces. Es lo correcto, hasta que sumas algo del técnico y lo cuentas cuatro veces.

**Para preguntar si existe algo, no juntes: pregunta.** `EXISTS` no repite filas:

```sql
SELECT t.name FROM technicians t
WHERE NOT EXISTS (SELECT 1 FROM visits v WHERE v.technician_id = t.id);
```

## Error típico

Usar `NOT IN` con una lista que puede tener nulos. `WHERE id NOT IN (SELECT technician_id FROM visits)` no devuelve **ninguna** fila si una sola visita no tiene técnico. Comparar con `NULL` da «no se sabe», y eso no es verdadero. `NOT EXISTS` no tiene ese problema.

Las IA suelen tapar los duplicados de un `JOIN` con `SELECT DISTINCT`. El resultado parece bien, pero la causa sigue ahí y reaparece al sumar. Si ves un `DISTINCT`, pregunta qué se estaba repitiendo.

## Fuentes

- [PostgreSQL: Joins Between Tables](https://www.postgresql.org/docs/18/tutorial-join.html)
- [PostgreSQL: Table Expressions](https://www.postgresql.org/docs/18/queries-table-expressions.html)
- [PostgreSQL: Subquery Expressions](https://www.postgresql.org/docs/18/functions-subquery.html)
