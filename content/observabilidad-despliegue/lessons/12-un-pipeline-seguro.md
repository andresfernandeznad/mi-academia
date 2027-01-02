---
id: un-pipeline-seguro
title: "Un pipeline seguro"
minutes: 8
sources:
  - https://docs.github.com/en/actions/reference/security/secure-use
  - https://docs.github.com/en/code-security/concepts/supply-chain-security/about-dependabot-version-updates
---
## Por qué importa

Tu pipeline puede publicar en producción y lee tus secretos. Quien consiga ejecutar algo ahí dentro no necesita atacar la web del cine: se la entregas tú. Ya ha pasado con acciones muy usadas, cuando alguien cambió su contenido sin que cambiara su etiqueta.

## Idea central

Hay cuatro puertas que cerrar.

**1. Lo que puede hacer.** Arriba del todo, `permissions: contents: read`. Cada trabajo que necesite más lo pide para él.

**2. El código de otros.** `uses: alguien/accion@v2` ejecuta lo que hoy tenga esa etiqueta, y su autor la puede mover. Con el commit entero no cambia:

```yaml
- uses: alguien/accion@8f4b7f84864484a7bf31766abe9204da3cbe65b3 # v2.1.0
```

El comentario es para las personas. Si te da confianza GitHub, las suyas (`actions/…`) pueden ir con etiqueta. Y muchas acciones sobran: si son dos órdenes, escríbelas.

**3. El código de desconocidos.** En un repositorio público, cualquiera propone un cambio, también en el workflow. Con `pull_request`, GitHub lo ejecuta sin secretos y solo con lectura. `pull_request_target` lo ejecuta **con** tus secretos: si además descargas el código de la propuesta, has dejado entrar a cualquiera.

**4. Los textos.** El título de una propuesta lo escribe quien quiera. Si lo metes en una orden, lo ejecutas:

```yaml
- run: echo "Revisando ${{ github.event.pull_request.title }}"   # mal
- run: echo "Revisando $TITLE"                                    # bien
  env:
    TITLE: ${{ github.event.pull_request.title }}
```

En la primera, GitHub pega el texto **antes** de que el intérprete lea la línea. Un título con `$(curl …)` se ejecuta. En la segunda es solo el valor de una variable.

**Lo que metes en la imagen también cuenta.** Las bibliotecas y la imagen base tienen fallos conocidos que se van publicando. Dependabot propone las subidas de versión, también de las acciones y de los Dockerfile. Un analizador como Trivy dice qué fallos conocidos lleva tu imagen. No se trata de llegar a cero: mira si es grave, si hay versión que lo arregle y si tu programa usa esa parte.

**Desplegar en la nube sin guardar su clave.** Muchos proveedores aceptan que GitHub responda por tu workflow con un permiso de minutos (OIDC). Es mejor que una clave eterna guardada en «Secrets».

## Error típico

Tratar el YAML como si no fuera código. Nadie lo revisa, y es el que tiene más permisos de todo el repositorio.

Una IA usa `pull_request_target` para «arreglar» que una propuesta no tenga acceso a los secretos. No lo arregla: quita la protección.

## Fuentes

- [GitHub: uso seguro de Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub: Dependabot](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-dependabot-version-updates)
