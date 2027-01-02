---
id: jsonb
title: "jsonb: cuándo sí y cómo se consulta"
minutes: 8
sources:
  - https://www.postgresql.org/docs/18/datatype-json.html
  - https://www.postgresql.org/docs/18/functions-json.html
outside:
  open: "La guía del taller «La base de datos que dejó otro equipo», en tu ordenador."
  how: "Usa en el informe anual un dato que está dentro de «maq.extra», y prueba los casos en que falta."
  learn: "A consultar jsonb sin que la ausencia de una clave cambie el resultado."
  workshop: true
---
## Por qué importa

Cada aparato de la clínica guarda ajustes distintos: uno, la potencia; otro, el tipo de gel. Una columna por ajuste serían cien, casi todas vacías. En muchas bases que heredes habrá una columna `datos` o `extra` con un JSON dentro.

## Idea central

**`jsonb`** guarda un documento JSON ya analizado. Existe también `json`, que guarda el texto tal cual: usa `jsonb`.

**Sacar un valor:**

```sql
ajustes -> 'gel'            -- jsonb: "azul", con comillas
ajustes ->> 'gel'           -- text: azul
ajustes -> 'red' ->> 'ip'   -- dentro de otro objeto
(ajustes ->> 'potencia')::int > 500
```

`->>` siempre devuelve texto. Sin la conversión, `'90' > '500'` es verdadero, porque compara letra a letra. Y si en alguna fila hay `"alta"` en lugar de un número, la conversión falla para toda la consulta.

**Falta la clave o vale `null`: no es lo mismo.**

| `ajustes` | `ajustes ? 'gel'` | `ajustes -> 'gel'` | `ajustes ->> 'gel'` |
| --- | --- | --- | --- |
| `{"gel": "azul"}` | verdadero | `"azul"` | `azul` |
| `{"gel": null}` | verdadero | `null` de JSON | nulo de SQL |
| `{}` | falso | nulo de SQL | nulo de SQL |

El `null` de JSON **no** es nulo para SQL: `ajustes -> 'gel' IS NULL` es falso en la segunda fila. Con `->>` se tratan igual las dos últimas, que suele ser lo que quieres.

En `psql`, `?` funciona tal cual. Desde Java, no: JDBC lo toma por un parámetro y falla con «No value specified for parameter 1». Usa `jsonb_exists(ajustes, 'gel')`, que vale en los dos sitios, o `ajustes ->> 'gel' IS NULL` si te da igual que falte o que sea nulo.

**Buscar.** `@>` pregunta si el documento **contiene** otro:

```sql
SELECT num FROM aparato WHERE ajustes @> '{"gel": "azul"}';
```

Dos formas de que vaya rápido:

- `CREATE INDEX ON aparato USING gin (ajustes)`: sirve para `@>` y `?` sobre cualquier clave. Es grande.
- `CREATE INDEX ON aparato ((ajustes ->> 'serie'))`: un índice normal sobre una clave. La consulta tiene que usar **la misma expresión**. Los dobles paréntesis son obligatorios.

El GIN no ayuda a `ajustes ->> 'gel' = 'azul'`: para él hace falta `@>`.

**Cambiar una clave** sin tocar las demás: `ajustes || '{"gel": "verde"}'` la pone, y `ajustes - 'gel'` la quita. Por dentro se reescribe el documento entero.

**¿Columna o JSON?** Merece columna lo que **filtras, unes o sumas**, lo que tiene una regla y lo que tienen casi todas las filas. Va bien en `jsonb` lo que cambia de un tipo a otro, lo que llega de fuera y guardas tal cual, y lo que solo se enseña.

En un JSON, la base no protege nada: ni que exista la clave, ni su tipo, ni una clave foránea. Cada lectura tiene que contar con que falte. Si una clave se vuelve importante, se saca a una columna, con las fases de la lección de migrar en uso.

## Error típico

Meterlo todo en `jsonb` «para tener flexibilidad». Lo que te ahorras en migraciones lo pagas en cada consulta: seis meses después hay `tel`, `telefono` y `Teléfono`, y ninguna herramienta te avisa.

Las IA confunden `->` con `->>`: escriben `ajustes -> 'gel' = 'azul'`, que falla, porque compara un JSON con un texto que no lo es. Y dan por hecho que la clave existe siempre.

## Fuentes

- [PostgreSQL: tipos JSON](https://www.postgresql.org/docs/18/datatype-json.html)
- [PostgreSQL: funciones JSON](https://www.postgresql.org/docs/18/functions-json.html)
