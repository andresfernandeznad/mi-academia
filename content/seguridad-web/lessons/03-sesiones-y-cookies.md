---
id: sesiones-y-cookies
title: "Sesiones y cookies"
minutes: 9
sources:
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies
  - https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
  - https://docs.spring.io/spring-session/reference/configuration/jdbc.html
---
## Por qué importa

HTTP no recuerda nada: cada petición llega como si fuera la primera. Algo tiene que decir «soy la misma persona que entró hace un rato». Quien copie ese algo es esa persona, sin saber su contraseña.

## Idea central

Al entrar, el servidor crea una **sesión**: una ficha con quién eres, guardada en su lado. Al navegador le da solo un número larguísimo y aleatorio, en una **cookie**. El navegador la devuelve sola en cada petición a ese sitio.

```http
Set-Cookie: SESSION=NGU3…; Path=/; HttpOnly; Secure; SameSite=Lax
```

Cada palabra cierra una puerta:

| Atributo | Qué evita |
| --- | --- |
| `HttpOnly` | Que la lea el JavaScript de la página, también uno malicioso |
| `Secure` | Que viaje sin cifrar |
| `SameSite=Lax` | Que se envíe cuando otra web lanza un `POST` a la tuya |

**Cambiar el número al entrar.** Alguien puede colocar en tu navegador una sesión que conoce y esperar a que entres. Si el número sigue siendo el mismo, ahora está dentro contigo. Se llama **fijación de sesión** y se evita dando uno nuevo al entrar. El formulario de Spring Security lo hace solo; si escribes tú la entrada, te toca a ti.

**Salir es borrar la ficha del servidor.** Borrar solo la cookie deja la sesión viva para quien la haya copiado.

**Con dos servidores,** si la ficha está en la memoria de uno, el otro no te conoce: entras, la siguiente petición cae en el segundo y vuelves a la pantalla de entrada. Spring Session la guarda en un sitio común, como la base de datos, sin cambiar tu código. De paso, sobrevive a un reinicio.

**¿Cuánto dura?** Se cierra tras un tiempo sin uso. Para una aplicación de trabajo, una jornada es razonable; para un banco, minutos. Y hay algo que el tiempo no resuelve: si despides a alguien a las 10:00, su sesión no lo sabe. O la buscas y la borras, o compruebas en cada petición que sigue en el equipo.

**¿Y los tokens?** Otra opción es dar al cliente una ficha firmada, un JWT (lección 13). Para una web propia con su servidor, la sesión con cookie es más simple y se puede anular al momento.

## Error típico

Guardar lo que identifica a la persona en `localStorage` «porque es más fácil con Angular». Cualquier JavaScript que se cuele en la página lo lee y se lo lleva. Una cookie `HttpOnly` no se puede leer.

Es, además, lo que propone casi cualquier IA cuando le pides una entrada para una aplicación de una página: un JWT en `localStorage`. Pregúntale cómo se cierra la sesión de un móvil perdido.

## Fuentes

- [MDN: cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- [OWASP: gestión de sesiones](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [Spring Session con JDBC](https://docs.spring.io/spring-session/reference/configuration/jdbc.html)
