---
id: que-es-un-contenedor
title: "Qué es un contenedor"
minutes: 8
sources:
  - https://docs.docker.com/get-started/docker-overview/
  - https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/
---
## Por qué importa

«En mi ordenador funciona». El servidor del cine tiene otra versión de Java, le falta una fuente para imprimir las entradas y su reloj está en otra zona horaria. Un contenedor lleva todo eso dentro: lo que pruebas es lo que se ejecuta.

## Idea central

Hay tres palabras que se confunden:

- **Imagen:** un paquete con tu programa y todo lo que necesita del sistema. No cambia nunca. Es como una clase.
- **Contenedor:** una imagen en marcha. Puedes tener diez de la misma. Es como un objeto.
- **Registro:** el almacén de imágenes, como Docker Hub o el de GitHub (`ghcr.io`).

**No es una máquina virtual.** Es un proceso normal del ordenador, con dos cosas que le pone el núcleo de Linux: **aislamiento** (ve sus propios ficheros, su propia red y sus propios procesos) y **límites** (cuánta memoria y CPU puede usar). Por eso arranca en milisegundos. En Windows y en Mac hay una máquina Linux escondida donde viven.

**Una imagen son capas.** Cada paso de su construcción guarda solo lo que cambió respecto al anterior. Las capas se comparten: si dos imágenes parten de la misma base, esa parte se descarga una vez.

**Lo que escribe un contenedor desaparece con él.** Encima de la imagen hay una capa fina donde escribe, y se borra con `docker rm`. Lo que tenga que durar va en un **volumen**, que vive aparte.

**Su red es suya.** Dentro del contenedor, `localhost` es el propio contenedor: ni tu ordenador ni el de al lado. Para llegar a él desde fuera hay que publicar el puerto: `-p 8080:80` lleva el 8080 de tu ordenador al 80 de dentro.

**Cada uno trae su ambiente:** usuario, variables, zona horaria, idioma. Casi todas las imágenes van en UTC. Un programa que pregunta «qué día es hoy» sin decir dónde puede cambiar de respuesta al meterlo en un contenedor.

**El nombre de una imagen** es `registro/dueño/nombre:etiqueta`. La etiqueta se puede mover a otra imagen: `node:24` no será la misma el mes que viene. Lo que no cambia es su huella, `@sha256:…`.

## Error típico

Entrar en el contenedor, arreglar algo a mano y darse por contento. Se pierde en el siguiente arranque. El arreglo va en la receta de la imagen.

Otro clásico, que una IA repite mucho: poner `localhost` como dirección de la base de datos. En tu ordenador iba bien, y dentro del contenedor no hay ninguna base de datos.

## Fuentes

- [Docker: visión general](https://docs.docker.com/get-started/docker-overview/)
- [Docker: las capas de una imagen](https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/)
