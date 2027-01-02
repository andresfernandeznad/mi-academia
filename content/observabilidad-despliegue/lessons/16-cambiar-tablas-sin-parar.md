---
id: cambiar-tablas-sin-parar
title: "Cambiar las tablas sin parar"
minutes: 10
sources:
  - https://martinfowler.com/bliki/ParallelChange.html
  - https://www.postgresql.org/docs/18/sql-altertable.html
  - https://documentation.red-gate.com/fd/flyway-ignore-migration-patterns-setting-277579002.html
---
## Por qué importa

El cine guarda el nombre completo en una columna, `full_name`, y quiere `first_name` y `last_name`. Alguien escribe una migración que renombra y parte. Funciona en las pruebas. Al desplegar, durante los dos minutos en que conviven las versiones, la antigua busca una columna que ya no está y no se vende una entrada.

## Idea central

El código se cambia en un momento; los datos, no. Y volver atrás el código es fácil, pero los datos ya han cambiado. Por eso **cada migración tiene que servir a la versión que está en marcha y a la que llega**.

Un cambio que rompe se parte en tres, cada uno en su despliegue:

1. **Ampliar.** Se añade lo nuevo sin tocar lo viejo. La versión nueva **escribe en los dos sitios**.
2. **Trasladar.** Se rellenan las filas antiguas. Todo el mundo lee ya de lo nuevo.
3. **Recoger.** Cuando no queda ninguna versión que use lo viejo, se quita.

Entre el primero y el tercero puede pasar una semana. Ese rato es lo que te deja volver atrás.

**Lo que se olvida: las filas que escribe la versión antigua después de la migración.** No conoce las columnas nuevas, así que las deja vacías. Tres salidas:

- Que lo nuevo admita `NULL` y el código sepa qué hacer.
- Un valor por defecto, cuando tenga sentido.
- Un *trigger* que lo rellene al insertar:

```sql
create function members_split_name() returns trigger language plpgsql as $$
begin
  new.first_name := coalesce(new.first_name, split_part(new.full_name, ' ', 1));
  return new;
end $$;

create trigger members_split_name before insert on members
  for each row execute function members_split_name();
```

Este solo cubre las altas. Si la versión antigua también **modifica** el nombre, lo nuevo se queda atrás: entonces el *trigger* tiene que mirar también los `update`.

Un `not null` en una columna nueva sin valor por defecto impide insertar a la versión antigua. Va en el paso 3.

**Y los bloqueos.** `ALTER TABLE` pide la tabla para él solo. Añadir una columna es instantáneo, pero si hay una consulta larga en marcha, espera; y mientras espera, **todos los demás esperan detrás**. Pon un límite (`set lock_timeout = '3s'`) y vuelve a intentarlo. En tablas grandes, los índices se crean con `create index concurrently` y las filas se rellenan por tandas.

**Las reglas de Flyway:** una migración aplicada no se toca nunca; si estaba mal, se escribe otra. Si vuelves a la versión anterior del programa, Flyway ve una migración que no conoce, **posterior** a las suyas, y por defecto arranca igual. La base de datos no vuelve atrás: el programa, sí.

## Error típico

Probar la migración solo con la versión nueva. La prueba que importa es la otra: **la versión de antes, con la base de datos de después**. Arranca las dos contra la misma base y usa la antigua.

Una IA te dará el `RENAME COLUMN` en un solo paso, porque es lo que le has pedido. Dile que hay una versión en marcha que no puede fallar.

## Fuentes

- [Martin Fowler: cambio en paralelo](https://martinfowler.com/bliki/ParallelChange.html)
- [PostgreSQL: ALTER TABLE](https://www.postgresql.org/docs/18/sql-altertable.html)
- [Flyway: qué migraciones desconocidas acepta](https://documentation.red-gate.com/fd/flyway-ignore-migration-patterns-setting-277579002.html)
