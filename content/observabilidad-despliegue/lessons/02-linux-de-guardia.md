---
id: linux-de-guardia
title: "Linux para cuando algo no va"
minutes: 9
sources:
  - https://www.man7.org/linux/man-pages/man7/signal.7.html
  - https://www.man7.org/linux/man-pages/man8/ss.8.html
outside:
  open: "Una terminal con Docker en marcha."
  how: "Ejecuta «docker run -it --rm debian bash» y prueba dentro las órdenes de la tabla. «ss» se instala con «apt-get update && apt-get install -y iproute2 procps curl»."
  learn: "A contestar en un minuto qué está en marcha, en qué puerto y con qué recursos."
---
## Por qué importa

La web del cine no abre. Tienes una terminal en el servidor y nada más: ni tu editor, ni botones. Las primeras cinco preguntas son siempre las mismas, y cada una tiene su orden.

## Idea central

| Pregunta | Orden | Qué mirar |
| --- | --- | --- |
| ¿Está en marcha? | `ps aux` | Que salga el proceso, y su usuario |
| ¿Escucha, y dónde? | `ss -ltnp` | `127.0.0.1:8080` solo se ve desde dentro; `0.0.0.0:8080` o `*:8080`, desde fuera |
| ¿Contesta? | `curl -v http://127.0.0.1:8080/` | Hasta dónde llega: nombre, conexión, respuesta |
| ¿Le faltan recursos? | `top`, `free -h`, `df -h` | CPU, memoria disponible, disco al 100 % |
| ¿Qué dice? | sus logs; `journalctl -u cine` si lo arranca systemd | La **primera** línea rara, no la última |

**Lo que dice `curl` orienta mucho:**

- `Could not resolve host`: el nombre no existe desde aquí. Es DNS.
- `Connection refused`: la máquina está, y nadie escucha en ese puerto.
- Se queda esperando: por el camino algo se traga los paquetes, o el programa aceptó y no contesta.
- Un 502 o un 504: contesta el proxy de delante, y es él quien no llega a tu programa.

**Parar un proceso es mandarle una señal.** `SIGTERM` (la de `kill 123`) es «termina»: el programa puede acabar lo que tiene entre manos. `SIGKILL` (la de `kill -9 123`) no la recibe él, sino el sistema, que lo borra. Empieza siempre por la primera.

**El código de salida dice cómo acabó:** 0 es bien; 1 y parecidos, un error suyo. Por encima de 128 lo mató una señal: 128 + 15 = **143** es SIGTERM, y 128 + 9 = **137** es SIGKILL. Cuando nadie ha mandado un `-9`, un 137 suele ser el sistema quedándose sin memoria.

**El usuario importa.** Un proceso de `root` puede leer y borrar cualquier cosa de la máquina. Un servidor web no lo necesita.

## Error típico

Reiniciar lo primero. A veces funciona, y se lleva las pruebas: los hilos, la memoria, las conexiones. Gasta treinta segundos en guardar lo que ves antes de tocar nada.

Una IA te propondrá `kill -9`, `chmod 777` o abrir el puerto a todo el mundo, porque quitan el mensaje de error. Ninguna de las tres explica qué pasaba.

## Fuentes

- [Manual de Linux: señales](https://www.man7.org/linux/man-pages/man7/signal.7.html)
- [Manual de Linux: ss](https://www.man7.org/linux/man-pages/man8/ss.8.html)
