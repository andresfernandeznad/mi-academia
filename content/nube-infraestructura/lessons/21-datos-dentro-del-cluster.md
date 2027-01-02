---
id: datos-dentro-del-cluster
title: "Datos dentro del clúster"
minutes: 8
sources:
  - https://kubernetes.io/docs/concepts/storage/persistent-volumes/
  - https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
---
## Por qué importa

La base de datos de pruebas de la cocina es un pod más. Alguien lo borra para «reiniciarlo». Vuelve en diez segundos, limpio y vacío. Las recetas de todo el equipo se han ido con el pod.

## Idea central

El disco de un pod muere con él. Para que algo dure, se pide un **volumen**:

- **PersistentVolumeClaim (PVC):** la petición. «Quiero 5 GB que duren».
- **PersistentVolume (PV):** el disco de verdad. Casi siempre lo crea solo la nube al ver la petición.
- **StorageClass:** de qué tipo, y qué pasa al borrarlo.

**Para una base de datos, un StatefulSet** en vez de un Deployment:

```yaml
kind: StatefulSet
spec:
  serviceName: search
  replicas: 1
  template:
    spec:
      containers:
        - name: search                      # el buscador de recetas
          volumeMounts:
            - { name: data, mountPath: /index }
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 5Gi } }
```

Se diferencia en tres cosas: el pod se llama siempre igual (`search-0`), vuelve con **su** disco, y **nunca hay dos a la vez con el mismo nombre**. Un Deployment, al cambiar de versión, arranca la copia nueva antes de quitar la vieja: dos PostgreSQL sobre los mismos ficheros los corrompen, o el segundo se niega a arrancar.

**La carpeta importa.** Cada imagen guarda sus datos en un sitio, que puede cambiar con la versión. Si montas el disco en otra carpeta, todo parece funcionar y los datos siguen muriendo con el pod. La prueba es una sola: escribe algo, borra el pod y mira si sigue.

**Borrar.** Quitar el StatefulSet no borra los PVC: es a propósito. Borrar el PVC sí suele borrar el disco, porque la mayoría de las StorageClass llevan `reclaimPolicy: Delete`.

**Muchos discos viven en una zona.** Si cae, el pod no puede mudarse con su disco a otra. Repartir copias del programa es fácil; repartir datos es otra cosa.

**¿La base de datos de producción, aquí?** Se puede, con un operador que la entienda (CloudNativePG es uno libre). Exige que alguien del equipo sepa de las dos cosas. Para la mayoría, lo sensato es: gestionada en producción y una sencilla dentro para desarrollo y pruebas. El programa no nota la diferencia, porque solo cambia una dirección.

## Error típico

Creer que un volumen es una copia de seguridad. Guarda fielmente lo que haya, también lo que acabas de borrar.

Una IA pone `replicas: 3` en un StatefulSet de PostgreSQL. Salen tres bases de datos que no se conocen entre sí, cada una con unos datos.

## Fuentes

- [Kubernetes: volúmenes que duran](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)
- [Kubernetes: StatefulSet](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/)
