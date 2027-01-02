---
id: un-contenedor-que-no-arranca
title: "Un contenedor que no arranca"
minutes: 8
sources:
  - https://docs.docker.com/engine/containers/run/
  - https://docs.docker.com/reference/cli/docker/container/logs/
outside:
  open: "Una terminal con Docker en marcha."
  how: "Ejecuta «docker run --name roto alpine sh -c 'cat /config/cine.conf'» y averigua por qué se para usando solo «docker ps -a», «docker logs» y «docker inspect». Después bórralo con «docker rm roto»."
  learn: "A seguir siempre el mismo orden cuando un contenedor se para."
---
## Por qué importa

El despliegue dice «unhealthy» y nada más. Quien sabe mirar tarda dos minutos; quien no, cambia cosas al azar toda la tarde. El orden es siempre el mismo.

## Idea central

**1. ¿En qué estado está?** `docker ps -a` enseña también los parados. Fíjate en la columna `STATUS`:

| Estado | Qué significa |
| --- | --- |
| `Exited (1)` | Arrancó, falló y se fue. Lo dirá en sus logs |
| `Exited (0)` nada más empezar | Hizo lo que tenía que hacer y terminó: no es un servidor, o se lanzó en segundo plano |
| `Exited (137)` | Lo mataron. ¿Memoria? |
| `Restarting` | Falla, lo levantan y vuelve a fallar |
| `Up (unhealthy)` | Está en marcha y su `healthcheck` dice que no |

Hay dos códigos más que conviene reconocer: 126, no se puede ejecutar (permisos), y 127, la orden no existe.

**2. ¿Qué ha dicho?** `docker logs nombre`. Busca el **primer** error: los demás suelen ser su consecuencia. En Java, el último `Caused by`.

**3. ¿Con qué se arrancó?** `docker inspect nombre` tiene la verdad: variables, orden, montajes, red. Dos preguntas rápidas:

```text
docker inspect -f '{{.State.OOMKilled}}' nombre
docker inspect -f '{{json .State.Health.Log}}' nombre
```

La primera dice si lo mató el límite de memoria. La segunda, **qué contestó el `healthcheck`**: muchas veces el programa está bien y lo que falla es la comprobación.

**4. ¿Qué se ve desde dentro?** Si está en marcha, `docker exec -it nombre sh`. Si se para enseguida, arranca la misma imagen con otra orden: `docker run --rm -it --entrypoint sh imagen`. Ahí dentro: ¿está el fichero? ¿De quién es? ¿Resuelve el nombre del otro servicio?

**5. ¿Le falta algo de fuera?** Otro contenedor, una variable sin valor, un puerto ocupado (`port is already allocated`).

**Las causas de siempre:** una variable sin poner, `localhost` en vez del nombre del servicio, un fichero que no se copió, un permiso que falta al dejar de ser root, y el puerto de fuera en lugar del de dentro.

## Error típico

Cambiar varias cosas entre intento e intento. Si arranca, no sabes cuál era; si no arranca, puede que hayas añadido otro fallo.

Otro: borrar el contenedor y volver a crearlo antes de leer sus logs. Se van con él.

A una IA dale las salidas de estos pasos, no «mi contenedor no arranca». Con lo segundo te dará una lista de diez causas posibles, y cinco órdenes que cambian cosas.

## Fuentes

- [Docker: ejecutar contenedores](https://docs.docker.com/engine/containers/run/)
- [Docker: los logs de un contenedor](https://docs.docker.com/reference/cli/docker/container/logs/)
