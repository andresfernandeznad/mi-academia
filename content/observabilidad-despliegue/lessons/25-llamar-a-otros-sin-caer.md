---
id: llamar-a-otros-sin-caer
title: "Llamar a otros sin caer con ellos"
minutes: 8
sources:
  - https://docs.spring.io/spring-boot/reference/io/rest-client.html
  - https://sre.google/sre-book/addressing-cascading-failures/
---
## Por qué importa

El programa de asientos se queda colgado. No da error: simplemente no contesta. Diez minutos después tampoco se puede entrar en la web del cine, ni ver la cartelera, que no usa los asientos para nada. Un programa ajeno ha tumbado el tuyo sin tocarlo.

## Idea central

Un servicio caído hace menos daño que uno lento. El caído contesta «no» enseguida. El lento **te retiene**: un hilo, una conexión y una persona mirando la pantalla, por cada llamada.

**1. Un plazo, siempre.** Muchos clientes HTTP esperan sin límite si no les dices otra cosa. Son dos: para conectar (corto, un segundo) y para recibir la respuesta. En Spring valen para todos los clientes que construye él:

```yaml
spring:
  http:
    clients:
      connect-timeout: 1s
      read-timeout: 3s
```

¿Cuánto? Un poco más de lo que tarda en un día malo normal, y menos de lo que aguanta quien espera. Si tu respuesta tiene que salir en 3 segundos, no puedes esperar 5 a otro.

**2. No esperes con algo ocupado.** Dentro de un `@Transactional`, tu conexión a la base de datos está cogida hasta que el método termina. Si ahí llamas a otro programa, su lentitud se convierte en la tuya. Se hace en tres partes: leer lo que haga falta, llamar **fuera** y abrir la transacción solo para comprobar y guardar.

Cuidado con lo que eso abre: entre leer y guardar puede haber cambiado algo. Lo que decide se vuelve a comprobar **dentro**, con su bloqueo o su restricción única. `TransactionTemplate` permite poner el límite justo donde quieres, sin partir la clase:

```java
Long id = transactions.execute(status -> checkAndSave(sale));
```

**3. Un plan para cuando no conteste.** Lo decide el negocio: no vender, vender con un dato aproximado, o apuntarlo y terminar después. Lo que no vale es decidirlo sin decirlo: si usas un valor supuesto, que quede en un `WARN` y en una métrica.

**4. Reintentar, con cabeza.** Solo lo que se puede repetir sin daño, una o dos veces, y esperando cada vez más. Si mil clientes reintentan a la vez sobre un servicio que se está ahogando, lo rematan.

**5. Dejar de llamar.** Si los últimos veinte intentos han fallado, el siguiente también. Un **cortacircuitos** deja de llamar un rato y prueba de vez en cuando. Lo verás en 3.2; con plazos y sin retener nada, ya evitas lo peor.

## Error típico

Poner el plazo y dejar la llamada dentro de la transacción. Con 2 segundos de plazo y 10 conexiones, bastan 5 compras por segundo para que nadie más pueda entrar.

Una IA añade una biblioteca de resiliencia con cinco anotaciones y deja el cliente sin plazo. Empieza por el plazo.

## Fuentes

- [Spring Boot: clientes HTTP](https://docs.spring.io/spring-boot/reference/io/rest-client.html)
- [Google SRE: fallos en cadena](https://sre.google/sre-book/addressing-cascading-failures/)
