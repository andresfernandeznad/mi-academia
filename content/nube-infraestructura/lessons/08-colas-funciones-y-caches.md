---
id: colas-funciones-y-caches
title: "Otras piezas que verás en un diagrama"
minutes: 8
sources:
  - https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
  - https://docs.aws.amazon.com/lambda/latest/dg/welcome.html
---
## Por qué importa

Primer día en un trabajo nuevo. Te enseñan un dibujo con veinte cajas de colores. Nadie espera que las domines. Sí que sepas para qué está cada una y qué preguntar.

## Idea central

Casi cualquier sistema en la nube se dibuja con estas piezas:

| Pieza | Para qué | Nombres en AWS | Pregunta que hay que hacer |
| --- | --- | --- | --- |
| **Red de distribución** | Entregar ficheros desde cerca de quien pide | CloudFront | ¿Cuánto tiempo guarda, y cómo se renueva? |
| **Balanceador** | Repartir entre copias sanas | ALB | ¿Con qué comprueba que una está sana? |
| **Cola** | Apuntar trabajo para hacerlo después | SQS | ¿Y si un mensaje falla siempre? |
| **Función** | Código que se ejecuta cuando pasa algo | Lambda | ¿Cuánto puede durar? ¿Y si se ejecuta dos veces? |
| **Caché compartida** | Respuestas repetidas, a mano de todas las copias | ElastiCache | ¿Qué pasa si se vacía de golpe? |
| **Buscador** | Texto, filtros, sugerencias | OpenSearch | ¿Cómo se entera de un cambio en la base? |
| **Gestor de secretos** | Contraseñas y claves | Secrets Manager | ¿Quién puede leerlas? |
| **Registro de llamadas** | Quién hizo qué en la cuenta | CloudTrail | ¿Está encendido? |

**Una cola** sirve para no hacer esperar. Al inscribirte en la clase, el correo no tiene por qué salir antes de ver «¡Apuntado!». El programa deja un mensaje y otro lo recoge. Si llegan diez mil de golpe, la cola crece y nadie se cae. A cambio, **el mismo mensaje puede llegar dos veces**: quien lo procesa tiene que aguantarlo. Se ve a fondo en el módulo 3.2.

**Una función** encaja cuando algo ocurre a ratos: llega una foto y se hace la miniatura. Se paga por uso y a cero si no hay. No encaja para una API con tráfico constante ni para abrir mil conexiones a una base de datos pequeña.

**Cada caja es una cosa más que falla,** que se paga y que alguien tiene que entender. La pregunta útil ante un diagrama es: ¿qué deja de funcionar si quito esta? Si nadie lo sabe, ahí hay trabajo.

**Para leer un sistema nuevo** sigue una petición con el dedo, desde el navegador hasta la base de datos y vuelta. Después, lo que pasa sin que nadie pida nada: tareas nocturnas, colas, avisos.

## Error típico

Añadir piezas antes de tener el problema. Una API y una base de datos bien llevadas aguantan muchísimo más de lo que la gente cree.

Una IA, ante «que escale», dibuja todas las cajas. Pídele la versión con dos, y qué número obligaría a añadir la tercera.

## Fuentes

- [AWS: el marco de buena arquitectura](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)
- [AWS: qué es Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)
