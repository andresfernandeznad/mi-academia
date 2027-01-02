---
id: paginacion
title: "Paginación y filtros"
minutes: 8
sources:
  - https://opensource.zalando.com/restful-api-guidelines/
  - https://www.postgresql.org/docs/current/queries-limit.html
  - https://www.postgresql.org/docs/current/functions-comparisons.html
---
## Por qué importa

`GET /tickets` funcionaba con 200 tickets. Con 300.000 tarda veinte segundos y tumba el móvil. Paginar después rompe a los clientes que ya esperan la lista entera, así que conviene hacerlo desde el primer día.

## Idea central

Hay dos formas principales:

| | Por posición (`offset`) | Por cursor |
| --- | --- | --- |
| Petición | `?limit=20&offset=40` | `?limit=20&cursor=abc` |
| Saltar a la página 7 | Sí | No |
| Páginas profundas | Lentas: la base de datos calcula las filas que descarta | Rápidas con un índice adecuado |
| Si entran datos mientras navegas | Se repiten o se pierden filas | Estable |

El **cursor** codifica el último elemento visto. La consulta sigue desde ahí:

```sql
SELECT * FROM ticket
WHERE (created_at, id) < (:createdAt, :id)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

El `id` está para **desempatar**: si dos tickets comparten fecha, sin él el orden no es único y puedes saltarte uno.

Reglas prácticas:

- Pon un **límite máximo** en el servidor, pida lo que pida el cliente.
- Devuelve el enlace a la página siguiente, en el cuerpo o en la cabecera `Link` con `rel="next"`.
- Trata el cursor como **opaco**: el cliente lo copia, no lo interpreta.
- No calcules el total si nadie lo necesita. Contar cientos de miles de filas en cada petición cuesta.

## Error típico

Ordenar por un campo que se repite, como la fecha o la prioridad, sin desempate. La base de datos no garantiza el orden entre iguales y cada página puede traer una mezcla distinta.

Las IA proponen casi siempre `Pageable` con `Page<T>` porque es lo más común en Spring Data. `Page` incluye el total, así que suele lanzar una consulta `COUNT` adicional. Para un listado con «cargar más» no la necesitas.

## Fuentes

- [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/)
- [PostgreSQL: LIMIT and OFFSET](https://www.postgresql.org/docs/current/queries-limit.html)
- [PostgreSQL: comparar filas enteras, como `(a, b) < (x, y)`](https://www.postgresql.org/docs/current/functions-comparisons.html)
