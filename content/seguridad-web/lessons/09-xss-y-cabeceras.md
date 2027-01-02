---
id: xss-y-cabeceras
title: "XSS, HTTPS y cabeceras de seguridad"
minutes: 9
sources:
  - https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
  - https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html
---
## Por qué importa

En el campo «motivo de la visita», alguien escribe un trozo de HTML con JavaScript. Nadie lo nota hasta que la encargada abre la lista: el código se ejecuta **en su navegador, con su sesión**, y puede hacer todo lo que ella puede.

## Idea central

Eso es **XSS**, *cross-site scripting*: un dato se interpreta como código. La defensa principal no es prohibir caracteres al entrar, sino **escapar al mostrar**: convertir `<` en `&lt;` para que se vea y no se ejecute. Depende de dónde se pinta, así que se hace ahí.

Angular lo hace solo con `{{ visit.reason }}`, y limpia el HTML que pones con `[innerHTML]`. Las grietas son las puertas de atrás:

- `bypassSecurityTrustHtml` y similares: le dices «fíate». Solo con contenido que escribes tú.
- Tocar el DOM por tu cuenta: `elementRef.nativeElement.innerHTML = …`.
- Una API que devuelve HTML construido con datos de la gente.

Con XSS caen otras defensas: el código corre en tu página, así que **puede leer el token CSRF** y hacer peticiones válidas. `HttpOnly` evita que se lleve la cookie, no que la use ahí mismo.

**Segunda capa: CSP.** Una cabecera que dice al navegador de dónde acepta código:

```http
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
```

Con esto, un `<script>` incrustado no se ejecuta aunque se cuele. Empieza con `Content-Security-Policy-Report-Only`, que avisa sin bloquear, y añade lo que tu web necesite de verdad.

**HTTPS siempre.** Sin él, cualquiera en la misma wifi lee la cookie. `Strict-Transport-Security` (HSTS) hace que el navegador no vuelva a intentarlo sin cifrar. Cuidado al activarla: no hay marcha atrás rápida.

Spring Security ya pone varias cabeceras sin que hagas nada:

| Cabecera | Qué evita |
| --- | --- |
| `X-Content-Type-Options: nosniff` | Que el navegador «adivine» que un fichero es JavaScript |
| `X-Frame-Options: DENY` | Que otra web meta la tuya en un marco invisible y robe clics |
| `Cache-Control: no-store` y otras | Que los datos queden en una caché |
| `Strict-Transport-Security` | Volver a HTTP. Solo la envía si la petición llegó por HTTPS |

La CSP no la pone: depende de tu web.

## Error típico

Limpiar al guardar: borrar los `<` antes de meterlos en la base de datos. Estropea datos legítimos («potencia < 20 dBm») y se olvida en cuanto hay otra entrada, como una importación.

Cuando Angular se niega a pintar algo, una IA suele responder con `bypassSecurityTrustHtml`. El mensaje desaparece porque has apagado la alarma. Pregunta de dónde sale ese HTML.

## Fuentes

- [MDN: XSS](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS)
- [MDN: CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [Spring Security: cabeceras](https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html)
