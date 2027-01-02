---
id: deployment-y-service
title: "Las dos piezas de cada programa"
minutes: 9
sources:
  - https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
  - https://kubernetes.io/docs/concepts/services-networking/service/
outside:
  open: "Una terminal con Docker en marcha, y kind y kubectl instalados."
  how: "Crea un clúster con «kind create cluster --name prueba». Guarda los dos objetos del ejemplo en «web.yaml» con la imagen «nginx:alpine» y el puerto 80, aplícalo y mira qué pasa al borrar un pod. Termina con «kind delete cluster --name prueba»."
  learn: "A ver con tus ojos que Kubernetes repone lo que falta, y quién apunta a quién por las etiquetas."
---
## Por qué importa

Nueve de cada diez ficheros de Kubernetes que tocarás en un trabajo son estos dos. Quien los lee con soltura puede cambiar una versión, añadir una variable o averiguar por qué un servicio no responde.

## Idea central

**Deployment: cuántas copias quiero, y de qué.**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: recipes
spec:
  replicas: 2
  selector:
    matchLabels: { app: recipes }
  template:                       # el molde de cada pod
    metadata:
      labels: { app: recipes }
    spec:
      containers:
        - name: recipes
          image: ghcr.io/fogones/recipes:3f9c2ab
          ports:
            - containerPort: 8080
```

**Service: un nombre fijo para copias que cambian.** Los pods nacen y mueren con direcciones nuevas. El Service da un nombre y reparte entre los que estén listos:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: recipes
spec:
  selector: { app: recipes }      # a quién reparte
  ports:
    - port: 80                    # donde llamas
      targetPort: 8080            # donde escucha el contenedor
```

Dentro del clúster, `http://recipes` ya funciona.

**Se unen por etiquetas, no por nombres.** El Service busca pods con `app: recipes`. Si en uno pone `recipe`, no hay error: hay un Service que no lleva a ningún sitio. Las etiquetas salen en tres lugares: el `selector` del Deployment, el molde y el `selector` del Service. Los tres tienen que encajar.

**Por debajo hay un escalón más.** El Deployment crea un **ReplicaSet** por cada versión del molde, y este crea los pods. Por eso un pod se llama `recipes-58bcbf65f5-9q4pm`: programa, versión del molde y copia. Cambiar el molde crea un ReplicaSet nuevo; cambiar `replicas`, no.

**Aplicar y mirar:**

```text
kubectl apply -f recipes.yaml
kubectl get deploy,rs,pods
kubectl rollout status deploy/recipes
```

`apply` contesta «configured» en cuanto apunta tu deseo. **No significa que funcione.** Lo dice `rollout status`.

**La imagen.** En el clúster no está lo que construyes en tu ordenador: la descarga cada nodo de un registro. Con `:latest`, además, la pide siempre de nuevo y nadie sabe cuál hay. En `kind`, las imágenes locales se meten con `kind load docker-image`.

**Cuándo la descarga** lo dice `imagePullPolicy`. Si no lo escribes, Kubernetes lo decide al crear el objeto: `Always` con `:latest`, e `IfNotPresent` con cualquier otra etiqueta. Y ahí se queda: cambiar después la etiqueta no lo cambia. Un `ErrImagePull` con la imagen ya dentro del nodo suele ser eso.

## Error típico

Poner `replicas: 1` y pensar que ya está «en alta disponibilidad». Repone la copia, sí, pero durante ese minuto no hay nadie.

Una IA te da un pod suelto (`kind: Pod`) para desplegar. Si muere, nadie lo repone.

## Fuentes

- [Kubernetes: Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Kubernetes: Service](https://kubernetes.io/docs/concepts/services-networking/service/)
