---
id: datos-de-prueba
title: "Los datos de cada test"
minutes: 8
sources:
  - https://martinfowler.com/bliki/ObjectMother.html
  - https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html
---
## Por qué importa

El taller tiene un `datos-de-prueba.sql` con 40 clientes que usan todos los tests. Alguien añade uno para probar otra cosa y se rompen once. Nadie se atreve a tocarlo, y para entender un test hay que buscar quién es el cliente 17.

## Idea central

**Cada test crea lo que necesita y dice lo que importa.** Así se lee solo, se ejecuta solo y no molesta a nadie.

El problema es que crear de verdad es pesado: un cliente tiene diez campos y el test solo habla de uno. Se arregla con métodos pequeños que rellenan lo demás:

```java
private static Repair repair(String bike, LocalDate ready) {
  return new Repair(nextId(), bike, "600111222", ready, Status.READY);
}
```

Cuando hacen falta muchas combinaciones, un **constructor de datos** da valores razonables y deja cambiar solo lo relevante:

```java
aRepair().readyOn("2027-03-01").of(member).save();
```

La regla: **si un dato influye en el resultado, tiene que verse en el test**. Si el descuento depende de que sea socia, no lo escondas dentro de `aRepair()`: quien lea el test no entenderá de dónde sale el 10 %.

**Cuando la base de datos se comparte,** por ejemplo con toda la aplicación en marcha, no puedes contar con que esté vacía. Tres salidas:

| Estrategia | A favor | En contra |
| --- | --- | --- |
| Deshacer la transacción | Automático y rápido | Solo si el test y el código comparten transacción |
| Vaciar las tablas antes de cada test | Siempre sabes de dónde partes | No se pueden ejecutar dos a la vez |
| Datos únicos en cada ejecución | Van en paralelo y se repiten sin limpiar | Hay que buscar **lo tuyo**, no contar filas |

Con la tercera, el nombre lleva algo irrepetible y la comprobación mira solo ese:

```java
String bike = "Roja " + UUID.randomUUID();
…
assertThat(workshop.pending()).extracting(Repair::bike).contains(bike);
```

`hasSize(1)` fallaría en cuanto otro test dejara algo.

**Limpia antes, no después.** Si limpias al final y el test se rompe a la mitad, la basura se queda para el siguiente. Además, al fallar te interesa ver lo que había.

**Nada de datos reales.** Una copia de producción en los tests reparte nombres y teléfonos de personas por los ordenadores del equipo y por los registros de la integración continua. Invéntalos, y que se note: `@example.com` está reservado para eso.

## Error típico

Comprobar cosas que no dependen del test: «hay 41 clientes». Se rompe con cualquier cambio y no protege ninguna regla.

Una IA rellena todos los campos en cada test, con nombres plausibles. Quedan quince líneas de preparación y no se distingue cuál importa. Pídele que saque lo repetido a un método y deje a la vista lo que decide.

## Fuentes

- [Martin Fowler: objetos de ejemplo](https://martinfowler.com/bliki/ObjectMother.html)
- [Spring: transacciones en los tests](https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html)
