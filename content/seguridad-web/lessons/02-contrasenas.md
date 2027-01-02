---
id: contrasenas
title: "Guardar contraseñas sin guardarlas"
minutes: 8
sources:
  - https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html
  - https://pages.nist.gov/800-63-4/sp800-63b.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
---
## Por qué importa

Alguien se lleva una copia de tu base de datos. Si las contraseñas están escritas, no solo entra en tu agenda: entra en el correo y en el banco de quien usaba la misma. Ese día, la diferencia entre un susto y un desastre es cómo las guardaste meses antes.

## Idea central

No necesitas saber la contraseña. Necesitas comprobar que quien la escribe la sabe. Para eso se guarda un ***hash***: un resultado que se calcula en un sentido y no se puede deshacer. Al entrar, calculas el de lo que han escrito y comparas.

No vale cualquiera. SHA-256 es muy rápido, y eso aquí es malo: con una tarjeta gráfica se prueban miles de millones por segundo. Hacen falta dos cosas:

- **Que sea lento a propósito.** bcrypt, scrypt o Argon2 tardan décimas de segundo. Tú lo haces una vez; quien prueba, millones.
- **Sal:** un texto aleatorio distinto para cada persona. Así, dos contraseñas iguales dan resultados distintos y no sirve una tabla ya calculada.

Spring Security trae las dos:

```java
PasswordEncoder encoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();

String stored = encoder.encode(typed);          // {bcrypt}$2a$10$R7xIdoA3…
boolean same = encoder.matches(typed, stored);
```

El texto guardado lleva dentro el método, el coste y la sal. El `{bcrypt}` del principio permite cambiar de método más adelante sin invalidar las antiguas. Nunca se comparan dos hashes con `equals`: con sales distintas no coinciden.

**Qué pedir a la gente.** Las recomendaciones han cambiado, y muchas webs siguen con las viejas. Hoy el NIST dice:

| Sí | No |
| --- | --- |
| Al menos 15 caracteres si es lo único que se pide | Obligar a mezclar mayúsculas, números y símbolos |
| Permitir frases largas, de 64 caracteres o más | Cambiarla cada tres meses sin motivo |
| Rechazar las que ya han salido en filtraciones | Impedir pegarla desde un gestor |

Aquí usamos **bcrypt** porque es el que Spring trae por defecto y no necesita nada más. OWASP prefiere hoy Argon2id para una aplicación nueva y acepta bcrypt con coste 10 o más; si cambias, el prefijo hace el trabajo.

Un detalle de bcrypt: solo admite **72 bytes**, y una `ñ` ocupa dos. El de Spring Security rechaza las más largas con una excepción, así que compruébalo antes y dilo.

La mejor contraseña es la que no guardas: que entre la cuenta de otro (lección 12) o una **llave de acceso** (*passkey*), que además no se puede escribir en una web falsa.

## Error típico

«Cifrar» la contraseña. Lo que se cifra se puede descifrar: quien robe la clave las tiene todas. Una contraseña se resume, no se cifra.

El código que copia una IA suele guardar bien el hash y después devolverlo en la respuesta, porque convierte la entidad entera a JSON. Mira también el log: un `toString()` puede escribir lo que tanto has protegido.

## Fuentes

- [Spring Security: guardar contraseñas](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html)
- [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [OWASP: guardar contraseñas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
