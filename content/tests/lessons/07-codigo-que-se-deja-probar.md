---
id: codigo-que-se-deja-probar
title: "Código que se deja probar"
minutes: 9
sources:
  - https://martinfowler.com/bliki/TestDrivenDevelopment.html
  - https://martinfowler.com/articles/practical-test-pyramid.html
---
## Por qué importa

Quieres probar cuánto cuesta guardar una bici sin recoger. El cálculo está dentro de un método que lee la base de datos, mira la hora, calcula y manda un correo. Para comprobar una multiplicación necesitas un servidor de correo. No es que probar sea difícil: es que ese método hace cuatro cosas.

## Idea central

**Lo que cuesta probar suele estar mal repartido.** El test es el primer cliente de tu código, y se queja antes que nadie.

El cambio que más rinde es separar **decidir** de **hacer**:

```java
// Antes: para probar la cuenta hacen falta la base de datos, el reloj y el correo
void chargeStorage(long id) {
  Repair repair = repairs.find(id).orElseThrow();
  long days = DAYS.between(repair.readyAt(), Instant.now());
  if (days > 7) mail.send(repair.email(), "Debes " + (days - 7) * 100 + " céntimos");
}
```

```java
// Después: la cuenta es una función, con datos que entran y un resultado que sale
static int storageCents(Instant ready, Instant now) { … }

void chargeStorage(long id) {
  Repair repair = repairs.find(id).orElseThrow();
  int cents = storageCents(repair.readyAt(), clock.instant());
  if (cents > 0) mail.send(repair.email(), "Debes " + cents + " céntimos");
}
```

La función se prueba con una tabla de quince casos, sin un solo doble. Al método que queda le bastan uno o dos tests: casi no decide nada.

Señales de que falta separar: necesitas muchos dobles, quieres probar un método privado o repites la misma preparación larga en cada test.

**El test primero (TDD).** Un ciclo corto:

1. escribes un test pequeño de algo que aún no existe y lo ves **fallar**;
2. escribes lo mínimo para que pase;
3. mejoras el código, con los tests en verde.

Te obliga a pensar cómo se usará antes de cómo se hace, y garantiza que has visto fallar cada test. No es obligatorio para todo: cuando exploras algo que no sabes si funcionará, prueba primero y escribe los tests cuando te quedes con ello.

Cuando el código ya existe y nadie lo probó, el camino es otro: lo verás en la lección 21.

## Error típico

Abrir el código para el test: métodos públicos que solo usa él, o un `if (testing)`. Si no puedes comprobarlo desde fuera, separa una pieza con su nombre.

Una IA que arregla un fallo suele cambiar el código y el test a la vez, para que coincidan. En un arreglo, el test va antes y **no se toca** mientras cambias el código.

## Fuentes

- [Martin Fowler: desarrollo guiado por tests](https://martinfowler.com/bliki/TestDrivenDevelopment.html)
- [Ham Vocke: la pirámide en la práctica](https://martinfowler.com/articles/practical-test-pyramid.html)
