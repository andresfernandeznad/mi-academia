---
id: trampas-transactional
title: "Cuando @Transactional no hace nada"
minutes: 8
sources:
  - https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html
  - https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html
  - https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html
---
## Por qué importa

La anotación está puesta, el código compila y los tests pasan. En producción aparece una visita cerrada sin piezas. `@Transactional` no avisa cuando no se aplica, así que tienes que reconocer los casos leyendo.

## Idea central

Casi todo se deduce de una idea: **la transacción la abre el proxy, no tu método**. Si la llamada no pasa por el proxy, no hay transacción.

```java
@Service
class ImportService {

    public void importAll(List<Row> rows) {
        for (Row row : rows) importOne(row);   // this.importOne: no proxy
    }

    @Transactional
    public void importOne(Row row) { … }
}
```

Quien llama a `importAll` entra por el proxy, pero ese método no está anotado. Desde dentro, `importOne` se llama sobre `this`, el objeto real. La anotación no se ejecuta. Se arregla moviendo `importOne` a **otro bean**, o anotando `importAll` si quieres que todo el fichero sea una sola operación.

| Situación | Qué pasa |
| --- | --- |
| Llamas a otro método de la misma clase | Su `@Transactional` se ignora |
| El método es `private` o `final`, o creas el objeto con `new` | No hay proxy que valga |
| Sale una excepción **comprobada** (`extends Exception`) | Se **confirma** lo hecho. Cámbialo con `rollbackFor`, o usa excepciones no comprobadas |
| Capturas la excepción dentro | Se confirma lo hecho |
| Lanzas trabajo a otro hilo | Ese hilo no está en tu transacción |

**Transacciones dentro de otras.** Por defecto (`REQUIRED`), un método transaccional llamado desde otro se une a la que ya hay. Es lo que quieres casi siempre: todo o nada.

Eso explica un error desconcertante, `UnexpectedRollbackException`. El método de dentro falla y **marca** la transacción para deshacerse; el de fuera captura la excepción y sigue. Al confirmar, Spring avisa de que ya no se puede.

**Cómo comprobarlo.** Con `logging.level.org.springframework.orm.jpa=DEBUG` verás en el log cada transacción que se abre, se confirma o se deshace.

## Error típico

Añadir `REQUIRES_NEW` para que «no falle lo de fuera». Abre otra transacción, con **otra conexión**, y lo que confirma se queda aunque lo principal se deshaga: una nota de «visita cerrada» de una visita que sigue abierta. Además, cada petición necesita dos conexiones del grupo, y con carga pueden bloquearse todas esperando la segunda.

Es un arreglo que una IA propone a menudo ante `UnexpectedRollbackException`. Antes, pregunta si de verdad quieres guardar una parte sin la otra.

## Fuentes

- [Spring Framework: Using @Transactional](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)
- [Spring Framework: Rolling Back](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html)
- [Spring Framework: Transaction Propagation](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html)
