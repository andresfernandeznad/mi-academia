---
id: integracion-continua
title: "Integración continua con GitHub Actions"
minutes: 9
sources:
  - https://docs.github.com/en/actions/get-started/understand-github-actions
  - https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
  - https://martinfowler.com/articles/continuousIntegration.html
---
## Por qué importa

Dos personas cambian el precio de las entradas la misma semana, cada una en su rama. Las dos tienen sus tests en verde. Al juntarlas, el precio sale mal, y se descubre el día del estreno. Integrar es juntar lo de todos; hacerlo de forma continua es hacerlo varias veces al día, y que una máquina compruebe cada vez.

## Idea central

Un **workflow** es un fichero en `.github/workflows/`. Dice cuándo y qué se ejecuta:

```yaml
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  lint:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: '24'
          cache: npm
      - run: npm ci
      - run: npm run lint
```

- **`on`:** qué lo despierta. Con `pull_request` se comprueba una propuesta antes de juntarla, ya mezclada con la rama de destino.
- **`jobs`:** cada trabajo es una **máquina nueva y vacía**. Van a la vez, salvo que uno diga `needs: lint`; entonces espera, y si el otro falla no se ejecuta.
- **`steps`:** van en orden, en la misma máquina. `run` es una orden; `uses`, una acción que escribió otra persona.

**Entre trabajos no se comparte nada.** Para pasar un fichero se sube con `actions/upload-artifact` y se baja en el otro. Para no descargar las mismas bibliotecas cada vez, está la caché.

**Los interruptores que conviene poner siempre:**

- `permissions`, con lo mínimo.
- `timeout-minutes`. Sin él, un trabajo colgado dura hasta seis horas.
- `concurrency`. Si subes tres veces seguidas, solo interesa la última. Para desplegar, en cambio, no se cancela a la mitad: se espera turno.
- `paths`, para no probar la API cuando solo cambia el manual.

**Condiciones:** `if: github.ref == 'refs/heads/main'` en un trabajo hace que solo se ejecute en esa rama.

**Lo que hace que sirva:** que sea rápido (diez minutos como mucho), que se pueda repetir todo en tu ordenador con las mismas órdenes, y que **un rojo en `main` se arregle antes que cualquier otra cosa**. Si se convive con él, deja de avisar.

## Error típico

Escribir la lógica en el YAML: cuarenta líneas de órdenes que solo se pueden probar subiendo un commit. Ponla en un script o en Maven, y que el workflow lo llame.

Una IA escribe versiones de acciones de cuando aprendió (`checkout@v3`) y se inventa opciones que suenan bien. Mira cada acción en su repositorio.

## Fuentes

- [GitHub: entender Actions](https://docs.github.com/en/actions/get-started/understand-github-actions)
- [GitHub: sintaxis de un workflow](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- [Martin Fowler: integración continua](https://martinfowler.com/articles/continuousIntegration.html)
