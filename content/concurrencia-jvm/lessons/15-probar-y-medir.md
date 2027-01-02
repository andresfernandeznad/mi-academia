---
id: probar-y-medir
title: "Probar y medir código concurrente"
minutes: 9
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CountDownLatch.html
  - https://docs.junit.org/6.1.3/writing-tests/timeouts.html
  - https://github.com/openjdk/jmh
---
## Por qué importa

Un test normal pasa con el código roto: un solo hilo nunca se encuentra con otro. Y uno con hilos puede pasar mil veces y fallar en producción. Hay que **provocar** el encuentro y saber qué demuestra un verde.

## Idea central

**1. Que salgan todos a la vez.** Crear un hilo tarda más que reservar una pieza, así que el primero acaba antes de que nazca el segundo. Una puerta los junta:

```java
@Test
@Timeout(value = 10, threadMode = ThreadMode.SEPARATE_THREAD)
void oneUnitIsReservedOnce() throws Exception {
    for (int round = 0; round < 200; round++) {
        var stock = new Stock(Map.of("router", 1));
        var gate = new CountDownLatch(1);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var results = new ArrayList<Future<Boolean>>();
            for (int i = 0; i < 20; i++) results.add(executor.submit(() -> {
                gate.await();
                return stock.reserve("router");
            }));
            gate.countDown();
            int sold = 0;
            for (var result : results) if (result.get()) sold++;
            assertThat(sold).isEqualTo(1);
        }
    }
}
```

**2. Comprueba la regla, no el orden.** No sabes quién ganará. Sí sabes que gana **uno**, y que al final lo reservado más lo que queda es lo que había.

**3. Repite, y pon un plazo.** Una ronda prueba poco. Si hay un interbloqueo, sin `@Timeout` el test no falla: se queda colgado. `SEPARATE_THREAD` hace falta porque, sin él, JUnit solo interrumpe el hilo del test, y quien espera un `synchronized` no atiende a eso.

**4. Mira si el test vale.** Quita el `synchronized` y ejecútalo. Si sigue en verde, no prueba nada. Es la comprobación que más gente se salta.

**5. No uses `sleep` para esperar.** Si pones poco, falla a veces; si pones mucho, es lento. Haz que el doble de prueba avise con un `CountDownLatch` cuando llegue al punto que te interesa. Así decides tú el orden. Si no puedes poner un aviso, pregunta cada poco hasta que se cumpla, con un plazo: la librería Awaitility, que ya viene con los tests de Spring Boot, lo hace con `await().atMost(…).until(…)`.

Un verde dice «no lo he visto fallar». La seguridad la da el razonamiento: **qué datos se comparten y qué los protege**. El test vigila que nadie lo estropee.

**Medir.** Para saber si algo es más rápido:

- En un **servicio**, mide desde fuera y con carga parecida a la real, cuántas operaciones por segundo y cuánto tardan **las peores**. La media esconde la que tarda 900 ms. Cómo se hace está en [Medir un servicio con carga](https://andresfernandeznad.github.io/mi-academia/m/concurrencia-jvm/medir-con-carga).
- Un **trozo de código** no se mide con `System.nanoTime()` en un `main`. La JVM compila sobre la marcha y borra cálculos cuyo resultado no usas. Para eso está **JMH**, del propio OpenJDK.
- **Una cosa cada vez,** con el antes y el después apuntados, y en qué máquina.

## Error típico

Lanzar hilos en un test y no mirar sus fallos. Un `assertThat` dentro de otro hilo falla **en ese hilo**: el test termina en verde. Recoge siempre el resultado con `get()`.

Las IA escriben tests de concurrencia con 10 hilos, una ronda y un `Thread.sleep(1000)` al final. Parecen serios. Aplícales el punto 4 antes de fiarte.

## Fuentes

- [Java SE 25: CountDownLatch](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CountDownLatch.html)
- [JUnit: plazos en los tests](https://docs.junit.org/6.1.3/writing-tests/timeouts.html)
- [JMH](https://github.com/openjdk/jmh)
