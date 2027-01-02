---
id: desplegar-desde-git
title: "Que Git diga qué hay en marcha"
minutes: 9
sources:
  - https://opengitops.dev/
  - https://argo-cd.readthedocs.io/en/stable/
---
## Por qué importa

«¿Qué versión hay en producción?» Nadie lo sabe seguro. Tres personas tienen permiso para aplicar, y una cambió algo a mano el sábado. La respuesta debería ser: lo que dice la rama principal.

## Idea central

Hay dos maneras de llevar los cambios al clúster:

**Empujar.** El pipeline ejecuta `kubectl apply`. Sencillo, y suficiente al empezar. A cambio, GitHub necesita permiso para entrar en el clúster, y si alguien cambia algo a mano, nadie se entera.

**Tirar (GitOps).** Un programa dentro del clúster (Argo CD o Flux) mira el repositorio y aplica lo que haya. Nadie de fuera necesita entrar. Si alguien toca algo a mano, lo enseña como diferencia o lo devuelve a su sitio. Volver atrás es un `git revert`.

**Un pipeline que empuja, bien hecho:**

```yaml
- run: kubectl kustomize overlays/prod > out.yaml
- run: kubectl apply --dry-run=server -f out.yaml   # ¿lo acepta este clúster?
- run: kubectl diff -f out.yaml || [ $? -eq 1 ]     # 1 es «hay diferencias»
- run: kubectl apply -f out.yaml
- run: kubectl rollout status deploy/recipes --timeout=3m
```

La última línea es la que convierte «aplicado» en «funciona». Si se agota, `kubectl rollout undo` y el trabajo en rojo.

**Para la infraestructura,** dos momentos:

- En la **propuesta de cambio:** `plan`, y el resultado a la vista de quien revisa. Con un rol que solo puede leer.
- Al **fusionar:** `apply` de ese plan, con un rol que puede escribir y que solo sirve desde `main`. En producción, con aprobación de una persona.

Un plan puede enseñar valores delicados: cuidado con dónde se publica si el repositorio es abierto.

**Las migraciones de la base de datos** no van en el arranque de todas las copias sin pensarlo. Flyway pone un cerrojo, así que no se pisan. Pero si tarda, las copias no llegan a estar listas y las mata la sonda de arranque. Las largas van antes, en un trabajo aparte. Y siempre compatibles con la versión anterior, porque durante el cambio conviven las dos.

**Actualizar el clúster** también es un despliegue. Cada versión menor de Kubernetes tiene soporte poco más de un año. Antes de subir se mira qué objetos desaparecen.

**En una urgencia** se puede tocar a mano. Después se lleva a Git. Si no, el siguiente despliegue deshará el arreglo en el peor momento.

## Error típico

Un pipeline en verde porque `apply` contestó bien, con los pods en `CrashLoopBackOff`.

Una IA te monta Argo CD para dos programas. Pregúntale qué problema tuyo resuelve que no resuelva la última línea de arriba.

## Fuentes

- [OpenGitOps: los principios](https://opengitops.dev/)
- [Argo CD: documentación](https://argo-cd.readthedocs.io/en/stable/)
