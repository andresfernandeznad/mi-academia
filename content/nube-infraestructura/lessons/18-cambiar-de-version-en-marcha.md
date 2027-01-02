---
id: cambiar-de-version-en-marcha
title: "Cambiar de versión sin que se note"
minutes: 9
sources:
  - https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
  - https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
---
## Por qué importa

Kubernetes cambia las copias de una en una. Aun así, en cada despliegue de las recetas se pierden unas decenas de peticiones. Son pocas, nadie sabe cuáles, y una fue el pago de alguien.

## Idea central

Al cambiar el molde, el Deployment crea copias nuevas y va quitando viejas. Cuántas a la vez lo dices tú:

```yaml
strategy:
  rollingUpdate:
    maxUnavailable: 0     # nunca menos de las que pedí
    maxSurge: 1           # puede haber una de más mientras cambia
```

**Una nueva cuenta cuando está lista.** Sin `readinessProbe`, está «lista» en cuanto arranca el proceso: recibe gente mientras Spring todavía se despierta. Ese es el primer sitio por el que se pierden peticiones.

**El segundo es la despedida.** Cuando se quita un pod pasan dos cosas **a la vez**, y nadie las coordina:

- Al programa le llega `SIGTERM` y empieza a cerrarse.
- Se avisa a todos los nodos de que no manden más gente. Tarda un poco en llegar.

Durante ese poco, siguen llegando peticiones a un programa que ya no escucha: `connection refused`. Se arregla esperando antes de cerrar:

```yaml
lifecycle:
  preStop:
    sleep: { seconds: 5 }
```

Kubernetes espera esos cinco segundos **antes** de mandar `SIGTERM`. El programa sigue atendiendo mientras la noticia corre. Después, su cierre ordenado termina lo que tenía a medias, como en 2.3.

Todo tiene que caber en `terminationGracePeriodSeconds`, que son 30 si no dices nada: la espera más lo que tarde en cerrar. Lo que no quepa se corta.

**Una versión rota no llega a nadie,** si las sondas son sinceras y `maxUnavailable` es 0. La copia nueva nunca está lista, las viejas siguen atendiendo y el cambio se queda a medias. No hay caída, pero tampoco aviso: por eso el pipeline espera a `kubectl rollout status --timeout=3m` y falla si no acaba.

**Volver atrás:**

```text
kubectl rollout undo deploy/recipes
```

Es lo rápido. Después hay que arreglar también Git, o el próximo despliegue traerá otra vez la versión mala. Y la base de datos no vuelve: siguen valiendo las reglas de 2.3.

**Pruébalo con gente.** Una carga suave, desde dentro del clúster, mientras cambias. Si no cuentas las peticiones perdidas, no sabes si se pierden.

## Error típico

Comprobar el despliegue recargando el navegador. Veinte peticiones por segundo y un segundo malo son veinte errores que no verás.

Una IA resuelve la despedida subiendo `terminationGracePeriodSeconds`. Da más tiempo para cerrar, pero no evita que lleguen peticiones a quien ya ha cerrado.

## Fuentes

- [Kubernetes: cambiar un Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Kubernetes: cómo termina un pod](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)
