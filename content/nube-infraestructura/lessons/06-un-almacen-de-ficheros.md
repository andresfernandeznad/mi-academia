---
id: un-almacen-de-ficheros
title: "Los ficheros no van en el disco"
minutes: 9
sources:
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html
---
## Por qué importa

Un alumno sube la foto de su plato. La ve. Su amiga abre la misma página y no hay foto. Recarga: ahora sí. Recarga: ahora no. Hay dos copias del programa, y la foto está en el disco de una.

## Idea central

El disco de un contenedor es suyo y desaparece con él. Lo que tiene que durar o compartirse va en un **almacén de objetos**, como S3. No es un disco: se guarda y se pide por HTTP, con un nombre.

| | Disco | Almacén de objetos |
| --- | --- | --- |
| Lo ve | Una máquina | Todas las copias |
| Cambiar un trozo | Sí | No: se guarda el fichero entero otra vez |
| Carpetas | Sí | No. `2027/01/12.jpg` es un nombre con barras |
| Si se rompe algo | Lo pierdes | Ya está copiado en varios edificios |

**Desde Java** es un cliente y dos llamadas: guardar y pedir. La dirección, la región y las credenciales las lee solo de las variables del entorno o del rol. **No se escriben en el código.**

**Quién entrega el fichero.** Si pasa por tu programa, ocupa su memoria y su red. Para ficheros grandes se da una **dirección firmada**: una URL que tu programa crea, que vale unos minutos y para un solo fichero. El navegador sube o baja directamente. El programa decide quién puede; el almacén mueve los datos.

**El nombre lo pones tú.** Nunca el que trae el usuario: dos personas suben `foto.jpg`, y una sobrescribe a la otra. El identificador de la receta, o uno al azar.

**Lo que se configura siempre:**

- **Acceso público cerrado.** Si algo es público, se sirve por delante con una red de distribución.
- **Versiones,** para recuperar lo que se sobrescribe o se borra por error.
- **Caducidad:** los temporales se borran solos, y lo antiguo pasa a un almacén más barato.

**Un 403 que no es de permisos.** Si pides un fichero que no existe y tu rol no puede **listar** el bucket, S3 contesta 403 en vez de 404: no te dice si existe. Si tu programa distingue «no hay foto» de «algo va mal», necesita `s3:ListBucket`.

**Lo que no es:** una base de datos. Buscar «las fotos de marzo con pescado» recorriendo nombres es lento y se paga por llamada. Los datos, en la base; el fichero, en el almacén, y en la base su nombre.

## Error típico

Montar un disco compartido entre las copias para no tocar el código. Funciona a ratos, ata las copias a una zona y los bloqueos dan sorpresas.

Una IA mete la foto en la base de datos como texto en base64. Ocupa un tercio más, y cada copia de seguridad la arrastra.

## Fuentes

- [AWS: qué es S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html)
- [AWS: direcciones firmadas](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)
