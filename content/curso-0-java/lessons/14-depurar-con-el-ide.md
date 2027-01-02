---
id: depurar-con-el-ide
title: "El depurador: parar donde falla"
minutes: 9
sources:
  - https://www.jetbrains.com/help/idea/using-breakpoints.html
  - https://code.visualstudio.com/docs/java/java-debugging
---
## Por qué importa

No hay excepción. El programa termina bien y el resultado está mal. Con `println` añades uno, compilas, ejecutas y necesitas otro. Con el depurador paras el programa una vez y preguntas todo lo que quieras.

## Idea central

Un **punto de ruptura** detiene el programa **antes** de ejecutar esa línea. Con el programa parado ves las variables y la pila de llamadas: quién llamó a este método y con qué.

Desde ahí avanzas:

- **Step over:** ejecuta la línea entera y pasa a la siguiente.
- **Step into:** entra en el método que se llama en esa línea.
- **Step out:** termina el método actual y vuelve a quien lo llamó.
- **Resume:** sigue hasta el próximo punto de ruptura.

Lo que ahorra tiempo de verdad es no parar mil veces:

- **Condición.** El punto solo para si se cumple una expresión, por ejemplo `reserva.id().equals("R-381")`. En un bucle de 10.000 vueltas, para en la que te interesa.
- **Por excepción.** Para en el momento en que se lanza, aunque un `catch` la esconda después.
- **Sin parar.** Escribe un valor en la consola cada vez que pasa. Es un `println` que no hay que borrar. En VS Code se llama *logpoint*.
- **Evaluar.** Con el programa parado, ejecutas una expresión: `habitaciones.size()` o `a.equals(b)`.

El método que funciona es siempre el mismo:

1. Escribe qué **esperas** en un punto concreto: «aquí debe haber 3 noches».
2. Para ahí y mira. Si está bien, el fallo está después; si está mal, antes.
3. Repite en la mitad que queda.

Es una búsqueda por mitades: en un recorrido de veinte pasos bastan cuatro o cinco paradas.

Empieza por el sitio más pequeño: depura **un solo test** que reproduzca el fallo, no el programa entero. Y si solo pasa en otro servidor, un programa Java se puede arrancar esperando a un depurador:

```bash
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=localhost:5005 -jar app.jar
```

Desde el editor te conectas a ese puerto. No lo abras a la red: quien se conecta puede ejecutar código. Y cada parada detiene la aplicación para todos, así que no se hace en producción.

## Error típico

Avanzar línea a línea desde `main` «a ver qué se ve». Sin una hipótesis, el depurador es una película larga. Antes de pulsar nada, escribe qué valor esperas y dónde.

El segundo es usarlo con fallos que dependen del tiempo, como dos hilos que se pisan. Al parar uno, cambias el orden y el fallo desaparece. Ahí ayudan los logs y los volcados de hilos, que verás en «Concurrencia y JVM».

## Fuentes

- [IntelliJ IDEA: puntos de ruptura](https://www.jetbrains.com/help/idea/using-breakpoints.html)
- [VS Code: depurar Java](https://code.visualstudio.com/docs/java/java-debugging)
