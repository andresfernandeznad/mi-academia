---
id: volver-atras
title: "Volver atrás"
minutes: 7
sources:
  - https://sre.google/sre-book/release-engineering/
  - https://martinfowler.com/articles/feature-toggles.html
---
## Por qué importa

Diez minutos después de publicar, las compras del cine fallan. Hay quien abre el editor y busca el fallo. Hay quien vuelve a la versión anterior y lo busca después, con la gente ya comprando. La diferencia son cuarenta minutos de taquilla cerrada.

## Idea central

**Lo primero es que deje de doler.** Entender la causa puede esperar; quien compra, no. Si el problema empezó con un despliegue, se deshace el despliegue, **aunque no sepas por qué falla**.

Para que sea una decisión de un minuto tiene que estar preparado:

- La imagen anterior sigue en el registro y sabes su nombre.
- Volver es **la misma operación que desplegar**, con otro nombre. Si es un procedimiento especial, fallará el día que haga falta.
- La base de datos admite las dos versiones (lección anterior).
- Alguien lo ha hecho alguna vez, sin prisa, un martes.

**¿Cuándo no se vuelve atrás?** Si la versión nueva ya ha guardado datos que la antigua no entiende, o si el fallo está en los datos y no en el código. Entonces se arregla hacia delante: un cambio pequeño, por el mismo pipeline, con sus tests. También cuando el arreglo es evidente y más rápido que volver, pero desconfía: casi siempre parece evidente.

**Apagar en lugar de volver.** Un **interruptor** (*feature flag*) es una condición que se cambia sin desplegar:

```java
if (flags.isOn("seat-map")) showMap(); else showList();
```

Sirve para estrenar algo para el 5 % de la gente, o para apagar lo nuevo y dejar el resto. Tiene un precio: son dos caminos que probar, y los interruptores viejos se acumulan. Cuando ya está para todo el mundo, **se borra**, con el camino antiguo.

**Revertir en Git.** `git revert <commit>` crea un commit que deshace otro. La historia queda entera y pasa por el pipeline como cualquier cambio. No uses `reset --hard` con `push --force` en `main`: borras el trabajo que otros ya tienen.

**Después:** escribe qué pasó y a qué versión se volvió. El despliegue bloqueado se vuelve a intentar cuando se entiende.

## Error típico

Creer que se puede volver porque «está la imagen anterior», sin haberlo probado. Lo que se descubre ese día: la migración borró una columna, la variable que usaba la versión vieja ya no está o nadie tiene permiso.

Una IA con acceso a producción propondrá un arreglo, porque es lo que sabe hacer. Pídele primero la orden para volver y qué se perdería al usarla. Y la ejecuta una persona.

## Fuentes

- [Google SRE: publicar versiones](https://sre.google/sre-book/release-engineering/)
- [Martin Fowler: interruptores de funciones](https://martinfowler.com/articles/feature-toggles.html)
