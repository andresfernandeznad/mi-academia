---
id: un-pipeline-en-rojo
title: "Un pipeline en rojo"
minutes: 7
sources:
  - https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs
  - https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging
---
## Por qué importa

«En mi ordenador pasa». Es verdad, y no ayuda. La máquina del pipeline es distinta de la tuya, y la pregunta útil es **en qué**.

## Idea central

**1. Encuentra el primer fallo.** Abre el trabajo en rojo y el paso en rojo. El mensaje del final, `Process completed with exit code 1`, no dice nada: sube hasta el primer error. Mira también cuál fue el último commit en verde: el cambio está entre los dos.

**2. Clasifica.** Casi todo cae en uno de estos grupos:

| Pista | Causa probable |
| --- | --- |
| `No such file or directory`, y en tu ordenador está | No está en Git, o cambian las mayúsculas: Linux distingue `Cine.java` de `cine.java` |
| `Permission denied` al ejecutar un script | Falta el permiso de ejecución en Git: `git update-index --chmod=+x script.sh` |
| `denied` o `403` al publicar | `permissions` del trabajo |
| Una variable vacía | El secreto no existe ahí. En las propuestas desde otra copia del repositorio no los hay |
| Falla a veces | Un test que depende del tiempo, del orden o de la red |
| Fallan fechas u horas | La máquina está en UTC |
| Hoy falla sin que nadie tocara nada | Cambió algo de fuera: una etiqueta sin clavar, una versión abierta, una web caída |
| Se corta a los minutos justos | `timeout-minutes`, o algo esperando a que alguien escriba |

**3. Repítelo en tu ordenador como lo hace él:** repositorio recién clonado en otra carpeta, las mismas versiones, las mismas órdenes. Un clon limpio descubre en un minuto lo que se te olvidó subir. Si la diferencia es el sistema, hazlo en un contenedor.

**4. Si solo falla allí,** saca más información: imprime versiones, `pwd`, `ls`; guarda los informes de los tests con `actions/upload-artifact` y `if: always()`, o vuelve a ejecutarlo con el registro detallado.

**5. Arregla la causa y deja la red puesta.** Si era una versión sin clavar, clávala. Si fue una mayúscula, no hay más que hacer.

**Volver a ejecutar sin cambiar nada** solo tiene sentido si crees que fue algo de fuera. Si al segundo intento pasa, no está arreglado: apúntalo.

## Error típico

Subir quince commits seguidos llamados «fix ci», probando suerte. Cada intento son cinco minutos. Con un clon limpio, son segundos.

A una IA le pasa lo mismo, pero más deprisa. Si le das solo la última línea, probará a borrar la caché, a subir versiones o a saltarse el test. Dale el primer error y el último commit en verde, y pídele la causa antes del cambio.

## Fuentes

- [GitHub: leer los logs de una ejecución](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs)
- [GitHub: el registro detallado](https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging)
