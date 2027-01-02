---
id: cuanto-pide-y-cuanto-puede
title: "Cuánto pide y cuánto puede gastar"
minutes: 9
sources:
  - https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/
  - https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/
---
## Por qué importa

Las recetas tardan 40 segundos en arrancar en el clúster y 6 en tu portátil. Es la misma imagen. Alguien le puso `limits: cpu: 250m` porque «un cuarto de procesador es de sobra para una API».

## Idea central

Cada contenedor lleva dos números por recurso, y significan cosas muy distintas:

```yaml
resources:
  requests:          # lo que se reserva. Decide en qué nodo cabe
    cpu: 250m        # 250 milésimas de un procesador
    memory: 512Mi
  limits:            # lo que no puede pasar
    memory: 512Mi
```

**`requests` es la reserva.** El nodo suma lo que piden todos, no lo que gastan. Si no cabe en ninguno, `Pending`, aunque las máquinas estén aburridas. Sin reserva, tu programa es el primero que se echa cuando falta memoria.

**`limits` es el techo,** y pasa algo diferente según el recurso:

- **Memoria:** si lo pasa, el sistema lo mata. `OOMKilled`, 137.
- **CPU:** no lo mata, **lo frena**. Le deja un rato y lo para hasta el siguiente turno, aunque el procesador esté libre. Se nota como lentitud a tirones, y nadie mira ahí.

**Con Java importa más.** Al arrancar compila y carga clases a toda máquina: con un cuarto de procesador, el arranque se multiplica. Y Java decide cuántos hilos usa según la CPU que ve. Por eso mucha gente pone reserva de CPU y **no** límite, y en memoria las dos iguales.

**Cómo se eligen los números:** se miden. Con carga de un día normal y del día grande:

```text
kubectl top pods
```

Memoria: el máximo visto más un margen. En Java, el montón es solo una parte: con `MaxRAMPercentage=50` y 512 MiB, quedan 256 para montón y otro tanto para hilos, clases y lo demás. CPU: lo que usa en un día normal.

**Quién cae primero.** Cuando a un nodo le falta memoria, empieza por quien gasta más de lo que reservó. Reservar lo que usas es lo que te protege.

**Y es dinero.** Las máquinas se compran por lo reservado. Veinte programas que piden 2 procesadores y usan 0,1 son un clúster entero vacío. Es lo primero que se mira para bajar la factura.

## Error típico

Copiar los `resources` de otro programa. Un servicio de Node y uno de Java no se parecen en nada.

Una IA pone `cpu: 500m` y `memory: 128Mi` a todo, también a Java, que con 128 MiB no llega a arrancar. Pregunta de dónde salen los números.

## Fuentes

- [Kubernetes: recursos de un contenedor](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)
- [Kubernetes: a quién se echa primero](https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/)
