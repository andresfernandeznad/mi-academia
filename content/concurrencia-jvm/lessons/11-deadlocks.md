---
id: deadlocks
title: "Cuando todo se para"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html
  - https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html
outside:
  open: "Un terminal en la carpeta «assignment» de tu copia de HelpDesk IA."
  how: "Ejecuta «java lab/Stuck.java», que se queda parado. En otro terminal, pide el volcado con «jcmd» y el número de proceso que ha escrito. Busca qué hilo espera a cuál antes de abrir el código."
  learn: "A encontrar un bloqueo en un programa que no conoces, con lo que trae el JDK."
  project: true
---
## Por qué importa

La aplicación no responde. No hay errores en el log y el procesador está al 0 %. Lo que te sale es reiniciar, y con eso borras la única prueba de qué pasaba. Un volcado de hilos tarda un segundo y suele decirlo.

## Idea central

Un **interbloqueo** (*deadlock*) necesita dos hilos y dos cerrojos cogidos en distinto orden:

| Hilo A | Hilo B |
| --- | --- |
| coge el almacén | coge la furgoneta |
| espera la furgoneta | espera el almacén |

Ninguno suelta lo que tiene, así que esperan para siempre. PostgreSQL detecta el suyo y cancela a uno; **Java no**.

Se evita, por orden de preferencia, así:

1. **Un solo cerrojo** para los datos que van juntos.
2. Si hacen falta dos, **siempre en el mismo orden**, decidido por algo fijo, como el identificador. No por el orden en que llegan los parámetros.
3. **No llamar a código ajeno con un cerrojo cogido:** no sabes cuáles va a pedir.

**Pararse sin interbloqueo** es aún más habitual. Un método espera tareas que están en la cola de su mismo grupo de hilos, que está lleno de métodos como él. O todos esperan una conexión que nadie devuelve. El efecto es el mismo. Cómo se encuentra está en [Parada y sin interbloqueo](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/leer-un-volcado).

**Cómo verlo.** El JDK trae `jcmd`:

```bash
jcmd                          # lista los procesos Java
jcmd 12345 Thread.print       # qué hace cada hilo
```

De cada hilo verás su nombre, su estado y por dónde va:

| Estado | Qué significa |
| --- | --- |
| `RUNNABLE` | Trabaja, o lee de la red |
| `BLOCKED` | Espera un `synchronized` que tiene otro |
| `WAITING` | Espera a que alguien le avise: un `get()`, un permiso, una tarea nueva |
| `TIMED_WAITING` | Igual, con plazo |

Busca «waiting to lock» y «locked» con el mismo código entre `< >`: ese es el enganche. Si hay interbloqueo, al final pone `Found one Java-level deadlock`. Saca **tres volcados** separados por unos segundos: un hilo que siempre está en la misma línea es el sospechoso.

`Thread.print` no enseña los hilos virtuales. Para eso está `jcmd 12345 Thread.dump_to_file hilos.txt`.

Es normal ver muchos hilos en `WAITING`: un grupo sin trabajo está así.

## Error típico

Reiniciar y cerrar la incidencia. Volverá, y seguirás sin saber por qué. Primero el volcado, después el reinicio.

Si le pasas el código a una IA, suele señalar cualquier `synchronized`. Dale el volcado: ahí está **qué hilo espera a cuál**, y su respuesta deja de ser una suposición.

## Fuentes

- [Java SE 25: jcmd](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html)
- [Java SE 25: herramientas de diagnóstico](https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html)
