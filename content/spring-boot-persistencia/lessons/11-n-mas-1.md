---
id: n-mas-1
title: "N+1: una consulta que se convierte en cien"
minutes: 10
sources:
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Tuning.adoc
  - https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
  - https://docs.spring.io/spring-boot/reference/data/sql.html
---
## Por qué importa

La pantalla de visitas tarda 20 ms en tu portátil y dos segundos en producción. No hay ninguna consulta lenta: hay 101 rápidas. En tu base de datos de prueba hay tres visitas, así que no lo ves venir.

## Idea central

```java
List<Visit> planned = visits.findByStatusOrderByStartsAt(PLANNED);   // 1 query
return planned.stream().map(VisitResponse::of).toList();             // + 1 per technician
```

`VisitResponse.of` pide el correo del técnico, que es `LAZY`. Cada técnico distinto lanza su consulta: una para la lista y N para el resto. Con la base de datos en otra máquina, a 2 ms por viaje, cien son 200 ms aunque cada una sea instantánea.

**Verlo.** No adivines, mira el SQL:

```properties
logging.level.org.hibernate.SQL=DEBUG
```

Haz una petición y cuenta los `select`. Después, hazla con el doble de filas. Si el número de consultas **crece con las filas**, es un N+1.

**Arreglarlo.** Di en esa consulta qué más necesitas:

- En JPQL, `select v from Visit v left join fetch v.technician where …`. `left`, para no perder las visitas sin técnico.
- En un método por nombre, `@EntityGraph(attributePaths = "technician")` encima.
- Si solo quieres unos campos, una proyección: trae las columnas justas y no hay relación que cargar.

La relación sigue siendo `LAZY` en la entidad. Cada caso de uso pide lo suyo.

**Open-in-view.** Spring Boot mantiene abierto el contexto de persistencia hasta que termina la respuesta. Así, un `LAZY` olvidado en el controlador funciona… lanzando consultas fuera de tu servicio, donde nadie las espera, y reteniendo la conexión más tiempo. Desactívalo desde el primer día:

```properties
spring.jpa.open-in-view=false
```

Ahora, ese descuido falla con `LazyInitializationException`. Es buena noticia: te dice qué consulta está incompleta.

## Error típico

Cambiar la relación a `EAGER` para que no falle. En una lista, Hibernate ejecuta tu consulta y luego **otra por cada técnico** que le falta. El N+1 sigue ahí, y ahora también en los sitios que no usaban al técnico.

Ante `LazyInitializationException`, una IA suele proponer eso, `open-in-view=true` o `enable_lazy_load_no_trans`. Los tres esconden el aviso. El arreglo está en la consulta.

## Fuentes

- [Hibernate: Tuning, «Association fetching»](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Tuning.adoc)
- [Spring Data JPA: JPA Query Methods](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html)
- [Spring Boot: SQL Databases, «Open EntityManager in View»](https://docs.spring.io/spring-boot/reference/data/sql.html)
