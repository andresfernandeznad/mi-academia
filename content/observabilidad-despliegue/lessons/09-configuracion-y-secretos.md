---
id: configuracion-y-secretos
title: "Configuración y secretos"
minutes: 8
sources:
  - https://12factor.net/config
  - https://docs.spring.io/spring-boot/reference/features/external-config.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
---
## Por qué importa

Alguien sube al repositorio público la clave de la pasarela de pago del cine. La borra a los dos minutos. Ya es tarde: hay programas que vigilan GitHub y la prueban en segundos. Y aunque nadie la viera, sigue en la historia.

## Idea central

**La prueba:** ¿podrías hacer público el repositorio ahora mismo sin regalar nada? Si no, hay algo dentro que debería estar fuera.

**Configuración** es lo que cambia de un sitio a otro. La imagen es la misma en todos, y cada sitio le da lo suyo, normalmente en **variables de entorno**.

Spring las lee sin que escribas nada. Cualquier propiedad se puede cambiar con una variable: en mayúsculas, los puntos se convierten en guiones bajos y los guiones se quitan.

| En `application.yaml` | Variable |
| --- | --- |
| `spring.datasource.url` | `SPRING_DATASOURCE_URL` |
| `cinema.max-seats` | `CINEMA_MAXSEATS` |

La variable gana al fichero. Así, `application.yaml` tiene valores cómodos para tu ordenador y producción pone los suyos.

**Qué valor por defecto poner:** uno que sirva en desarrollo, o ninguno. Para una contraseña, **ninguno**: si en producción se olvida, es mejor que no arranque a que lo haga con la de pruebas.

**Falla pronto.** Lo que falte o esté mal se comprueba al arrancar, no a las tres de la mañana cuando alguien compra la primera entrada.

**Los secretos llevan más cuidado:**

- Fuera de Git, de la imagen y de los logs. En tu ordenador, en un `.env` que Git ignora; al lado, un `.env.example` con los nombres y valores inventados.
- En GitHub Actions, en «Secrets». En un servidor, en el almacén que ofrezca.
- Uno distinto en cada entorno, con los permisos justos.
- **Se tienen que poder cambiar.** Apunta cómo se hace antes de necesitarlo.

**Si se filtra uno, el orden es este:** primero se **cambia**, para que el filtrado ya no sirva. Después se mira si alguien lo usó. Limpiar la historia de Git viene al final y no sustituye a lo primero.

## Error típico

Tener un `application-prod.yaml` con la contraseña de producción «porque el repositorio es privado». Lo pueden leer todas las personas del equipo, sus portátiles, cada herramienta que lo clona y quien se fue el mes pasado.

Una IA rellena los huecos con `password123` y deja un valor por defecto: `${DB_PASSWORD:admin}`. Parece prudente, y es una puerta abierta el día que alguien olvida la variable.

## Fuentes

- [The Twelve-Factor App: configuración](https://12factor.net/config)
- [Spring Boot: configuración externa](https://docs.spring.io/spring-boot/reference/features/external-config.html)
- [OWASP: gestión de secretos](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
