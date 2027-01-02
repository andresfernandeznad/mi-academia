---
id: crecer-con-la-gente
title: "Crecer cuando llega la gente"
minutes: 9
sources:
  - https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/
  - https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/
---
## Por qué importa

La clase del jueves empieza a las ocho. A las ocho y un minuto hay veinte veces más gente. Tener siempre veinte copias cuesta una fortuna. Tener dos es caerse cada jueves.

## Idea central

Un **HorizontalPodAutoscaler** (HPA) cambia el número de copias según una medida:

```yaml
kind: HorizontalPodAutoscaler
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: recipes }
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }
```

**La cuenta es una regla de tres,** cada quince segundos:

```text
copias = techo( copias_ahora × medida_ahora / medida_deseada )
2 copias al 150 %, y quiero 60 %  →  techo(2 × 150 / 60) = 5
```

El tanto por ciento es **sobre lo que pide** (`requests`), no sobre la máquina. De ahí dos consecuencias: sin `requests` de CPU no funciona, y cambiarlos cambia cuándo crece.

**Necesita quien mida.** Los clústeres traen o no traen `metrics-server`. Sin él, `kubectl get hpa` enseña `<unknown>` y no crece nunca. Sin errores ni avisos.

**Crecer no es instantáneo.** Suma: medir, decidir, encontrar sitio, arrancar y estar listo. Con Java, cerca de un minuto. Si además hace falta una máquina nueva, varios. Para un pico que llega de golpe hay tres ayudas: un mínimo con margen, empezar a crecer antes (60 % y no 90 %), y, si sabes la hora, subir el mínimo un rato antes.

**Encoger va despacio a propósito.** Espera cinco minutos de calma para no subir y bajar sin parar.

**No escribas `replicas` en el Deployment si hay un HPA.** Cada `apply` lo devolvería a ese número en mitad del pico.

**El techo no lo pone el HPA.** Ocho copias con diez conexiones cada una son ochenta para la base de datos. Si admite cien, nueve copias más un despliegue la tumban. A veces lo lento es la base de datos, y crecer solo añade gente a la misma cola.

**¿CPU, u otra cosa?** La CPU vale cuando el trabajo es calcular. Un programa que espera a otro servicio está lento con la CPU al 5 %: ahí interesan las peticiones en curso o la longitud de la cola.

## Error típico

Poner memoria como medida en Java. El montón crece y no se devuelve: sube copias y no las baja nunca.

Una IA pone `maxReplicas: 50` porque «así escala». Multiplica por el pool de conexiones y por el precio antes de aceptarlo.

## Fuentes

- [Kubernetes: crecer en copias](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)
- [Kubernetes: un ejemplo paso a paso](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/)
