---
id: configurar-en-kubernetes
title: "Configuración y secretos en el clúster"
minutes: 8
sources:
  - https://kubernetes.io/docs/concepts/configuration/configmap/
  - https://kubernetes.io/docs/concepts/configuration/secret/
---
## Por qué importa

La misma imagen de recetas va en pruebas y en producción. Lo que cambia es adónde se conecta y con qué contraseña. Alguien ha guardado el Secret en Git «porque está cifrado». `echo ZnJlc2FzMjAyNg== | base64 -d` contesta `fresas2026`.

## Idea central

**ConfigMap** para lo que puede leer cualquiera. **Secret** para lo que no. Los dos son listas de nombre y valor, y llegan al programa como variables o como ficheros:

```yaml
env:
  - name: SPRING_DATASOURCE_PASSWORD
    valueFrom:
      secretKeyRef:
        name: database
        key: PASSWORD        # mayúsculas incluidas
envFrom:
  - configMapRef:
      name: recipes          # todas las de golpe
```

Si falta el objeto o esa clave, el pod no arranca y dice `CreateContainerConfigError`.

**Un Secret no está cifrado.** Está en base64, que es solo otra forma de escribir lo mismo. Lo protege quién puede leerlo en el clúster, y que quien lo administra haya activado el cifrado de su almacén. **Nunca va en Git con su valor.** Entonces, ¿de dónde sale?

- **En tu ordenador:** de un `.env` que Git no ve. Kustomize hace el Secret a partir de él.
- **En producción:** de un gestor de secretos. Una pieza del clúster (External Secrets es la habitual) lo lee de allí y crea el Secret. En Git solo va «quiero el secreto llamado tal».
- **Otra escuela:** guardarlo en Git cifrado de verdad, con una clave que no está en Git (Sealed Secrets, SOPS).

**Cambiar un ConfigMap no reinicia nada.** Las variables se leen al arrancar: los pods siguen con el valor viejo hasta que alguien los cambie. Por eso Kustomize y Helm añaden al nombre una huella del contenido (`recipes-4647gc5c45`): si cambia el contenido, cambia el nombre, cambia el molde y salen pods nuevos solos.

**Qué no va aquí.** Lo que es igual en todos los sitios va en el código. Una configuración con doscientas variables no la entiende nadie.

**Para mirar** qué ha recibido de verdad un pod:

```text
kubectl exec deploy/recipes -- env | sort
```

Con cuidado: eso enseña también las contraseñas.

## Error típico

Cambiar el ConfigMap, ver que nada cambia y tocar otra cosa. Mira cuándo arrancó el pod: si es anterior al cambio, no se ha enterado.

Una IA te da el Secret ya escrito, con el valor en base64 y un comentario que dice «cámbialo». Así acaba en la historia de Git.

## Fuentes

- [Kubernetes: ConfigMap](https://kubernetes.io/docs/concepts/configuration/configmap/)
- [Kubernetes: Secret](https://kubernetes.io/docs/concepts/configuration/secret/)
