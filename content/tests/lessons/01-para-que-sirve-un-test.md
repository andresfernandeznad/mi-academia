---
id: para-que-sirve-un-test
title: "Para qué sirve un test"
minutes: 7
sources:
  - https://martinfowler.com/bliki/SelfTestingCode.html
  - https://martinfowler.com/bliki/TestCoverage.html
---
## Por qué importa

Un taller de bicicletas encarga un cambio pequeño: que las revisiones de los socios cuesten un 10 % menos. Se tarda una hora. Tres semanas después, alguien ve que los presupuestos con piezas salen sin IVA desde aquel día. Nadie los miró, porque nadie los había tocado.

## Idea central

Un test automático es un programa que usa tu programa y **falla si el resultado no es el que dijiste**. Comprobarlo a mano una vez también se puede. Lo que no se puede es hacerlo entero después de cada cambio, durante años.

Por eso su valor está en el futuro: **avisa cuando un cambio rompe algo que funcionaba**. A eso se le llama *regresión*.

Un test vale lo que te ahorra menos lo que te cuesta:

| Te da | Te cuesta |
| --- | --- |
| Saber en segundos que algo se ha roto | Escribirlo |
| Poder cambiar el código por dentro sin miedo | Esperar a que termine, cada vez |
| Un ejemplo ejecutable de cómo debe comportarse | Arreglarlo cuando falla sin motivo |

De ahí salen las cuatro cosas que se le piden a un buen test:

1. **Falla cuando el comportamiento está mal.** Si no, no sirve de nada.
2. **No falla cuando está bien,** aunque hayas reorganizado el código por dentro.
3. **Es rápido,** para que lo ejecutes a menudo.
4. **Cuando falla, dice qué pasa.** Sin abrir el depurador.

La primera es la que más se descuida, porque no se ve. Un test en verde puede estar en verde porque todo va bien o porque no comprueba nada. Por eso, **un test no está terminado hasta que lo has visto fallar**: rompe el código a propósito, ejecútalo y arréglalo.

**La cobertura** dice qué líneas se han ejecutado durante los tests. Sirve para encontrar lo que nadie ha mirado. No dice si alguien comprobó el resultado: con un 100 % se pueden escribir tests que no miran nada.

**¿Qué se prueba?** Lo que hace daño si se rompe: reglas con dinero, permisos, datos que se guardan, lo que ya falló una vez. Un método que solo devuelve un campo no lo necesita.

## Error típico

Escribir los tests al final, para cumplir. Se copia en el test lo que el código hace hoy, sea correcto o no, y el fallo queda protegido.

Una IA hace eso mismo muy deprisa: lee el código y escribe tests que lo confirman. Si la regla está mal escrita, el test dirá que está bien. Dale **la regla**, no solo el código, y comprueba que el test falla cuando debe.

## Fuentes

- [Martin Fowler: código que se prueba a sí mismo](https://martinfowler.com/bliki/SelfTestingCode.html)
- [Martin Fowler: cobertura](https://martinfowler.com/bliki/TestCoverage.html)
