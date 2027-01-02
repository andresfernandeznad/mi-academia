---
id: ficheros-http
title: "Subir y descargar ficheros"
minutes: 7
sources:
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/multipart-forms.html
  - https://www.rfc-editor.org/rfc/rfc6266.html
  - https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Añade el albarán en PDF a una recogida, con límite de tamaño y comprobando el contenido."
  learn: "A aceptar ficheros de desconocidos sin abrir un agujero."
  workshop: true
---
## Por qué importa

«Que puedan adjuntar una foto.» Parece un campo más. Es la única entrada de tu API en la que un desconocido elige el nombre, el tipo, el tamaño y el contenido.

## Idea central

Un fichero no va bien dentro de un JSON: habría que convertirlo a texto y ocuparía un tercio más. Viaja como `multipart/form-data`, un cuerpo partido en trozos, cada uno con su nombre:

```bash
curl -F "foto=@perro.png" http://localhost:8080/fichas/7/foto
```

En Spring, cada trozo es un `MultipartFile`:

```java
@PostMapping("/fichas/{id}/foto")
void upload(@PathVariable String id, @RequestParam MultipartFile foto) throws IOException {
```

El nombre del parámetro es el del trozo. Para probarlo, `MockMvc` tiene `multipart(…)`. No aplica los límites de tamaño, porque los comprueba el servidor: el 413 pruébalo con `curl` o con `@SpringBootTest(webEnvironment = RANDOM_PORT)`.

**No te fíes de nada de lo que llega:**

| Dato | Por qué no | Qué haces |
| --- | --- | --- |
| Nombre (`getOriginalFilename`) | puede ser `../../config.yml` | pon tú el nombre; como mucho, guarda el suyo como texto |
| Tipo (`getContentType`) | lo escribe quien envía | mira los primeros bytes |
| Tamaño | puede ser enorme | límite en la configuración |

Muchos formatos empiezan con una **firma**: un PNG, por los bytes `89 50 4E 47`. Mirarla no demuestra que el fichero sea inofensivo, pero descarta lo que solo ha cambiado de nombre.

Los límites de Spring Boot son 1 MB por fichero y 10 MB por petición:

```properties
spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=6MB
```

Al pasarlos, Spring responde **413** antes de llegar a tu método. Un tipo que no aceptas es un **415**.

**Para descargar**, di qué es y cómo se llama:

```java
var disposition = ContentDisposition.attachment()
        .filename("ficha-7.png", StandardCharsets.UTF_8).build();
return ResponseEntity.ok()
        .contentType(MediaType.IMAGE_PNG)
        .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
        .body(content);
```

`attachment` hace que el navegador lo guarde en vez de abrirlo. Así, un fichero con código no se ejecuta en tu dominio. Usa la clase de Spring: escribir la cabecera a mano falla con tildes y comillas.

**Con ficheros grandes**, no los cargues enteros. Diez personas subiendo 200 MB a un `byte[]` son 2 GB de memoria. Copia desde `getInputStream()` a disco y devuelve un `Resource`. En producción suelen ir a un almacén de objetos, y en la base de datos queda solo la clave.

**¿Generarlo tarda?** Un informe de tres minutos no cabe en una petición: se responde `202` y se consulta después, como en la lección de operaciones largas.

## Error típico

Guardar el fichero en la carpeta pública con el nombre que trae. Alguien sube una página con código y tu propio dominio la sirve.

Las IA comprueban `getContentType().equals("image/png")` y dan la validación por hecha. Es preguntar a quien llama a la puerta si es de fiar.

## Fuentes

- [Spring MVC: multipart](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/multipart-forms.html)
- [RFC 6266: Content-Disposition](https://www.rfc-editor.org/rfc/rfc6266.html)
- [OWASP: subida de ficheros](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
