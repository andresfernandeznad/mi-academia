---
id: repartir-trabajo
title: "Bloqueos: repartir trabajo y evitar interbloqueos"
minutes: 10
sources:
  - https://www.postgresql.org/docs/18/explicit-locking.html
  - https://www.postgresql.org/docs/18/sql-select.html
---
## Por qué importa

Hay 200 SMS por enviar y cuatro procesos que los envían. Si dos cogen el mismo, el cliente lo recibe dos veces. Si hacen cola para coger el primero, cuatro procesos trabajan como uno.

## Idea central

Un `UPDATE` o un `SELECT … FOR UPDATE` **bloquea las filas** hasta el final de la transacción. Quien quiera modificarlas espera. Quien solo lee, no.

Para repartir, esperar no sirve: quieres **la siguiente que esté libre**. Eso hace `SKIP LOCKED`:

```sql
BEGIN;
SELECT id, phone FROM sms
WHERE sent_at IS NULL
ORDER BY created_at, id
LIMIT 1
FOR UPDATE SKIP LOCKED;
-- lo envías y apuntas sent_at
COMMIT;
```

Si unos van antes que otros, el orden también se calcula: `ORDER BY CASE kind WHEN 'ALERT' THEN 1 ELSE 2 END, created_at`. Ordenar por el texto no sirve, porque lo haría por orden alfabético.

Cada proceso salta las filas bloqueadas por otros y se lleva la siguiente. Si uno se cae, su transacción se deshace y su SMS vuelve a estar libre. A cambio, el que lee no ve **todas** las filas: vale para una cola, no para un informe.

En el ejemplo, la transacción dura lo que tarda el envío. Si el trabajo es largo, es mejor **marcar y confirmar**: en una sola orden, eliges la fila y la pones a tu nombre. Se hace con una CTE que elige, como en la lección 12. Para modificar las filas que otra parte ha elegido se usa `FROM`:

```sql
UPDATE vans SET driver = 'Hugo' FROM free WHERE vans.id = free.id
RETURNING vans.id;
```

Hay que decir `vans.id`, con la tabla: con dos tablas en juego, `id` a secas es ambiguo.

**Interbloqueo** (*deadlock*). A bloquea la fila 1 y pide la 2. B bloquea la 2 y pide la 1. Ninguno puede seguir. PostgreSQL lo detecta y cancela a uno con el error 40P01. Se evita **bloqueando siempre en el mismo orden**, por ejemplo por `id`, y con transacciones cortas. Cómo se encuentra quién bloquea a quién cuando ya está pasando se ve en «Quién bloquea a quién».

## Error típico

Elegir en una orden y marcar en otra, sin bloquear: `SELECT … LIMIT 1` y después `UPDATE … WHERE id = ?`. Entre las dos, otro proceso elige el mismo.

Las IA suelen poner `FOR UPDATE` sin `SKIP LOCKED` en una cola. Es correcto, porque nadie repite, y por eso los tests pasan. Pero todos esperan al primero y el rendimiento no mejora al añadir procesos. Pruébalo con una transacción abierta: el segundo tiene que llevarse otra fila **sin esperar**.

## Fuentes

- [PostgreSQL: Explicit Locking](https://www.postgresql.org/docs/18/explicit-locking.html)
- [PostgreSQL: SELECT, The Locking Clause](https://www.postgresql.org/docs/18/sql-select.html)
