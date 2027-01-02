---
id: una-imagen-por-commit
title: "Una imagen por commit"
minutes: 7
sources:
  - https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry
  - https://docs.github.com/en/actions/concepts/security/github_token
---
## Por qué importa

Son las nueve y la venta de entradas falla. Hay que volver a la versión de ayer. ¿Cuál era? En el servidor pone `cine:latest`. La de ayer también se llamaba así.

## Idea central

Cada imagen que se publica lleva un nombre que no se repite. El más útil es el commit del que sale:

```text
ghcr.io/cine-central/seats:3f9c2ab7…
```

Con eso, «¿qué hay en producción?» tiene una respuesta exacta, y se puede abrir el código que la hizo. Volver atrás es desplegar el nombre de antes, que sigue en el registro.

**El recorrido completo:**

1. El trabajo de los tests pasa.
2. Otro trabajo, que espera al primero con `needs`, construye la imagen y la sube al registro.
3. El despliegue dice: «pon en marcha la `3f9c2ab`».
4. La misma imagen pasa de pruebas a producción. **No se vuelve a construir.**

**Con qué permiso se sube.** GitHub da a cada ejecución una llave temporal, `GITHUB_TOKEN`, que caduca al terminar. Para `ghcr.io` basta con ella y con pedir `packages: write` en **ese** trabajo. No hace falta crear una clave personal, que dura meses y abre mucho más.

```yaml
- run: echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
  env:
    TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

La contraseña entra por la entrada estándar porque lo que va en la orden puede verse en la lista de procesos.

**Quién publica.** Un `pull_request` comprueba, pero no publica: todavía es una propuesta. El trabajo que sube la imagen lleva una condición para ejecutarse solo desde la rama que toca.

**Dos detalles del registro de GitHub.** El nombre va en minúsculas, también tu usuario. Y una imagen nueva es **privada** hasta que la haces pública en su página; con la etiqueta `org.opencontainers.image.source` queda unida a su repositorio.

**¿Y `latest`?** No significa «la última»: es una etiqueta como otra, la que se usa cuando no dices ninguna. Como nombre de más no molesta. Como único nombre, te deja sin historia.

## Error típico

Construir una imagen para pruebas y otra para producción, «con otra configuración». Ya no es lo mismo que probaste: entre las dos puede haber cambiado una biblioteca. La configuración entra al arrancar.

Una IA suele dar `permissions: write-all` o pedirte una clave personal en cuanto ve un `denied`. Lo que falta casi siempre es una línea: `packages: write` en el trabajo que sube.

## Fuentes

- [GitHub: el registro de contenedores](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)
- [GitHub: la llave GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token)
