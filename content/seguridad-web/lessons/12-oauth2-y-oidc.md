---
id: oauth2-y-oidc
title: "Entrar con la cuenta de otro: OAuth 2 y OIDC"
minutes: 10
sources:
  - https://www.rfc-editor.org/rfc/rfc9700.html
  - https://docs.spring.io/spring-security/reference/servlet/oauth2/login/core.html
  - https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Federated_identity
---
## Por qué importa

El operador ya tiene cuentas de Google para todo el equipo, con segundo factor y alguien que las da de baja. Si la agenda guarda sus propias contraseñas, hay dos sitios que proteger y uno del que siempre se olvidan cuando alguien se va.

## Idea central

Dos cosas con nombres parecidos:

- **OAuth 2.0** es **delegar permiso**: dejar que una aplicación lea tu calendario sin darle tu contraseña.
- **OpenID Connect** (OIDC) se apoya en él para **decir quién eres**. Es el «Entrar con Google».

Cuatro papeles: la persona, tu aplicación (*client*), quien guarda las cuentas (*authorization server* o proveedor) y, si hay, la API con los datos (*resource server*).

El camino recomendado, el **código de autorización con PKCE**:

1. Tu aplicación lleva el navegador al proveedor, con un `state` aleatorio y el resumen de un secreto recién creado (*code challenge*).
2. La persona entra **allí**. Tu aplicación no ve la contraseña.
3. El proveedor devuelve el navegador a una dirección tuya **registrada antes**, con un código de un solo uso.
4. Tu servidor cambia ese código por los tokens. Presenta el secreto original, para demostrar que es quien empezó.

¿Por qué tantos pasos? El código viaja por el navegador, donde puede quedar en el historial, así que por sí solo no sirve. El `state` evita que alguien termine en tu navegador una entrada que empezó en el suyo.

Lo que recibes:

| Token | Para quién | Qué es |
| --- | --- | --- |
| *ID token* | Tu aplicación | Quién ha entrado. Es un JWT firmado |
| *Access token* | La API | Un permiso, con poca duración |
| *Refresh token* | El proveedor | Sirve para pedir otro *access token*. Guárdalo como una contraseña |

En Spring Boot son la dependencia de cliente OAuth 2, el identificador y el secreto en la configuración, y `oauth2Login()`. Después tienes una **sesión normal**, con su cookie.

**Saber quién es no dice qué puede hacer.** Cualquiera con una cuenta de Google puede completar ese camino. Tu aplicación decide después si esa persona es del equipo y con qué rol. Identifícala por `sub`, que no cambia, y no por el correo, que se puede reasignar.

**¿Lo montas tú?** Usar un proveedor, sí, casi siempre en una empresa. Escribir uno propio, no.

## Error típico

Usar el *access token* como prueba de identidad: «me ha llegado uno de Google, así que es Ana». Puede haberlo pedido otra aplicación. Para eso está el *ID token*, que dice **para quién** se emitió.

Las IA todavía proponen el flujo implícito, que entrega el token directamente en la URL, o pedir la contraseña de Google en un formulario propio. Las buenas prácticas actuales, el RFC 9700, desaconsejan el primero y prohíben lo segundo.

## Fuentes

- [RFC 9700: buenas prácticas de OAuth 2.0](https://www.rfc-editor.org/rfc/rfc9700.html)
- [Spring Security: entrar con OAuth 2](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/core.html)
- [MDN: identidad federada](https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Federated_identity)
