---
id: un-servicio-que-no-contesta
title: "Un servicio que no contesta"
minutes: 8
sources:
  - https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/
  - https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/
---
## Por qué importa

Los pods están `Running` y `1/1`. Aun así, la web dice que no puede hablar con las recetas. Nada está en rojo. Este fallo desespera más que el anterior, porque Kubernetes no ve ningún problema.

## Idea central

Una petición entre dos programas pasa por cuatro sitios. Se comprueban en orden, **desde dentro del clúster**:

```text
kubectl run tools --rm -it --image=busybox --restart=Never -- sh
```

**1. ¿El nombre existe?** `nslookup recipes`. En el mismo espacio de nombres basta `recipes`; desde otro, `recipes.cocina`. Si no lo encuentra, el Service no está o está en otro sitio.

**2. ¿El Service tiene a quién mandar?** La pregunta que más veces lo resuelve:

```text
kubectl get endpointslices -l kubernetes.io/service-name=recipes
```

Si sale vacío, las causas son dos: el `selector` no encaja con las etiquetas de los pods, o encaja y **ninguno está listo**. Para distinguirlas, usa el mismo selector a mano: `kubectl get pods -l app=recipes`.

**3. ¿El puerto es el bueno?** Si hay direcciones y contesta `connection refused`, `targetPort` no es donde escucha el programa. `containerPort` en el Deployment es documentación: cambiarlo no cambia nada.

**4. ¿El pod contesta si le hablas a él?** `wget -qO- http://10.244.1.7:8080/api/recipes`, con la dirección del pod. Si así va y por el Service no, el problema está en el Service. Si tampoco así, está en el programa: quizá solo escucha en `127.0.0.1`.

**Y si se queda esperando sin decir nada,** piensa en una **NetworkPolicy**: las reglas de red descartan en silencio. `kubectl get networkpolicy`.

**Lo que dice cada respuesta:**

| Desde otro pod | Mira |
| --- | --- |
| `bad address`, `UnknownHost` | El nombre, el espacio de nombres |
| `connection refused` en el Service | Sin destinos, o `targetPort` mal |
| Se agota el tiempo | Una NetworkPolicy |
| `404` o `500` | Has llegado. Es cosa del programa |

**Cuando falla una de cada tres,** hay tres copias y una está mal. Habla con cada una por su dirección y compara.

## Error típico

Probar con `port-forward`, ver que va y concluir que el Service está bien. `port-forward` elige **un** pod y abre un túnel hasta él. Se salta el reparto entre las demás copias, las reglas de red, los nombres del clúster y la puerta de entrada.

Una IA propone pronto reinstalar el DNS del clúster. Antes, los cuatro pasos: se tarda un minuto.

## Fuentes

- [Kubernetes: depurar un Service](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/)
- [Kubernetes: nombres dentro del clúster](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)
