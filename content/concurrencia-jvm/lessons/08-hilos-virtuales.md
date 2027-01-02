---
id: hilos-virtuales
title: "Hilos virtuales"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html
  - https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html
---
## Por qué importa

Una aplicación con 200 hilos atiende 200 peticiones a la vez. Si cada una espera un segundo a otro servicio, la 201 hace cola mientras el procesador está al 3 %. Durante años, la salida fue reescribirlo todo con código asíncrono. Desde Java 21 hay otra.

## Idea central

Un hilo normal, de **plataforma**, es un hilo del sistema operativo: reserva alrededor de 1 MB de pila y no caben muchos miles. Un hilo **virtual** es un objeto de Java. Cuando espera a la red, se aparta y deja su hilo de plataforma a otro. Puede haber cientos de miles.

```java
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (var visit : visits) executor.submit(() -> sms.remind(visit));
}
```

El código es el de siempre, uno detrás de otro y bloqueando. Lo que cambia es que **bloquear ya no es caro**.

Cuatro ideas que evitan disgustos:

1. **Son para esperar, no para calcular.** Aumentan cuántas cosas haces a la vez, no la velocidad de cada una. Generar PDF con hilos virtuales no acaba antes.
2. **No se agrupan.** Se crea uno por tarea y se tira. Un `newFixedThreadPool` de hilos virtuales pierde la gracia.
3. **El límite desaparece, y a veces hacía falta.** Con 200 hilos, nunca lanzabas más de 200 llamadas. Ahora puedes lanzar 20.000 y tumbar al que las recibe. Hay que ponerlo aparte: es la lección siguiente.
4. **Ojo con `ThreadLocal` como caché.** Guardar ahí un objeto caro tenía sentido con 200 hilos que se reutilizan. Con uno nuevo por tarea, lo creas cada vez.

En Spring Boot se activan con `spring.threads.virtual.enabled=true`, y cada petición va en el suyo. Las conexiones a la base de datos siguen siendo 10: si todas las peticiones la usan, ahora hacen cola ahí.

**¿Y `synchronized`?** Leerás que «fija» el hilo virtual y que hay que cambiarlo por `ReentrantLock`. Era cierto en Java 21; desde la 24 ya no, y `synchronized` funciona bien. Solo queda en casos raros, como el código nativo.

## Error típico

Activarlos y esperar que la aplicación vaya más rápida. Si el problema es una consulta lenta o un cálculo, todo sigue igual. Mide primero **qué está esperando**.

Una IA puede traerte consejos de 2023: sustituir todos los `synchronized`, o meter los hilos virtuales en un grupo de tamaño fijo para «controlarlos». Pregunta para qué versión de Java vale y compruébalo en la documentación de la tuya.

## Fuentes

- [Java SE 25: hilos virtuales](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)
- [Spring Boot: ejecución de tareas](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html)
