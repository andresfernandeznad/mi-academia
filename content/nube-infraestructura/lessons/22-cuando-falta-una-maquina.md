---
id: cuando-falta-una-maquina
title: "Cuando falta una máquina"
minutes: 8
sources:
  - https://kubernetes.io/docs/concepts/workloads/pods/disruptions/
  - https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/
---
## Por qué importa

Tres copias de las recetas y tres máquinas. Se actualiza una, y la web se cae cuatro minutos. Las tres copias estaban en esa máquina: nadie había pedido otra cosa.

## Idea central

Las máquinas se van. A veces se estropean; casi siempre las quita alguien a propósito: una actualización, o el sistema que ahorra máquinas de noche. Se prepara con tres piezas.

**1. Repartir las copias.** Kubernetes lo intenta, sin prometerlo. Así se pide:

```yaml
topologySpreadConstraints:
  - maxSkew: 1                              # como mucho, una de diferencia
    topologyKey: kubernetes.io/hostname     # entre máquinas
    whenUnsatisfiable: ScheduleAnyway       # si no puedes, ponla igual
    labelSelector: { matchLabels: { app: recipes } }
```

Con `topology.kubernetes.io/zone` se reparte entre edificios. `DoNotSchedule` es más estricto: la copia se queda en `Pending` antes que romper el reparto.

Dos trampas que solo se ven al cambiar de versión:

- **Las copias viejas también cuentan.** Mientras conviven las dos versiones, las nuevas se reparten «bien» contando con las que se van a ir, y al final pueden quedar dos juntas. `matchLabelKeys: [pod-template-hash]` hace que solo se cuenten las de la misma versión.
- **Las máquinas donde no puedes entrar también cuentan,** como la que da órdenes o una que se está vaciando. Con `DoNotSchedule`, eso deja copias en `Pending`. `nodeTaintsPolicy: Honor` las deja fuera de la cuenta.

**2. Decir cuántas pueden faltar.** Un PodDisruptionBudget:

```yaml
kind: PodDisruptionBudget
spec:
  minAvailable: 1
  selector: { matchLabels: { app: recipes } }
```

Quien vacía una máquina pregunta antes de quitar cada pod. Si no se puede todavía, espera. **Solo vale para lo voluntario:** si la máquina se quema, no pregunta a nadie.

Cuidado con `minAvailable: 2` y dos copias: no se puede quitar ninguna nunca, y las actualizaciones del clúster se atascan. Quien lo lleva vendrá a preguntarte.

**3. Que quepan en otro sitio.** Si las máquinas que quedan no tienen hueco libre según los `requests`, las copias esperan en `Pending`.

**Vaciar una máquina,** que es lo que hará quien la actualice:

```text
kubectl cordon nodo-2          # que no entre nadie más
kubectl drain nodo-2 --ignore-daemonsets --delete-emptydir-data
kubectl uncordon nodo-2        # ya puede volver
```

Cada pod se despide como en un cambio de versión, así que también aquí cuenta la espera de `preStop`.

**Cuando una máquina muere de golpe** es distinto, y **sí se nota**. Nadie se despide. Kubernetes tarda unos 50 segundos en darla por perdida, y durante ese rato le sigue mandando su parte de la gente: con dos copias, la mitad de las peticiones se queda esperando. Después solo atienden las que quedan, y hasta unos cinco minutos más tarde no crea otras en su lugar. De ahí salen dos costumbres: calcular el sitio para trabajar **con una menos**, y que quien llama tenga un plazo corto y lo intente otra vez si repetir no hace daño.

**Ensáyalo de día,** con gente y con el equipo despierto. Un sistema que nunca ha perdido una máquina no se sabe si aguanta.

## Error típico

Poner dos copias y no mirar dónde están. `kubectl get pods -o wide` lo enseña en la columna `NODE`.

Una IA añade un PDB con `maxUnavailable: 0` «para más disponibilidad». Lo que consigue es que nadie pueda actualizar el clúster.

## Fuentes

- [Kubernetes: interrupciones](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/)
- [Kubernetes: repartir los pods](https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/)
