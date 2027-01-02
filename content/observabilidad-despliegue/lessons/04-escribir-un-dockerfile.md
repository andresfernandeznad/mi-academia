---
id: escribir-un-dockerfile
title: "Escribir un Dockerfile"
minutes: 9
sources:
  - https://docs.docker.com/build/building/best-practices/
  - https://docs.docker.com/build/building/multi-stage/
  - https://docs.docker.com/build/cache/
---
## Por qué importa

La primera imagen del cine pesa 1,2 GB, tarda seis minutos en construirse cada vez y lleva dentro el fichero con las contraseñas. Con las mismas instrucciones en otro orden, tarda diez segundos y no lleva nada que no deba.

## Idea central

Un `Dockerfile` es la receta de una imagen. Este es de un servidor de Node con TypeScript:

```dockerfile
FROM node:24 AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci
COPY src src
RUN npm run build

FROM node:24-alpine
WORKDIR /app
COPY --from=build /build/dist ./
USER node
EXPOSE 3000
CMD ["node", "main.js"]
```

**El orden es la caché.** Docker reutiliza un paso si no ha cambiado él ni lo que copia. Cuando uno cambia, repite ese y todos los siguientes. Por eso se copia primero la lista de dependencias, se instalan, y **después** el código, que cambia cada día. Si copias todo de golpe, cada coma obliga a descargarlo todo.

Ese `dist` funciona solo porque el build lo ha empaquetado todo dentro. Si tu programa carga bibliotecas al ejecutarse, la segunda etapa también necesita `node_modules`, sin las de desarrollo (`npm ci --omit=dev`).

**Dos etapas.** La primera tiene compiladores y herramientas. La segunda parte de cero y solo se lleva el resultado. Pesa menos y hay menos que atacar: si alguien entra, no encuentra un compilador.

**`.dockerignore`** dice qué no se envía a construir. Aquí: `node_modules`, `dist`, `.git`, `.env`. Sin él, un `COPY . .` mete en la imagen tus secretos y lo que compilaste ayer.

**Lo que entra en una capa se queda.** Si un paso copia una clave y el siguiente la borra, sigue en la capa de antes y cualquiera puede sacarla. Con una contraseña en `ENV` o en `ARG` pasa lo mismo: se lee con `docker history`.

**`USER`** cambia el usuario. Sin él, tu programa es root. Hay imágenes que ya traen uno (`node`), y en las demás se crea.

**Corchetes en `CMD` y `ENTRYPOINT`.** `CMD ["node", "main.js"]` ejecuta tu programa directamente. `CMD node main.js` lo lanza desde un intérprete, que se queda en medio y puede no pasarle la señal de parar.

`EXPOSE` solo es documentación: no abre nada.

## Error típico

Partir de la imagen más grande «por si acaso» o de una `:latest`. La primera arrastra cientos de paquetes que no usas, con sus fallos de seguridad. La segunda cambia cuando quiere.

Una IA suele entregar el Dockerfile de un tutorial: una etapa, `COPY . .` y root. Funciona, y por eso pasa. Pídele la caché, las dos etapas y el usuario, y mira el resultado con `docker history`.

## Fuentes

- [Docker: buenas prácticas](https://docs.docker.com/build/building/best-practices/)
- [Docker: construir en varias etapas](https://docs.docker.com/build/building/multi-stage/)
- [Docker: la caché](https://docs.docker.com/build/cache/)
