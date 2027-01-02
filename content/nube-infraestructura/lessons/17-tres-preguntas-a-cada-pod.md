---
id: tres-preguntas-a-cada-pod
title: "Tres preguntas a cada pod"
minutes: 9
sources:
  - https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/
  - https://docs.spring.io/spring-boot/reference/actuator/endpoints.html
---
## Por qué importa

La base de datos de la escuela de cocina tarda un minuto en volver tras un mantenimiento. Lo normal sería un minuto malo. En su lugar, Kubernetes mata las seis copias a la vez, las seis arrancan a la vez, y el minuto se convierte en diez. Lo pidió alguien, sin saberlo, en cuatro líneas de YAML.

## Idea central

En 2.3 separaste *vivo* de *listo*. Kubernetes hace esas preguntas con **sondas**, y añade una tercera. Lo que importa es **qué hace con un «no»**:

| Sonda | Pregunta | Si falla |
| --- | --- | --- |
| `startupProbe` | ¿Has terminado de arrancar? | Espera, sin preguntar las otras dos. Si agota sus intentos, lo mata |
| `readinessProbe` | ¿Te mando gente? | Lo saca del reparto. **No lo mata** |
| `livenessProbe` | ¿Estás colgado sin remedio? | **Lo mata** y empieza otro |

```yaml
startupProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
  periodSeconds: 2
  failureThreshold: 60        # hasta dos minutos para arrancar
readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 8080 }
  periodSeconds: 3
livenessProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
  periodSeconds: 10
  timeoutSeconds: 3
```

**La regla:** *liveness* solo mira si el propio proceso está vivo. **Nunca la base de datos, ni otro servicio.** Reiniciar tu programa no arregla la base de datos de nadie. Esas cosas van en *readiness*, y con cuidado: si las seis copias dependen de lo mismo y dicen «no» a la vez, el Service se queda sin destinos y la gente ve un error de la puerta en vez de uno tuyo. Hay programas que prefieren seguir en el reparto y contestar lo que puedan.

**Sin `startupProbe`,** la gente alarga *liveness* para dar tiempo al arranque, y entonces tarda en detectar un cuelgue de verdad. O no la alarga, y el programa muere siempre en el segundo 11, sin llegar nunca a estar listo. Se ve como `CrashLoopBackOff` con un programa que no ha hecho nada malo: en `Events` pone «Liveness probe failed», y en sus logs, que arrancaba bien y lo pararon.

**Una sonda es una petición más.** Tiene que ser barata y contestar aunque haya mucho trabajo. Si comparte hilos con todo lo demás y se agotan, *liveness* falla, mata la copia, y las que quedan reciben más. Es una avería que se alimenta sola.

**¿Hace falta *liveness*?** Un programa que termina cuando no tiene arreglo ya se reinicia sin ella. Si dudas entre ponerla agresiva o no ponerla, no la pongas.

## Error típico

Poner la misma dirección en las dos, `/health`, que mira la base de datos.

Una IA te da las tres con `initialDelaySeconds: 30` y los mismos números en todas. Pregunta qué pasa si la base de datos se va un minuto.

## Fuentes

- [Kubernetes: configurar las sondas](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)
- [Spring Boot: direcciones de salud](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
