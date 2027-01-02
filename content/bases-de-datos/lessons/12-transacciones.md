---
id: transacciones
title: "Transacciones: todo o nada"
minutes: 8
sources:
  - https://www.postgresql.org/docs/18/tutorial-transactions.html
  - https://www.postgresql.org/docs/18/sql-begin.html
  - https://www.postgresql.org/docs/18/queries-with.html
---
## Por qué importa

Un técnico se lleva un router del almacén. Hay que restar uno del almacén y sumarlo a su furgoneta. El servidor se cae entre las dos órdenes. El router ya no está en ningún sitio, y el inventario no cuadra nunca más.

## Idea central

Una **transacción** agrupa varias órdenes en una sola unidad. O se confirman todas con `COMMIT`, o no queda rastro de ninguna:

```sql
BEGIN;
UPDATE stock SET units = units - 1 WHERE place = 'WAREHOUSE';
UPDATE stock SET units = units + 1 WHERE place = 'VAN-3';
COMMIT;
```

Si algo falla, o se corta la conexión antes del `COMMIT`, se deshace todo. Nadie más ve los cambios hasta que confirmas. Y una vez confirmados, sobreviven a una caída.

**Sin `BEGIN`, cada orden es su propia transacción.** JDBC también funciona así por defecto (*autocommit*): dos `UPDATE` seguidos en Java son dos transacciones.

**Después de un error, la transacción queda anulada.** PostgreSQL rechaza todo lo demás con «current transaction is aborted» hasta que haces `ROLLBACK`. Un `COMMIT` en ese estado también deshace.

**Una sola orden ya es atómica**, aunque toque dos tablas. Una CTE puede modificar datos, y `RETURNING` pasa las filas a la parte siguiente:

```sql
WITH moved AS (
  UPDATE parts SET van_id = 3 WHERE id = 41 RETURNING id
)
INSERT INTO part_moves (part_id, van_id)
SELECT id, 3 FROM moved;
```

Si no hay ninguna pieza 41, tampoco se apunta el movimiento. Puedes encadenar más pasos separándolos con comas, y cada uno usa los anteriores por su nombre: `WITH a AS (…), b AS (…) SELECT … FROM b`. El cliente recibe lo que devuelva la parte final. Los pasos que modifican datos se ejecutan aunque nadie lea su resultado.

## Error típico

Llamar a otro sistema dentro de la transacción: enviar un correo, cobrar. El correo no se deshace con un `ROLLBACK`, y mientras esperas la respuesta mantienes filas bloqueadas y una conexión ocupada. Confirma primero. En el módulo de mensajería verás cómo no perder el envío.

Las IA suelen capturar la excepción, escribirla en el log y seguir hasta el `commit`. Si el error nació en Java antes de enviar la segunda orden, se confirma la primera a solas. Si lo dio PostgreSQL, se deshace todo, pero el programa sigue como si hubiera guardado. En los dos casos hay que deshacer y avisar a quien llamó.

## Fuentes

- [PostgreSQL: Transactions](https://www.postgresql.org/docs/18/tutorial-transactions.html)
- [PostgreSQL: BEGIN](https://www.postgresql.org/docs/18/sql-begin.html)
- [PostgreSQL: WITH Queries](https://www.postgresql.org/docs/18/queries-with.html)
