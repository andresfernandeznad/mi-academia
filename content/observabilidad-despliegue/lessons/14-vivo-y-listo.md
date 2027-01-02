---
id: vivo-y-listo
title: "Vivo no es lo mismo que listo"
minutes: 7
sources:
  - https://docs.spring.io/spring-boot/reference/actuator/endpoints.html
  - https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/
---
## Por qué importa

La base de datos del cine se cae treinta segundos. La plataforma ve que la API «no está bien» y la reinicia. Arranca, sigue sin base de datos, y la reinicia otra vez. La base de datos vuelve; la API tarda cinco minutos más. El corte de treinta segundos ha durado seis minutos por una comprobación mal pensada.

## Idea central

Quien cuida de tu programa le hace dos preguntas distintas:

| Pregunta | Si dice que no | Qué debe mirar |
| --- | --- | --- |
| **¿Estás vivo?** (*liveness*) | Lo **reinician** | Solo si él mismo está roto sin remedio |
| **¿Estás listo?** (*readiness*) | Dejan de **mandarle gente**, y esperan | Si puede atender ahora |

La regla sale sola: en «vivo» solo va lo que se arregla reiniciando. Que otro esté caído no se arregla así.

**¿Y en «listo»?** Aquí hay que pensar. Si sin base de datos no puedes contestar a nada, decir «no estoy listo» es cierto. Pero si todas tus copias comparten esa base de datos, se apartan todas a la vez y quien llega no encuentra a nadie, ni siquiera un mensaje de error tuyo. Por eso Spring no la incluye sin que lo pidas. Lo que **no** debe ir nunca es algo de lo que puedes prescindir: si falla el programa que recomienda películas, se sigue vendiendo.

**En Spring Boot** lo da Actuator, en `/actuator/health/liveness` y `/actuator/health/readiness`. Qué entra en cada una se decide por grupos:

```yaml
management:
  endpoint:
    health:
      group:
        readiness:
          include: readinessState, diskSpace
```

**Una comprobación tiene que contestar rápido.** Si para mirar la base de datos espera treinta segundos a que le den una conexión, quien pregunta ya se ha ido. El plazo que manda ahí es el del pool de conexiones.

**No cuentes de más.** Actuator sabe mucho: variables, memoria, clases. Por defecto solo enseña `health`, y sin detalles. Cada puerta que abras (`include: "*"`) es información para cualquiera. Un volcado de memoria lleva dentro contraseñas y datos de clientes.

**Spring cambia «listo» él solo** al arrancar y al parar: mientras termina de iniciar, y en cuanto le piden que se vaya, dice que no.

## Error típico

Una sola comprobación para todo, que mira la base de datos, el correo y tres servicios más. El día que falla el correo, se reinicia la venta de entradas.

Una IA pone casi siempre `/actuator/health` en los dos sitios, y añade la exposición de todos los endpoints porque así «funciona todo».

## Fuentes

- [Spring Boot: endpoints de Actuator](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
- [Kubernetes: las comprobaciones](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)
