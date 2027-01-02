---
id: la-piramide
title: "La pirámide"
minutes: 8
sources:
  - https://martinfowler.com/bliki/TestPyramid.html
  - https://martinfowler.com/articles/practical-test-pyramid.html
---
## Por qué importa

El taller tiene 300 tests. Todos abren un navegador, entran, crean un cliente y pinchan. Tardan 50 minutos. Cada mañana fallan cuatro, nunca los mismos. El equipo ha aprendido a darle a «repetir» hasta que sale verde: ya no son tests, son un trámite.

## Idea central

Un test puede abarcar mucho o poco, y eso lo decide casi todo:

| Nivel | Qué ejecuta | Tarda | Qué encuentra |
| --- | --- | --- | --- |
| **Unidad** | Una clase o unas pocas, sin red ni disco | Milisegundos | Reglas mal escritas |
| **Integración** | Tu código con **una** pieza de verdad: la base de datos, el JSON | Décimas o segundos | Que dos piezas se entienden mal |
| **Extremo a extremo** | Todo montado, desde la pantalla | Varios segundos | Que algo no está conectado |

Cuanto más arriba, más se parece a la realidad, y también es más lento, más frágil y más vago al fallar: «no aparece el total» puede ser la regla, el SQL, el JSON o la pantalla.

La **pirámide** es la proporción que sale de ahí: **muchos abajo, algunos en medio, muy pocos arriba**. No es una ley con porcentajes. Es la respuesta a «¿cuál es el nivel más barato que encontraría este fallo?».

Con la regla de los 7 días:

- que con 8 días cueste 5 € se prueba **abajo**, con doce casos en un instante;
- que la consulta encuentre las bicis sin recoger se prueba **en medio**, con la base de datos;
- que el botón «Entregar» entregue de verdad se prueba **arriba**, con un solo viaje.

Lo que no se hace es repetir los doce casos de la regla desde el navegador.

**Cada nivel ve lo que los otros no pueden.** Una suite de mil tests de unidad en verde no sabe que la pantalla llama a una dirección que no existe. Y el viaje completo no sabe que el 31 de diciembre se cobra mal.

**Hay otras formas.** En una aplicación que casi no tiene reglas y solo mueve datos, lo que más falla son las uniones, y compensa engordar el medio. La forma importa menos que esto: que la suite sea **rápida, fiable y clara al fallar**.

Una costumbre que funciona: cuando un fallo llega a producción, escribe el test que lo habría encontrado, **en el nivel más bajo posible**, míralo fallar y después arréglalo.

## Error típico

La pirámide del revés: como el código mezcla la regla con la base de datos y la web, solo se puede probar entero. El problema no son los tests, es que la regla no está en ningún sitio propio.

Una IA a la que pides «añade tests» suele elegir el nivel que ve en el ejemplo más cercano. Si el fichero de al lado arranca Spring entero para sumar dos números, hará lo mismo. Di tú el nivel.

## Fuentes

- [Martin Fowler: la pirámide](https://martinfowler.com/bliki/TestPyramid.html)
- [Ham Vocke: la pirámide en la práctica](https://martinfowler.com/articles/practical-test-pyramid.html)
