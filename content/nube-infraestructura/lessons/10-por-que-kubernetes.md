---
id: por-que-kubernetes
title: "Kubernetes: decir lo que quieres"
minutes: 8
sources:
  - https://kubernetes.io/docs/concepts/overview/
  - https://kubernetes.io/docs/concepts/architecture/
---
## Por qué importa

A las tres de la mañana se quema la máquina donde estaban las clases en directo. Con Compose, alguien se levanta. Con Kubernetes, a los pocos minutos hay otra copia en otra máquina, y te enteras por la mañana. Ese es el trato: tú escribes cómo debe estar y él no para de intentarlo.

## Idea central

**No le das órdenes: le das un deseo.** «Quiero tres copias de esta imagen». Lo guarda, mira cuántas hay y, si no son tres, hace algo. Siempre. Ese bucle (mirar, comparar, corregir) es todo Kubernetes.

De ahí salen sus virtudes y sus sorpresas. Borras un pod y aparece otro: no se ha roto nada, sigue queriendo tres. Cambias algo a mano y alguien aplica el fichero: tu cambio desaparece.

**Las piezas:**

- **Nodo:** una máquina. Tiene sitio para unas cuantas copias.
- **Pod:** una copia de tu programa en marcha. Uno o varios contenedores que viven y mueren juntos. Tiene una dirección que cambia cada vez.
- **Plano de control:** guarda los deseos, decide en qué nodo va cada pod y vigila. Lo gestiona el proveedor, si lo pagas.
- **`kubectl`:** la orden para hablar con él.

```text
kubectl get pods              qué hay
kubectl describe pod X        qué le ha pasado
kubectl logs X                qué dice el programa
kubectl apply -f fichero.yaml este es mi deseo
```

**Un deseo es un fichero.** Todos tienen la misma forma: qué es (`kind`), cómo se llama (`metadata`) y cómo lo quieres (`spec`). Kubernetes añade cómo está (`status`). Comparar las dos últimas es media reparación.

**Espacios de nombres** (*namespaces*): carpetas para separar equipos o entornos. Casi toda orden necesita `-n nombre`, y olvidarlo es la causa más común de «¡pero si no hay nada!».

**Dónde estás.** `kubectl` habla con el clúster que diga tu configuración, que puede ser producción. `kubectl config current-context`, antes de cada cosa que no sea mirar.

**Para aprender y para desarrollar,** `kind` monta un clúster de verdad en tu ordenador, donde cada máquina es un contenedor.

**Cuándo sobra.** Un equipo pequeño con dos programas va mejor con una plataforma que reciba su imagen. Kubernetes se gana su coste con muchos programas y reglas comunes. En muchas empresas ya está, y lo que te toca es **usarlo**, no montarlo.

## Error típico

Arreglar a mano con `kubectl edit`. Funciona hasta el siguiente despliegue, que devuelve lo que dice Git. El cambio se hace en el fichero.

Una IA mezcla versiones: propone objetos que ya no existen. `kubectl apply --dry-run=server` te lo dice sin tocar nada.

## Fuentes

- [Kubernetes: qué es](https://kubernetes.io/docs/concepts/overview/)
- [Kubernetes: las piezas](https://kubernetes.io/docs/concepts/architecture/)
