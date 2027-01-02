---
id: un-pod-que-no-arranca
title: "Un pod que no arranca"
minutes: 10
sources:
  - https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/
  - https://kubernetes.io/docs/tasks/debug/debug-application/determine-reason-pod-failure/
outside:
  open: "Una terminal con kind y kubectl, y un clúster de prueba."
  how: "Crea tres pods rotos con «kubectl create deployment» y las imágenes «nginx:no-existe» y «busybox» (que termina enseguida). Para el tercero, pide «cpu: 500» en un fichero. Averigua el porqué de cada uno solo con «get» y «describe»."
  learn: "A reconocer los tres estados más comunes por su nombre, sin buscar en internet."
---
## Por qué importa

Has desplegado y `kubectl get pods` no dice `Running`. La palabra que sale en su lugar es el diagnóstico, si sabes leerla. Quien no, borra el pod, que vuelve igual, y cambia cosas al azar.

## Idea central

**Siempre en el mismo orden:** el estado, los sucesos, los logs.

```text
kubectl get pods
kubectl describe pod recipes-58bc…      # abajo del todo: Events
kubectl logs recipes-58bc…  --previous  # el intento anterior, el que murió
```

Cada palabra señala un momento distinto:

- **`Pending`:** ningún nodo lo quiere, porque no cabe o pide uno que no existe. En `Events` sale el motivo de cada nodo: «0/3 nodes are available: …».
- **`ErrImagePull` o `ImagePullBackOff`:** no puede descargar la imagen, por el nombre, la etiqueta o un permiso. `Events` dice el nombre exacto que pide.
- **`CreateContainerConfigError`:** falta un Secret, un ConfigMap o una clave. `Events` dice cuál.
- **`ContainerCreating` mucho rato:** espera un disco, un secreto montado o la red. También en `Events`.
- **`CrashLoopBackOff`:** arranca y termina, una y otra vez, con esperas cada vez más largas. Mira `logs --previous` y el código de salida.
- **`Running`, pero `0/1`:** en marcha, y dice que no está listo. Es la sonda *readiness*.
- **`Running`, y `RESTARTS` sube:** se cae a ratos, o algo lo mata. Mira `Last State` en `describe`.

**El código de salida,** en `Last State`:

- **0:** terminó bien. Un programa que tenía que quedarse no se quedó.
- **1:** error del programa. Está en sus logs.
- **137** con `OOMKilled`: pasó el límite de memoria.
- **137** o **143** sin eso: alguien lo paró. Casi siempre, la sonda *liveness*: búscalo en `Events`.

**Los fallos vienen en capas,** como una cebolla. Arreglas la imagen y aparece el secreto que falta; arreglas el secreto y se queda sin memoria. No es que lo estés empeorando: cada capa tapaba la siguiente. Cambia **una cosa cada vez**, y apunta qué decía.

**Si no hay pods,** mira un escalón arriba: `kubectl describe deploy` y `kubectl describe rs`. Ahí sale si los rechaza una norma del clúster.

**Entrar a mirar.** `kubectl exec -it pod -- sh`, si la imagen tiene intérprete. Si no, `kubectl debug -it pod --image=busybox --target=recipes` pone un contenedor con herramientas al lado.

**Los sucesos caducan** en una hora. Si el problema fue anoche, ya no están: hacen falta los logs y las métricas de 2.3.

## Error típico

Leer los logs de un pod en `ImagePullBackOff`. No hay: el programa no ha llegado a existir.

Una IA a la que pegas solo «CrashLoopBackOff» te dará diez causas. Pégale los `Events` y `logs --previous`, y tendrá una.

## Fuentes

- [Kubernetes: depurar pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/)
- [Kubernetes: por qué ha terminado un pod](https://kubernetes.io/docs/tasks/debug/debug-application/determine-reason-pod-failure/)
