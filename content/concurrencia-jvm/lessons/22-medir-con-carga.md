---
id: medir-con-carga
title: "Medir un servicio con carga"
minutes: 9
sources:
  - https://grafana.com/docs/k6/latest/
  - https://github.com/openjdk/jmh
  - https://docs.spring.io/spring-boot/reference/features/spring-application.html#features.spring-application.virtual-threads
outside:
  open: "La guía del taller «La aplicación que se atasca», en tu ordenador."
  how: "«La pregunta del jefe»: mide, decide y explícalo en media página."
  learn: "A probar con números si un cambio merece la pena."
  workshop: true
---
## Por qué importa

«Ahora va más rápido» no es una medida. ¿Con cuánta gente? ¿Para todos, o para la media? ¿Y a quién le tocó esperar nueve segundos? Una prueba de carga de diez segundos contesta mejor que una hora de discusión, si sabes leerla.

## Idea central

**Qué se mide:**

- **Rendimiento:** cuántas respuestas por segundo.
- **Latencia:** cuánto tarda cada una. Se da en **percentiles**. Un p95 de 400 ms: 95 de cada 100 tardaron 400 ms o menos, y 5, más.
- **Errores.** Un servicio que rechaza la mitad es rapidísimo. Sin este número, los otros dos engañan.

La media esconde lo que importa. Con 99 respuestas de 50 ms y una de 9 segundos, la media es de 140 ms, que no le ha pasado a nadie.

**Cómo se hace.** Con una herramienta que simule personas que piden, esperan la respuesta y vuelven a pedir: k6, o el `LoadTest` del taller.

1. **Calienta.** La JVM compila sobre la marcha: los primeros segundos no cuentan.
2. **Desde otra máquina,** si puedes. En la misma, quien mide le quita procesador a quien es medido. Entonces solo sirve para comparar, no como cifra absoluta.
3. **Repite.** Dos medidas iguales que se llevan un 15 % te dicen que una mejora del 10 % no es nada.
4. **Una cosa cada vez,** y apúntalo: cambio, personas, rendimiento, p95, errores.

**Sube la gente poco a poco.** 5, 10, 20, 50, 100. Casi siempre sale esto:

| Personas | Respuestas/s | p95 |
| --- | --- | --- |
| 5 | 48 | 110 ms |
| 10 | 97 | 112 ms |
| 20 | 160 | 130 ms |
| 50 | 162 | 320 ms |
| 100 | 161 | 640 ms |

Hasta 20, más gente son más respuestas. A partir de ahí el rendimiento **deja de crecer** y solo crece la espera: has encontrado el límite. Antes de tocar nada, averigua cuál es: un semáforo, un grupo de conexiones, el procesador.

**Una cuenta que lo explica casi todo:**

> peticiones a la vez = respuestas por segundo × segundos que tarda cada una

Se llama ley de Little. Arriba, 160 por segundo y 0,1 s cada una: 16 a la vez. Si hay un límite de 16 en algún sitio, es ese. Sirve también al revés: para 300 por segundo con llamadas de 0,2 s hacen falta 60 permisos. Con 10, el máximo es 50 por segundo, hagas lo que hagas.

**¿Y los hilos virtuales?** En Spring Boot se activan con `spring.threads.virtual.enabled=true`. Tomcat deja de tener un tope de 200 hilos, y eso solo se nota si **los hilos eran el límite**: muchas peticiones a la vez, casi todo el tiempo esperando. Si el límite era el procesador, las conexiones o lo que admite otro sistema, todo sigue igual.

Hay que mirar qué **deja de estar limitado**. Un grupo de hilos frenaba la entrada sin que nadie lo hubiera pedido. Antes de activar la propiedad, haz la lista de lo que hoy limita algo: los hilos de Tomcat, el ejecutor de `@Async`, su cola, lo que se espera al apagar. Comprueba en la documentación y con una medida si cada cosa sigue en pie. Y con un límite nuevo, mira qué hace al llenarse: unos rechazan y otros **dejan esperando a quien llama**. Una propiedad que ya no se aplica no da ningún error.

**Un trozo de código** no se mide así. Para comparar dos formas de hacer un cálculo está JMH, del propio OpenJDK.

## Error típico

Medir con una persona. Casi todo va bien con una. Y medir solo lo que has cambiado: el cambio que acelera los precios puede haber dejado sin conexiones a la agenda. Mide también otra ruta al mismo tiempo.

Si le pides a una IA que «optimice», te dará cinco cambios de una vez, con porcentajes de mejora que nadie ha medido. Aplica uno, mide y quédate solo con los que se noten.

## Fuentes

- [Grafana k6: documentación](https://grafana.com/docs/k6/latest/)
- [OpenJDK: JMH](https://github.com/openjdk/jmh)
- [Spring Boot: Virtual threads](https://docs.spring.io/spring-boot/reference/features/spring-application.html#features.spring-application.virtual-threads)
