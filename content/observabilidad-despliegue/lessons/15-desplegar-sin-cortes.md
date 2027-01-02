---
id: desplegar-sin-cortes
title: "Desplegar sin cortar a nadie"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html
  - https://docs.docker.com/reference/cli/docker/container/stop/
  - https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
---
## Por qué importa

Cada vez que el cine publica una versión, unas veinte personas ven un error justo al pagar. «Publicamos de madrugada» es la respuesta habitual. Si publicar no corta a nadie, se puede hacer a las doce de la mañana, con todo el equipo despierto.

## Idea central

**Parar bien tiene tres pasos:** dejar de recibir gente nueva, acabar lo que está a medias e irse.

Cuando alguien para un contenedor, le llega `SIGTERM`. Si a los diez segundos sigue ahí, Docker lo mata. Ese plazo se cambia con `docker stop -t 30` o, en Compose, con `stop_grace_period`. Spring Boot hace los tres pasos por su cuenta si la señal le llega, con su propio plazo:

```yaml
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s
```

**Los plazos tienen que encajar:** lo que tarda tu petición más larga < el plazo de Spring < el de quien lo para. Si el de fuera es el más corto, el de dentro no sirve.

**¿Y lo que se hace en otro hilo?** Enviar un correo con `@Async`, un trabajo programado: nadie está esperando la respuesta, así que es fácil perderlo sin enterarse. Al parar, comprueba que el ejecutor espera a sus tareas (`spring.task.execution.shutdown.await-termination`). Si perderlo es grave, no basta con esperar: hay que dejarlo escrito en la base de datos y poder repetirlo. Eso es del módulo 3.2.

**Cambiar una versión por otra.** Hay tres maneras:

| Manera | Cómo | A cambio |
| --- | --- | --- |
| **Poco a poco** (*rolling*) | Se arranca una nueva, se espera a que esté lista y se retira una vieja | Conviven las dos versiones un rato |
| **Azul y verde** | Se prepara el juego entero nuevo y se cambia de golpe | El doble de recursos un rato; volver es inmediato |
| **Canario** | La nueva recibe un 5 % de la gente, y se mira qué tal | Hace falta medir bien para decidir |

En las tres **hay un momento con dos versiones a la vez**, contra la misma base de datos. Es el tema de la lección siguiente.

**La comprobación de después.** Un despliegue no acaba cuando arranca, sino cuando una petición de verdad contesta bien. Dos o tres llamadas a lo importante, hechas por el propio pipeline, lo dicen en segundos. Si fallan, se vuelve a la anterior.

## Error típico

Un intérprete de órdenes en medio. Con `ENTRYPOINT java -jar cine.jar`, sin corchetes, o con un script que lanza Java y se queda esperando, la señal le llega al intérprete y no a tu programa. Se nota en que **parar tarda siempre el plazo entero** y acaba con 137. Si necesitas un script, que termine con `exec java …`, que lo sustituye.

Una IA «arregla» un cierre lento bajando el plazo. Así corta antes.

## Fuentes

- [Spring Boot: parada ordenada](https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html)
- [Docker: parar un contenedor](https://docs.docker.com/reference/cli/docker/container/stop/)
- [Kubernetes: la vida de un pod](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)
