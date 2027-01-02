---
id: codigo-sin-tests
title: "Cambiar código que nadie probó"
minutes: 10
sources:
  - https://martinfowler.com/bliki/LegacySeam.html
  - https://martinfowler.com/articles/practical-test-pyramid.html
outside:
  open: "El editor, con el código del ejercicio, y un fichero de texto vacío."
  how: "Elige una clase sin tests. Apunta qué recibe, qué devuelve y de qué depende: reloj, base de datos, red. Marca por dónde podrías cambiar cada dependencia desde un test sin tocar la regla."
  learn: "A encontrar por dónde empezar en un programa que no escribiste."
  project: true
---
## Por qué importa

Te piden un cambio en la factura del taller: 300 líneas, seis años, ningún test y nadie que la escribiera. Si la tocas a ciegas, rompes algo. Si pides tres meses para reescribirla, no te los dan. Es la situación más normal en un trabajo.

## Idea central

No hace falta probarlo todo. Hace falta probar **lo que vas a tocar**, antes de tocarlo.

**1. Busca por dónde entrar.** ¿Qué puedes llamar desde un test y qué puedes ver que sale? Empieza por fuera aunque sea grueso: una petición a la API con PostgreSQL de verdad prueba mucho código sin cambiar ni una línea.

**2. Averigua qué debería hacer.** Hay tres fuentes, de mejor a peor: la regla escrita, alguien que la use cada día y lo que hace hoy.

**3. Escribe tests, de una de estas dos clases:**

| | Dice | Cuándo |
| --- | --- | --- |
| **De la regla** | «Debe costar 36 €» | Sabes lo que tiene que hacer |
| **De caracterización** | «Hoy cuesta 36,01 €» | No lo sabes, y no quieres cambiarlo sin querer |

El segundo se escribe al revés: pones un resultado cualquiera, lo ejecutas, y el fallo te dice el que da. Lo copias y le pones un nombre honrado, `todayRoundsUpEachLine`. **No afirma que esté bien.** Avisa si cambia.

**4. Un test de la regla en rojo es un hallazgo.** Puede que el código lleve años mal, o que la regla que te contaron no sea la que se aplica. **Pregunta antes de arreglarlo**: quizá alguien ya lo corrige a mano cada mes, y tu arreglo lo descuadra.

**5. Ahora sí, el cambio.** En dos pasos que no se mezclan, cada uno con su *commit*: primero **colocar** el código para que el cambio sea fácil, sin que cambie ningún resultado; luego **cambiarlo**, con su test nuevo en rojo por delante.

**Cuando una dependencia estorba,** hace falta una **costura**: un sitio por donde cambiar el comportamiento sin editar lo de alrededor. La más barata en Java es añadir un constructor que la reciba y dejar el antiguo:

```java
class Invoice {
  private final Clock clock;

  Invoice() { this(Clock.systemDefaultZone()); } // Lo que ya usaba todo el mundo
  Invoice(Clock clock) { this.clock = clock; }   // La costura
}
```

Ningún sitio que ya creaba una `Invoice` se entera, y el test decide la hora.

**¿Hasta dónde?** Hasta que te atrevas a hacer el cambio. El resto del programa sigue sin tests, y no pasa nada: la próxima vez que alguien toque otra parte, probará esa.

## Error típico

Aprovechar para limpiar lo de alrededor en el mismo cambio. Si algo se rompe, nadie sabe si fue la limpieza o la novedad, y la revisión es imposible.

Una IA genera en un minuto cincuenta tests de caracterización y los llama «tests de la regla». Se lleva por delante la diferencia: los fallos de hoy quedan escritos como si fueran lo correcto. Sepáralos tú, por el nombre.

## Fuentes

- [Martin Fowler: costuras en código heredado](https://martinfowler.com/bliki/LegacySeam.html)
- [Ham Vocke: la pirámide en la práctica](https://martinfowler.com/articles/practical-test-pyramid.html)
