---
id: diagnosticar-peticion
title: "¿De quién es el fallo?"
minutes: 9
sources:
  - https://curl.se/docs/httpscripting.html
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Reproduce cada aviso con curl -v y anota de qué lado está antes de abrir el código."
  learn: "A situar un fallo en el cliente, la red o el servidor con pruebas."
  workshop: true
---
## Por qué importa

«La API no va.» El mensaje llega así, sin más, a las once de la mañana. Puede ser la web, la red, el proxy, tu código o un servicio de otro. Empezar por tu código es apostar.

## Idea central

**1. Consigue la petición exacta.** No una parecida. En el navegador, abre las herramientas de desarrollo, pestaña de red, botón derecho sobre la petición y *Copiar como cURL*. Ahí están la dirección real, las cabeceras y el cuerpo.

Antes de pegarla en un chat o en una incidencia, **borra `Cookie` y `Authorization`**: quien las tenga entra como esa persona.

**2. Reprodúcela con `curl -v`** y lee por orden:

```
* Connected to localhost (127.0.0.1) port 8080   ← hay alguien escuchando
> POST /reservas HTTP/1.1                         ← lo que envías
> Content-Type: application/json
< HTTP/1.1 503                                    ← lo que contesta
< Server: nginx
```

Las líneas con `>` van y las de `<` vuelven. Mira cuál falta:

| Qué ves | Dónde está el fallo |
| --- | --- |
| `Could not resolve host` | el nombre está mal o falla el DNS |
| `Connection refused` | nadie escucha en ese puerto |
| Se queda esperando | red, cortafuegos o servidor atascado |
| Error de certificado | TLS, antes de llegar a la aplicación |
| Un 4xx o 5xx | alguien ha contestado: ¿quién? |

**3. ¿Quién ha contestado?** Un `502`, `503` o `504` suele escribirlo lo que hay **delante** de la aplicación, como un proxy. Las pistas son la cabecera `Server`, el formato del cuerpo (HTML cuando tu API responde JSON) y si tu registro tiene esa petición. Si no la tiene, no llegó.

**4. Cambia una sola cosa cada vez.** ¿Funciona con `curl` y no en la web? Compara las dos peticiones línea a línea: la diferencia es la causa. Con otro dato, otro usuario, sin el proxy.

**5. Escribe lo que has demostrado**, no lo que sospechas: «la petición llega sin esta cabecera; con ella, responde 200».

Cuando solo falla en el navegador y la consola habla de **CORS**, el servidor sí pudo contestar: es el navegador el que no entrega la respuesta a la página, porque el servidor no lo ha autorizado. `curl` no aplica esa regla. Cómo se resuelve sin abrir la puerta a todos está en *Seguridad web*.

## Error típico

Probar con `curl` una petición escrita de memoria, ver un 200 y contestar «a mí me funciona». No has reproducido nada: has hecho otra petición.

Las IA, ante un error de red, suelen proponer desactivar la comprobación del certificado (`curl -k`) o permitir todos los orígenes. El síntoma desaparece y dejas un agujero.

## Fuentes

- [curl: HTTP scripting](https://curl.se/docs/httpscripting.html)
- [MDN: códigos de estado](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
