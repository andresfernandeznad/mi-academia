---
id: una-direccion-publica
title: "Una dirección pública"
minutes: 9
sources:
  - https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name
  - https://docs.spring.io/spring-boot/how-to/webserver.html
  - https://letsencrypt.org/how-it-works/
---
## Por qué importa

El programa del cine ya está en un servidor. Entre la persona que escribe la dirección y tu código hay cuatro intermediarios, y cada uno falla a su manera. Quien no los conoce busca en su código un error que no está ahí.

## Idea central

**1. El nombre (DNS).** Convierte `cine.example` en una dirección. Un registro `A` apunta a una IP, y un `CNAME`, a otro nombre. Las respuestas se guardan un tiempo (TTL): un cambio no se ve a la vez en todas partes. Antes de una mudanza se baja ese tiempo.

**2. El candado (TLS).** Un certificado demuestra que ese servidor es el de ese nombre, y cifra lo que pasa. Let's Encrypt los da gratis y caducan en semanas: la renovación tiene que ser **automática** y estar vigilada. Casi todas las plataformas se ocupan.

**3. Quien está delante (proxy).** Recibe el `https`, quita el candado y pasa la petición a tu programa por `http`. Tiene una consecuencia que despista: tu programa cree que le hablan por `http` y que todo el mundo viene de la misma IP. Genera enlaces y redirecciones con `http://`, no marca las cookies como seguras y un límite de intentos por IP bloquea a todos a la vez. El proxy cuenta la verdad en cabeceras `X-Forwarded-*`, y Spring las usa si se lo dices:

```yaml
server.request.header.forwarded.strategy: framework
```

Antes de Spring Boot 4.2 se llamaba `server.forward-headers-strategy`, y así lo verás en muchos ejemplos.

**Solo si hay un proxy que las pone él.** Si tu programa está expuesto directamente, cualquiera puede mentir en ellas.

**4. Tu programa.** La plataforma le dice en qué puerto escuchar, a menudo con una variable `PORT`.

**Alojamiento gratuito: lo que no pone en grande.**

- **Se duerme.** Sin visitas durante un rato, se para. La primera persona espera a que arranque: con Java, puede ser más de un minuto.
- **Poca memoria,** a menudo 512 MB. Mide antes.
- **El disco se borra** en cada arranque. Los datos van en la base de datos.
- **La base de datos gratuita puede caducar.** Léelo antes, no después.
- **Si pasa del límite,** ¿se para o se cobra? Si no has dado una tarjeta, se para. Para aprender es lo que quieres.

**Una copia que no se ha restaurado no es una copia.** `pg_dump` saca los datos y `pg_restore` los mete en otra base. Hazlo una vez entero y apunta cuánto tarda. Dos números la definen: cuánto trabajo puedes perder (la edad de la última copia) y cuánto tardas en volver.

**Lo que es público lo visita cualquiera** en minutos, también robots que prueban contraseñas. Datos inventados, cuentas de demostración sin permisos de verdad y nada de Actuator a la vista.

## Error típico

Redirecciones en bucle: el proxy manda a `https`, tu programa cree que va por `http` y manda a `https`, y así hasta que el navegador se rinde. Son las cabeceras del punto 3.

Una IA te recomendará un plan gratuito que dejó de existir hace dos años. Comprueba la página de precios el mismo día.

## Fuentes

- [MDN: qué es un nombre de dominio](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name)
- [Spring Boot: detrás de un proxy](https://docs.spring.io/spring-boot/how-to/webserver.html)
- [Let's Encrypt: cómo funciona](https://letsencrypt.org/how-it-works/)
