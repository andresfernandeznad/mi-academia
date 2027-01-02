---
id: limitar-llamadas
title: "Poner un límite y frenar"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Semaphore.html
  - https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html
---
## Por qué importa

El proveedor de SMS admite 20 envíos a la vez. Una avería general genera 4.000 avisos. Con hilos virtuales los lanzas todos en un instante, el proveedor te bloquea y no sale ninguno. Ir más despacio es lo que hace que lleguen.

## Idea central

Un `Semaphore` es un montón de permisos. `acquire()` coge uno o espera a que haya; `release()` lo devuelve.

```java
class SmsGateway {
    private final Semaphore permits = new Semaphore(20);

    void send(Sms sms) throws InterruptedException {
        permits.acquire();
        try {
            client.send(sms);
        } finally {
            permits.release();
        }
    }
}
```

Tres detalles importan más que el código:

- **Uno para todos.** El límite es del proveedor, así que el semáforo es un campo que comparten todas las llamadas. Uno nuevo por petición no limita nada.
- **`acquire` fuera del `try`.** Si te interrumpen mientras esperas, no tienes permiso que devolver. Con el `acquire` dentro, el `finally` devolvería uno que no cogiste y el límite subiría.
- **El permiso dura lo que dura la llamada.** Ni antes, mientras preparas el mensaje, ni después.

No es un cerrojo: con 20 permisos entran 20 a la vez, así que no protege tus datos.

**Una conexión prestada ya es un permiso.** El grupo de conexiones de la base de datos hace lo mismo. Ponerle delante un semáforo del mismo tamaño sobra.

**¿Y los que esperan?** Limitar mueve la cola de sitio. Si entran 100 por segundo y salen 20, la cola crece sin parar. Alguien tiene que enterarse, y eso es la **contrapresión** (*backpressure*):

| Qué haces cuando no cabe más | Cuándo |
| --- | --- |
| Hacer esperar a quien produce | Es tuyo y puede ir más lento, como un proceso nocturno |
| Rechazar y decirlo (`tryAcquire`, un `503`) | Hay una persona esperando: un «ahora no» rápido es mejor que un minuto en blanco |
| Guardarlo para después | No se puede perder: va a la base de datos o a una cola con copia en disco |

Este límite cuenta los de **un** proceso. Con dos servidores son 40, así que hay que repartirlo o ponerlo en un sitio común. Tampoco es «20 por minuto»: eso es un límite de ritmo, otra cosa.

## Error típico

Un `release()` que no se ejecuta cuando hay una excepción. Cada fallo se queda con un permiso. Veinte fallos después, todo se para sin un solo error en el log, y suele pasar días más tarde.

Cuando le pides a una IA «no más de 20 a la vez», a menudo responde con `newFixedThreadPool(20)`. En un programa suelto sirve; en un servicio, los 20 son de **ese** ejecutor, y el resto del código que llama al proveedor ni se entera.

## Fuentes

- [Java SE 25: Semaphore](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Semaphore.html)
- [Java SE 25: limitar la concurrencia con semáforos](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)
