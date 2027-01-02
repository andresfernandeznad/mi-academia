---
id: entrar-desde-fuera
title: "De internet a tu programa"
minutes: 8
sources:
  - https://kubernetes.io/docs/concepts/services-networking/gateway/
  - https://kubernetes.io/docs/concepts/services-networking/ingress/
---
## Por qué importa

`recipes` funciona dentro del clúster. Desde el navegador, nada. Alguien propone abrir un balanceador para cada programa. Son catorce programas, y cada balanceador se paga aparte.

## Idea central

Un Service normal (`ClusterIP`) solo existe dentro. Hay tres maneras de llegar desde fuera:

| Manera | Para qué |
| --- | --- |
| `kubectl port-forward svc/recipes 8080:80` | Mirar tú, un rato. Va a **un solo pod** y se corta si muere |
| Service de tipo `LoadBalancer` | Un balanceador de la nube para ese Service. Se paga |
| **Gateway** o **Ingress** | Una sola entrada para muchos programas, que reparte por nombre y por ruta |

**Gateway API** es la forma actual. Separa quién se ocupa de qué:

```yaml
kind: Gateway          # la puerta: nombre, puerto y certificado. De quien lleva la plataforma
spec:
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      hostname: fogones.example
      tls:
        certificateRefs: [{ name: fogones-tls }]
---
kind: HTTPRoute        # «/api/recipes va a mi servicio». De cada equipo
spec:
  parentRefs: [{ name: web }]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /api/recipes } }]
      backendRefs: [{ name: recipes, port: 80 }]
```

**Ingress** es la anterior: las dos cosas en un objeto. La verás en casi todas las empresas. Sigue existiendo, pero ya no recibe novedades, y lo que le falta se añadía con anotaciones propias de cada marca. Uno de sus controladores más usados, Ingress NGINX, dejó de mantenerse en marzo de 2026.

**Ninguno de los dos hace nada solo.** Son deseos. Necesitan un **controlador** instalado en el clúster que los lea y abra la puerta. Si aplicas un HTTPRoute y no pasa nada, es lo primero que se mira: `kubectl get gatewayclass`.

**El certificado** no lo copia nadie a mano: una pieza (cert-manager es la habitual) lo pide, lo guarda en un Secret y lo renueva.

**Delante de tu programa hay ahora dos saltos más.** Cada uno tiene su propio tiempo máximo de espera. Si tu respuesta tarda 90 segundos y la puerta espera 60, la persona ve un `504` y tu programa termina tan contento para nadie. Y la IP de quien llama llega en una cabecera, como en 2.3.

**Lo que significan los errores de la puerta:**

- `404`: ninguna ruta encaja con ese nombre o ese camino.
- `502`: ha llegado a un pod y la respuesta no tiene sentido, o se ha cortado.
- `503`: el Service no tiene ningún pod listo.
- `504`: el pod no ha contestado a tiempo.

## Error típico

Comprobar con `port-forward` que «funciona» y darlo por publicado. Se salta la puerta, el certificado, el reparto y las reglas de red.

Una IA te dará un Ingress con anotaciones de NGINX, porque es lo que más ha leído. Mira antes qué controlador hay en tu clúster.

## Fuentes

- [Kubernetes: Gateway API](https://kubernetes.io/docs/concepts/services-networking/gateway/)
- [Kubernetes: Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)
