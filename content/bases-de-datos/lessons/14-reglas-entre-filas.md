---
id: reglas-entre-filas
title: "Reglas entre varias filas: Serializable o bloquear"
minutes: 10
sources:
  - https://www.postgresql.org/docs/18/transaction-iso.html
  - https://www.postgresql.org/docs/18/applevel-consistency.html
  - https://www.postgresql.org/docs/18/mvcc-serialization-failure-handling.html
outside:
  open: "Dos terminales en tu ordenador, las dos con psql conectado a tu base de datos."
  how: "Haz el objetivo «Rompe una regla entre dos terminales» de la guía del ejercicio: repites la misma secuencia con tres niveles de aislamiento."
  learn: "A reconocer un fallo de concurrencia que ningún test con un solo usuario enseña."
  project: true
---
## Por qué importa

Norma del operador: siempre queda al menos un técnico de guardia. Nora y Hugo están de guardia y los dos piden librar en el mismo segundo. Cada petición comprueba que hay dos, así que puede irse uno. Se van los dos.

## Idea central

Nadie ha pisado la fila de nadie: cada uno modificó **la suya**. Lo que se rompió es una regla sobre **el conjunto**. Se llama *write skew*, y ni `READ COMMITTED` ni `REPEATABLE READ` lo detectan. Hay dos soluciones:

**1. `SERIALIZABLE`.** PostgreSQL garantiza que el resultado es el mismo que si las transacciones hubieran ido una detrás de otra. Si no puede, cancela una con el error **40001**:

```sql
BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT count(*) FROM shifts WHERE on_call;
UPDATE shifts SET on_call = false WHERE technician = 'Nora';
COMMIT;  -- puede fallar con 40001
```

Tu código tiene que estar preparado para **repetir la transacción completa**, también la lectura y la decisión. Y todas las transacciones que tocan esa regla deben usar el mismo nivel.

**2. Bloquear algo común.** Antes de comprobar, las dos bloquean la misma fila. La segunda espera, y cuando sigue ya ve el cambio de la primera:

```sql
BEGIN;
SELECT 1 FROM teams WHERE id = 5 FOR UPDATE;
-- ahora comprueba y modifica
COMMIT;
```

`FOR UPDATE` bloquea hasta el final de la transacción. Funciona si **todo** el código que toca esa regla bloquea la misma fila. Bloquear solo las filas que has contado no siempre basta: no impide que alguien **añada** una nueva.

**¿Cuál?** Bloquear es fácil de razonar cuando hay un «padre» claro. `SERIALIZABLE` cubre reglas que no lo tienen, a cambio de repetir. Antes que ninguna de las dos, mira si la regla cabe en un `UNIQUE`: no necesita nada más.

## Error típico

Intentar escribir la regla en un `CHECK` con una función que consulta otras filas. PostgreSQL solo evalúa un `CHECK` sobre la fila que cambia y no protege frente a otra transacción.

Las IA suelen añadir `SERIALIZABLE` sin código para repetir. En las pruebas, con un usuario, no falla nunca. En producción, el usuario recibe un error 500 por algo que se arregla solo al segundo intento.

## Fuentes

- [PostgreSQL: Transaction Isolation](https://www.postgresql.org/docs/18/transaction-iso.html)
- [PostgreSQL: Data Consistency Checks at the Application Level](https://www.postgresql.org/docs/18/applevel-consistency.html)
- [PostgreSQL: Serialization Failure Handling](https://www.postgresql.org/docs/18/mvcc-serialization-failure-handling.html)
