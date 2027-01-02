---
id: aislamiento
title: "Aislamiento: qué ve cada transacción"
minutes: 10
sources:
  - https://www.postgresql.org/docs/18/transaction-iso.html
  - https://www.postgresql.org/docs/18/mvcc-intro.html
---
## Por qué importa

Quedan 10 routers. Dos técnicos cogen uno a la vez. Los dos procesos leen 10, los dos calculan 9 y los dos guardan 9. Han salido dos routers y el inventario dice que salió uno. Cada transacción, por separado, era correcta.

## Idea central

PostgreSQL guarda **varias versiones** de cada fila (MVCC). Quien lee ve una foto de los datos confirmados, así que **leer no bloquea escribir, ni al revés**. El **nivel de aislamiento** decide cuándo se hace la foto:

| Nivel | La foto se hace | Si otra transacción cambió la fila que vas a modificar |
| --- | --- | --- |
| `READ COMMITTED` (por defecto) | En cada orden | Espera, y aplica tu cambio sobre la versión nueva |
| `REPEATABLE READ` | Una vez, en la primera orden | Error 40001: tienes que repetir |
| `SERIALIZABLE` | Una vez, en la primera orden | Error 40001, también en casos más sutiles (lección siguiente) |

Con `READ COMMITTED`, dos `SELECT` iguales en la misma transacción pueden dar resultados distintos. Para un informe con varias consultas que deben cuadrar entre sí, usa `REPEATABLE READ`.

**El caso de los routers es una actualización perdida.** El valor se leyó en una orden y se escribió en otra, ya calculado. Hay tres soluciones:

```sql
-- 1. Que calcule la base de datos, en una sola orden
UPDATE stock SET units = units - 1 WHERE place = 'WAREHOUSE' AND units > 0;

-- 2. Comprobar que nadie lo ha tocado (bloqueo optimista)
UPDATE stock SET units = 9, version = 8 WHERE place = 'WAREHOUSE' AND version = 7;
```

La tercera es `REPEATABLE READ` y repetir si falla. En las dos primeras, mira cuántas filas han cambiado: **cero** significa que no quedaban o que alguien se adelantó. La segunda es la idea de `If-Match` en HTTP, vista en el módulo 1.1.

## Error típico

Creer que basta con envolver el `SELECT` y el `UPDATE` en una transacción. Con el nivel por defecto, la actualización se pierde igual: la transacción da atomicidad, no exclusividad.

Las IA suelen proponer `synchronized` en Java. Funciona con una instancia del servidor. Con dos, cada una tiene su propio cerrojo. La protección tiene que estar donde están los datos.

## Fuentes

- [PostgreSQL: Transaction Isolation](https://www.postgresql.org/docs/18/transaction-iso.html)
- [PostgreSQL: MVCC, Introduction](https://www.postgresql.org/docs/18/mvcc-intro.html)
