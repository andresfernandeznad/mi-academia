---
id: un-sistema-varios-sitios
title: "Un mismo sistema en varios sitios"
minutes: 9
sources:
  - https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/
  - https://helm.sh/docs/chart_template_guide/getting_started/
---
## Por qué importa

Hay una carpeta `k8s-pruebas` y otra `k8s-produccion`, copiadas un día. En pruebas se arregló una sonda. En producción, nadie se acordó. Ahora «en pruebas funciona» no significa nada.

## Idea central

Lo común, una vez. Lo que cambia, aparte y a la vista. Dos herramientas:

**Kustomize** viene dentro de `kubectl`. Una base de YAML normal, y capas que la modifican:

```text
k8s/
  base/               deployment.yaml, service.yaml, kustomization.yaml
  overlays/local/     kustomization.yaml
  overlays/prod/      kustomization.yaml, hpa.yaml
```

```yaml
# overlays/prod/kustomization.yaml
resources: [../../base, hpa.yaml]
images:
  - name: recipes
    newName: ghcr.io/fogones/recipes
    newTag: 3f9c2ab
patches:
  - target: { kind: Deployment, name: recipes }
    patch: |
      - op: replace
        path: /spec/template/spec/containers/0/resources/requests/cpu
        value: "1"
```

```text
kubectl kustomize overlays/prod     lo que saldría, sin aplicarlo
kubectl diff -k overlays/prod       en qué se diferencia de lo que hay
kubectl apply -k overlays/prod
```

**Helm** usa plantillas con huecos y un fichero de valores. Es como se reparten los programas de otros: una base de datos, un panel de métricas.

```text
helm template recetas ./chart -f prod.yaml    enseña el YAML
helm upgrade --install recetas ./chart -f prod.yaml
helm rollback recetas 3
```

**Cuál:** Kustomize para lo tuyo, que se lee como YAML. Helm para instalar lo ajeno, o si otros van a instalar lo tuyo. En un trabajo, la que haya.

**Qué es distinto entre sitios, y qué no.** Distinto: etiqueta de la imagen, número de copias, recursos, dirección de la base de datos, puerta de entrada. Igual: sondas, seguridad, espera al despedirse. Si las sondas son distintas, las de producción no las has probado.

**La imagen es la misma.** Se construye una vez, se prueba y **esa** pasa a producción, con la etiqueta de su commit. Reconstruirla para producción es desplegar algo que nadie ha probado.

**Mira siempre el resultado.** Lo que importa no es la plantilla, es el YAML que sale. En una revisión, el `diff` de lo generado dice en diez líneas lo que la plantilla esconde en cien.

## Error típico

Una plantilla con tantas condiciones que nadie sabe qué sale. Cuando una capa cambia más de lo que hereda, sobra la base.

Una IA escribe plantillas de Helm con sangrías que no cuadran: salen válidas y con un campo en el sitio que no es. Genera y lee.

## Fuentes

- [Kubernetes: Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/)
- [Helm: tu primera plantilla](https://helm.sh/docs/chart_template_guide/getting_started/)
