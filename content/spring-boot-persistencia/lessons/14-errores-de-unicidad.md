---
id: errores-de-unicidad
title: "Cuando UNIQUE dice que no"
minutes: 10
sources:
  - https://docs.spring.io/spring-framework/reference/data-access/dao.html
  - https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/dao/DataIntegrityViolationException.html
  - https://www.postgresql.org/docs/18/sql-insert.html
---
## Por qué importa

Un proveedor avisa por HTTP de cada envío de piezas y, si no recibe respuesta, repite el aviso. A veces llegan los dos a la vez, a servidores distintos. Si cada uno suma las piezas al almacén, el recuento sale doble. `UNIQUE` es el único árbitro común.

## Idea central

Hay dos formas de trabajar con una restricción `UNIQUE`.

**1. Intentarlo y traducir el error.** Sirve cuando el duplicado es un error de quien llama: dos técnicos con el mismo correo.

Spring convierte el 23505 de PostgreSQL en `DataIntegrityViolationException`, sea cual sea la base de datos. Tradúcela a `409` en tu `@RestControllerAdvice`. También cubre claves foráneas y `CHECK`, así que mira qué restricción falló antes de decir «ya existe».

**2. Preguntar y reservar en una sola orden.** Sirve cuando el duplicado es normal y quieres seguir trabajando:

```java
@Transactional
public void receive(String deliveryId, int pieces) {
    int added = jdbc.sql("""
            INSERT INTO deliveries (id) VALUES (:id)
            ON CONFLICT DO NOTHING
            """).param("id", deliveryId).update();
    if (added == 0) return;      // someone already did it
    stock.add(pieces);
}
```

`update()` dice cuántas filas entraron: 1 si eres el primero, 0 si ya estaba. No hay excepción ni hueco entre mirar y guardar.

**Qué pasa si llegan a la vez.** El segundo `INSERT` **espera** a que termine la primera transacción. Si esta confirma, el segundo recibe 0. Si se deshace, entra como si fuera el primero. Por eso la reserva y el trabajo van en la **misma transacción**: si el trabajo falla, la reserva también desaparece y el reintento funciona.

Después de ese 0 puedes leer lo que dejó guardado el primero, porque ya está confirmado. Si quien repite espera la misma respuesta que la primera vez, tendrás que haberla guardado con la reserva.

## Error típico

Capturar la excepción y seguir dentro de la misma transacción:

- Tras un error, PostgreSQL rechaza todo lo demás con «current transaction is aborted» (25P02).
- Spring ya la ha marcado para deshacer: al salir, `UnexpectedRollbackException`.
- Con un identificador UUID ni siquiera llegas al `catch`: `save` no inserta hasta el flush, y el error sale después de tu `try`.

Es justo lo que suele escribir una IA: `try { save } catch { buscar el existente }`. Con `ON CONFLICT` no hay error del que recuperarse. Si prefieres la excepción, captúrala **fuera**, en quien llama al método transaccional.

## Fuentes

- [Spring Framework: DAO Support](https://docs.spring.io/spring-framework/reference/data-access/dao.html)
- [Spring Framework: DataIntegrityViolationException](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/dao/DataIntegrityViolationException.html)
- [PostgreSQL: INSERT](https://www.postgresql.org/docs/18/sql-insert.html)
