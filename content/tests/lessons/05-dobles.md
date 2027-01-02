---
id: dobles
title: "Dobles: actores de reparto"
minutes: 9
sources:
  - https://martinfowler.com/articles/mocksArentStubs.html
  - https://docs.spring.io/spring-framework/reference/testing/annotations/integration-spring/annotation-mockitobean.html
---
## Por qué importa

Quieres probar que, al terminar una reparación, se avisa al cliente. En los tests no se puede mandar un SMS a una persona real, ni esperar a que el proveedor conteste. Necesitas a alguien que haga de proveedor.

## Idea central

Un **doble** ocupa el sitio de una dependencia durante el test. Hay tres que se usan a diario:

| Doble | Qué hace | Para qué |
| --- | --- | --- |
| **Stub** | Responde lo que le has dicho | Poner a tu clase en una situación |
| **Mock** | Apunta qué le han pedido | Comprobar que pidió algo hacia fuera |
| **Fake** | Funciona de verdad, pero en pequeño | Un repositorio que guarda en un `Map` |

Con Mockito, el mismo objeto hace de los dos primeros:

```java
private final Repairs repairs = mock();
private final Messages messages = mock();

@Test
void tellsTheCustomerWhenItIsReady() {
  when(repairs.find(7)).thenReturn(Optional.of(new Repair(7, "600111222")));

  new Workshop(repairs, messages).finish(7);

  verify(messages).send("600111222", "Tu bici está lista");
}
```

`when` prepara (stub) y `verify` comprueba (mock). Con `verify(messages, never())` compruebas que **no** se avisó, que a veces es lo importante.

**Qué se comprueba con `verify`.** Lo que sale hacia fuera y se notaría si faltase: un mensaje, un cobro, algo que se guarda. Lo que tu clase **pregunta** no hace falta verificarlo: si no preguntó bien, el resultado ya saldrá mal.

**El peligro de los dobles:** dicen lo que tú crees que dice el de verdad. Si crees que `find` devuelve `null` cuando no hay nada, y en realidad devuelve un `Optional` vacío, tu test pasa y la aplicación falla. Un doble nunca te dirá que el SQL está mal.

De ahí dos reglas útiles:

1. **Dobles en los bordes, no en todas partes.** El proveedor de SMS, el reloj, lo que cobra. Un `Quote` o un `Repair` se crean de verdad: son datos, y crearlos no cuesta.
2. **Cada doble necesita otro test que compruebe al de verdad.** Si `Repairs` es un doble aquí, en otro sitio se prueba contra PostgreSQL.

En un test que arranca Spring, `@MockitoBean` cambia una pieza del contexto por un doble. Cada combinación distinta obliga a montar otro contexto, y eso cuesta segundos.

## Error típico

Un test con cinco dobles y seis `verify` en orden. Es el código escrito dos veces. Cambias una llamada por dentro, todo sigue funcionando y se rompen veinte tests.

Las IA abusan de esto: simulan hasta la clase que dicen probar. Pregúntate **qué código de verdad se está ejecutando**. Si la respuesta es «casi ninguno», el test solo comprueba a Mockito.

## Fuentes

- [Martin Fowler: mocks y stubs](https://martinfowler.com/articles/mocksArentStubs.html)
- [Spring: @MockitoBean](https://docs.spring.io/spring-framework/reference/testing/annotations/integration-spring/annotation-mockitobean.html)
