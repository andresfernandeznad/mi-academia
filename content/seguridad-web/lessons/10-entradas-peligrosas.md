---
id: entradas-peligrosas
title: "Entradas que se convierten en órdenes"
minutes: 9
sources:
  - https://top10.owasp.org/2025/A05_2025-Injection/
  - https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  - https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
---
## Por qué importa

La agenda permite subir una foto de la instalación y pegar el enlace al plano del edificio. Dos comodidades. Por la primera, alguien escribe un fichero donde no debía; por la segunda, hace que **tu servidor** visite una dirección interna que desde fuera no se ve.

## Idea central

Todos estos fallos tienen la misma forma: **mezclas una orden tuya con un texto de otra persona**, y quien lo ejecuta no distingue una parte de la otra. La solución también se repite: mandar el dato aparte y, si no se puede, elegir de una lista.

| Dónde | Qué pasa | Qué hacer |
| --- | --- | --- |
| SQL | `"… where town = '" + town + "'"` | Parámetros, siempre |
| Nombre de columna u orden | Un parámetro no sirve ahí | Un `Map` de opciones permitidas a columnas |
| Programa del sistema | `"convert " + name` en una shell | `ProcessBuilder` con argumentos separados, o una biblioteca |
| Ruta de fichero | `../../config` | No usar el nombre que llega: genera tú uno |

**Una URL que llega de fuera.** Si tu servidor la descarga, puede ser `http://localhost:8080/admin` o la dirección interna desde la que una nube reparte credenciales. Se llama **SSRF**. Lo seguro es admitir una **lista de dominios**. Comprobar solo el texto no basta: un dominio cualquiera puede apuntar a una dirección interna, o redirigir a ella. Valida la dirección final y no sigas redirecciones.

**Un fichero que llega de fuera:**

- Ponle tú el nombre y guárdalo **fuera** de lo que se sirve como web.
- Limita el tamaño. Spring Boot corta en 1 MB por fichero si no dices otra cosa.
- No te fíes de la extensión ni del `Content-Type`: los escribe quien envía. Comprueba que es de verdad una imagen.
- Al servirlo, hazlo como descarga o desde otro dominio.

**Los números también.** `limit=1000000` no inyecta nada y tumba tu servidor. Todo lo que entra tiene un **tipo, un tamaño y un rango**: un máximo por página, una longitud, un límite de elementos en una lista.

Validar la forma y separar el dato son cosas distintas, y hacen falta las dos. Un apellido como `O'Brien` es válido y, pegado en SQL, rompe la consulta.

**Mostrar errores** es dar pistas. Hacia fuera, un mensaje genérico; el detalle, al log.

## Error típico

Filtrar por palabras prohibidas: rechazar lo que lleve `DROP` o `..`. Siempre hay otra manera de escribirlo, y de paso bloqueas a gente normal. Decide qué **sí** admites.

Una IA usa parámetros en las consultas normales y vuelve a concatenar en cuanto algo es dinámico: un `ORDER BY`, un filtro opcional, un nombre de tabla. Busca `+` y `formatted` cerca de cualquier SQL.

## Fuentes

- [OWASP A05: inyección](https://top10.owasp.org/2025/A05_2025-Injection/)
- [OWASP: evitar SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP: subir ficheros](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
