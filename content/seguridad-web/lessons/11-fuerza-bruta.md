---
id: fuerza-bruta
title: "Cuando prueban contraseñas"
minutes: 8
sources:
  - https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html
---
## Por qué importa

Una tienda sufre una filtración y sus correos y contraseñas acaban en una lista pública. Alguien la prueba entera contra tu pantalla de entrada. No adivina: **sabe** que mucha gente repite. Sin un límite, son miles de intentos por minuto y nadie se entera.

## Idea central

Hay dos ataques distintos:

- **Fuerza bruta:** muchas contraseñas contra una cuenta.
- **Relleno de credenciales:** una contraseña ya conocida contra cada una de muchas cuentas.

Ninguna medida sola para los dos:

| Medida | Qué para | Qué cuesta |
| --- | --- | --- |
| Contar fallos **por cuenta** | La fuerza bruta | Alguien puede bloquear a otra persona fallando a propósito |
| Contar **por dirección IP** | Muchas cuentas desde un sitio | Una oficina entera comparte IP; un atacante usa miles |
| Rechazar contraseñas filtradas | El relleno | Una consulta al crearla |
| **Segundo factor** | Casi todo | Un paso más para la persona |

El primer coste se reduce con esperas cortas que crecen, en lugar de bloquear «hasta que llame». Y deja siempre otra salida, como recuperar la cuenta por correo.

El contador tiene que estar donde lo vean **todos** tus servidores. En la memoria de uno, con dos copias hay el doble de intentos, y un reinicio lo pone a cero.

**No digas quién existe.** «Ese correo no está registrado» regala la mitad del trabajo. La misma respuesta para los dos casos:

```text
Correo o contraseña incorrectos
```

Cuidado con las pistas que no son texto:

- **El tiempo.** Si con un correo desconocido respondes en 2 ms, y con uno real calculas el hash y tardas 100, se nota. Spring Security calcula uno de mentira cuando no encuentra a la persona, si usas su `AuthenticationManager`.
- **El código.** Un 401 para unos y un 429 solo para los que existen también lo cuenta.
- **Otras puertas.** «Recuperar contraseña» y «crear cuenta» dicen lo mismo si no tienes cuidado.

**El segundo factor** pide además algo que tienes. Un código por SMS es mejor que nada, pero se puede interceptar. Una aplicación de códigos es mejor, y una *passkey* es la única de las tres que no funciona en una web falsa.

**Entérate.** Cien fallos en un minuto, o una entrada desde otro país, merecen un aviso. Si no lo registras, lo sabrás por un cliente.

## Error típico

Confiar en un captcha. Retrasa a los programas sencillos y molesta a las personas; hay servicios que los resuelven por céntimos.

Una IA a la que pides «limita los intentos» suele escribir un `ConcurrentHashMap` en el controlador. En la demo funciona. Pregúntale qué pasa con dos servidores, y quién borra las entradas: un atacante que prueba correos inventados lo llena.

## Fuentes

- [OWASP: autenticación](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP: relleno de credenciales](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
