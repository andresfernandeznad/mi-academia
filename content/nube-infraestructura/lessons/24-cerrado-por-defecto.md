---
id: cerrado-por-defecto
title: "Cerrado por defecto"
minutes: 9
sources:
  - https://kubernetes.io/docs/concepts/security/pod-security-standards/
  - https://kubernetes.io/docs/concepts/services-networking/network-policies/
---
## Por qué importa

Un fallo en una biblioteca de imágenes permite ejecutar órdenes dentro del pod de las miniaturas. ¿Qué puede hacer quien entra? Por defecto: ser administrador del contenedor, dejar programas escritos, hablar con la base de datos de pagos y preguntar cosas al clúster. Nada de eso le hacía falta a las miniaturas.

## Idea central

No se trata de que nadie entre, sino de que entrar sirva de poco. Tres cierres:

**1. El pod, con lo mínimo.**

```yaml
spec:
  automountServiceAccountToken: false      # sin llave para hablar con el clúster
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: recipes
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: [ALL] }
```

Con `readOnlyRootFilesystem`, lo que tenga que escribir va en una carpeta temporal (`emptyDir` en `/tmp`). Spring la necesita.

Kubernetes define tres niveles: *privileged*, *baseline* y *restricted*. Se exigen con una etiqueta en el espacio de nombres, y a partir de ahí rechaza lo que no cumpla:

```text
kubectl label ns cocina pod-security.kubernetes.io/enforce=restricted
```

Antes de exigirlo, prueba con `warn` en vez de `enforce`: avisa sin romper.

**2. La red, con lista de invitados.** Sin reglas, cualquier pod habla con cualquiera. Una **NetworkPolicy** que elige un pod cierra para él todo lo que no permita:

```yaml
kind: NetworkPolicy
spec:
  podSelector: { matchLabels: { app: recipes-db } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: recipes } } }]
      ports: [{ port: 5432 }]
```

Las reglas solo suman permisos. Si cierras también la **salida**, acuérdate del DNS (puerto 53): sin él, ningún nombre se resuelve y parece que falla todo.

**Alguien tiene que aplicarlas.** Lo hace la pieza de red del clúster, y no todas lo hacen. Se aplican sin error y no protegen. Comprueba con un pod que **no** deba entrar.

**3. Quién puede tocar el clúster (RBAC).** Un **Role** lista acciones sobre objetos en un espacio de nombres; un **RoleBinding** se lo da a alguien.

```text
kubectl auth can-i delete secrets -n cocina --as=system:serviceaccount:cocina:deployer
```

El pipeline puede cambiar Deployments, no leer Secrets de otros. Y ojo: quien puede crear pods puede montar en uno cualquier Secret de ese espacio de nombres.

**La imagen también cuenta:** pequeña, sin herramientas de más, y revisada por fallos conocidos en el pipeline.

## Error típico

Cerrar la entrada de la base de datos y no probar las dos cosas: que el intruso no entra, y que el programa sí.

Una IA que ve un `permission denied` propone `runAsUser: 0` o `privileged: true`. Casi siempre es una carpeta sin permiso de escritura.

## Fuentes

- [Kubernetes: niveles de seguridad de un pod](https://kubernetes.io/docs/concepts/security/pod-security-standards/)
- [Kubernetes: reglas de red](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
