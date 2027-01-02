---
id: tipos-de-datos
title: "Tipos de datos y NULL"
minutes: 9
sources:
  - https://www.postgresql.org/docs/18/datatype-datetime.html
  - https://www.postgresql.org/docs/18/datatype-character.html
  - https://www.postgresql.org/docs/18/datatype-numeric.html
---
## Por qué importa

El informe de octubre da una cifra en el portátil y otra en el servidor. Nadie ha tocado la consulta. Las fechas se guardaron sin zona horaria, y cada máquina entiende una hora distinta.

## Idea central

El tipo de una columna decide qué cabe, cómo se compara y cuánto ocupa. Para una aplicación de gestión, pocos bastan:

| Dato | Tipo | Por qué |
| --- | --- | --- |
| Texto | `text` | En PostgreSQL rinde igual que `varchar(n)` |
| Instante en que pasó algo | `timestamptz` | Es un momento único en el mundo |
| Día sin hora (un festivo) | `date` | No depende de la zona |
| Dinero | `numeric(10,2)` | Exacto; `float8` da 0,1 + 0,2 = 0,30000000000000004 |
| Identificador no adivinable | `uuid` | Valida el formato, a diferencia de `text` |

**`timestamptz` no guarda la zona.** Convierte lo que recibe a UTC y lo muestra en la zona de la sesión. En Java es un `Instant`. En cambio, `timestamp` a secas guarda «las 02:30» sin decir dónde, y en España esa hora ocurre dos veces la noche en que se atrasa el reloj.

**`NULL` significa «no se sabe»**, no «vacío» ni «cero». Por eso comparar con `NULL` no da verdadero ni falso, sino `NULL`:

```sql
SELECT NULL = NULL;   -- NULL
SELECT 1 <> NULL;     -- NULL
SELECT NULL IS NULL;  -- true
```

`WHERE` solo deja pasar lo que es verdadero. Así que `WHERE technician_id <> 7` **no** devuelve las visitas sin técnico. Si las quieres, escribe `technician_id IS DISTINCT FROM 7`.

**Listas cerradas,** como un estado: `text` con una regla `CHECK` (lección siguiente) se cambia fácilmente. Un tipo `ENUM` ocupa menos, pero quitarle un valor obliga a crear otro tipo.

## Error típico

Filtrar un mes con `created_at BETWEEN '2026-10-01' AND '2026-10-31'`. El segundo límite es el 31 a las 00:00, y se pierde el último día entero. Usa un intervalo medio abierto: `>= '2026-10-01' AND < '2026-11-01'`.

Las IA suelen proponer `timestamp` y `varchar(255)` por costumbre de otras bases de datos. El 255 no tiene ningún motivo en PostgreSQL. Si hay un límite de negocio, pon ese.

## Fuentes

- [PostgreSQL: Date/Time Types](https://www.postgresql.org/docs/18/datatype-datetime.html)
- [PostgreSQL: Character Types](https://www.postgresql.org/docs/18/datatype-character.html)
- [PostgreSQL: Numeric Types](https://www.postgresql.org/docs/18/datatype-numeric.html)
