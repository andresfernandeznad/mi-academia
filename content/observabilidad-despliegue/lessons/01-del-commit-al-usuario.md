---
id: del-commit-al-usuario
title: "Del commit al usuario"
minutes: 7
sources:
  - https://dora.dev/guides/dora-metrics/
  - https://12factor.net/build-release-run
---
## Por qué importa

Un cine estrena su venta de entradas por internet. El código está terminado desde el martes. El viernes por la noche sigue en el ordenador de quien lo escribió: nadie sabe qué versión hay publicada, ni cómo poner la nueva, ni qué hacer si falla. Hasta que alguien puede usarlo, un programa no vale nada.

## Idea central

Entre tu commit y quien lo usa hay un camino con cuatro paradas:

| Parada | Qué sale de ella |
| --- | --- |
| **Construir** | Una pieza cerrada que se puede ejecutar: un `.jar`, una imagen |
| **Publicar** | Esa pieza en un almacén, con un nombre que dice de qué commit sale |
| **Desplegar** | La pieza en marcha en un servidor, con la configuración de ese sitio |
| **Observar** | Saber si va bien, sin esperar a que alguien llame |

Tres reglas evitan la mayoría de los disgustos:

1. **Se construye una vez.** La pieza que pasó los tests es la misma que llega a producción. Si la vuelves a construir para cada sitio, pruebas una cosa y publicas otra.
2. **Lo que cambia de un sitio a otro va fuera:** direcciones, contraseñas, límites. El programa los lee al arrancar.
3. **Se puede volver atrás.** La versión anterior sigue en el almacén, lista.

Un **entorno** es una copia completa del sistema con su configuración y sus datos: tu ordenador, uno de pruebas, producción. Cuanto más se parezcan, menos sorpresas.

**Desplegar no es lo mismo que estrenar.** Puedes desplegar un cambio apagado y encenderlo otro día, para unos pocos. Así el momento técnico y el de negocio no tienen que coincidir.

**¿Cómo se sabe si un equipo publica bien?** Con unas medidas que se estudian desde hace años: cada cuánto despliega, cuánto tarda un commit en llegar, qué parte de los despliegues da problemas, cuánto se tarda en recuperarse y cuántos despliegues son solo para arreglar otro. Lo interesante es que van juntas: quien publica a menudo y en pequeño suele romper menos, porque cada cambio es fácil de entender y de deshacer.

## Error típico

Dejar el despliegue para el final, hacerlo a mano y juntar tres meses de cambios. Cuando falla, no se sabe cuál de los doscientos ha sido.

Una IA escribe un `deploy.sh` en segundos, y suele ser para un servidor imaginario: construye en la propia máquina, pisa la versión anterior y no comprueba si la nueva arranca. Pregúntale siempre lo mismo: **¿cómo se vuelve atrás?**

## Fuentes

- [DORA: las medidas de la entrega de software](https://dora.dev/guides/dora-metrics/)
- [The Twelve-Factor App: construir, publicar, ejecutar](https://12factor.net/build-release-run)
