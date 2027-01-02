---
id: java-en-un-contenedor
title: "Java en un contenedor"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/packaging/container-images/efficient-images.html
  - https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html
  - https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html
---
## Por qué importa

El servicio de entradas funciona en tu portátil, con 16 GB. En un contenedor de 512 MB desaparece cada pocas horas, sin un solo error en los logs. Java tiene tres particularidades dentro de un contenedor, y esta es la que más noches quita.

## Idea central

**1. La memoria.** El límite del contenedor es para **todo** el proceso. Los objetos (el *heap*) son solo una parte: además están las clases, los hilos, el código compilado y los buffers de red. Java ve el límite y, si no le dices nada, deja para el heap una cuarta parte. Le sobra sitio y tú pagas por él.

Se ajusta con un porcentaje, no con un número fijo:

```text
-XX:MaxRAMPercentage=60
```

Así el mismo contenedor sirve con 512 MB y con 2 GB. En contenedores pequeños no subas mucho: lo que no es heap ocupa casi lo mismo siempre, a menudo entre 200 y 300 MB en una aplicación con Spring.

**Hay dos formas de quedarse sin memoria, y no se parecen:**

| Qué pasa | Qué ves |
| --- | --- |
| Se llena el heap | `OutOfMemoryError` en los logs, y el proceso sigue a medias |
| El proceso entero pasa del límite | El sistema lo mata: código 137 y **ni una línea** en los logs |

Con `-XX:+ExitOnOutOfMemoryError`, el primer caso también termina el proceso, y quien lo vigila puede levantar otro sano.

**2. Las capas.** Un jar de Spring Boot son 30 MB, y 29,9 son bibliotecas que no cambian. Si lo copias entero, cada cambio de una línea es una capa nueva de 30 MB. Spring sabe separarlo:

```text
java -Djarmode=tools -jar cine.jar extract --layers --destination layers
```

Sale una carpeta por capa (`dependencies`, `spring-boot-loader`, `snapshot-dependencies`, `application`), ordenadas de lo que menos cambia a lo que más. Se copian en ese orden, cada una con su `COPY`, y se arranca con `java -jar cine.jar` sobre lo extraído.

**3. JDK para construir, JRE para ejecutar.** La segunda imagen no necesita `javac` ni Maven. A cambio, tampoco tiene `jcmd` ni `jstack`: cuando haga falta mirar dentro, las herramientas se traen desde otro contenedor. Lo verás en la lección 26.

**Y que Java sea el proceso 1,** con los corchetes de la lección anterior. Es quien recibe la señal de parar.

## Error típico

Poner `-Xmx512m` en un contenedor de 512 MB. El heap cabe justo y todo lo demás no, así que el sistema lo mata cuando el heap se llena de verdad: semanas después, en hora punta.

Una IA copia con frecuencia opciones de hace diez años, como `-XX:+UseCGroupMemoryLimitForHeap`, que ya no existe y hace que Java no arranque. Comprueba las opciones en la documentación de **tu** versión.

## Fuentes

- [Spring Boot: imágenes eficientes](https://docs.spring.io/spring-boot/reference/packaging/container-images/efficient-images.html)
- [Spring Boot: Dockerfiles](https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html)
- [Java 25: la orden java](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html)
