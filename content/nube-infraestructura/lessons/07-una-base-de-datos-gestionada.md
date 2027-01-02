---
id: una-base-de-datos-gestionada
title: "Una base de datos que cuida otro"
minutes: 9
sources:
  - https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html
---
## Por qué importa

Un cambio mal hecho borra las reservas de la tarde. «No pasa nada, está en dos zonas». La segunda zona había copiado el borrado en el acto.

## Idea central

Una base de datos gestionada es PostgreSQL de verdad, con alguien que se ocupa del disco, los parches, las copias y de poner otra si se rompe. **No** se ocupa de tus índices, de tus consultas ni de quién entra.

**Tres cosas que se confunden, y protegen de cosas distintas:**

| | Protege de | No protege de |
| --- | --- | --- |
| **Dos zonas** | Que se rompa una máquina o un edificio. Cambia sola en uno o dos minutos | Un `DELETE` sin `WHERE` |
| **Copias automáticas** | Ese `DELETE`: se recupera **a un minuto concreto** | Que alguien borre la base entera, si las copias se van con ella |
| **Réplica de lectura** | Nada. Reparte las consultas | Va algo por detrás: acabas de guardar y no lo ves |

**Recuperar crea una base nueva.** No rebobina la que hay. Luego hay que sacar de ella lo perdido o apuntar el programa a la nueva. Se ensaya antes y se apunta cuánto tarda.

**Durante el cambio de zona,** las conexiones abiertas mueren y el nombre pasa a apuntar a otra dirección. El pool tiene que descubrirlo y volver a conectar: se prueba pidiendo un cambio a propósito.

**Las conexiones se acaban.** Cada una ocupa memoria en el servidor, y el máximo depende del tamaño que pagas. Con un pool de 10 y 4 copias son 40. Con 30 copias en una tarde de mucha gente, 300, y la base dice `too many clients`. Antes de dejar crecer las copias, multiplica. Si no cabe: pool más pequeño o un **repartidor de conexiones** en medio.

**Lo que se pone el primer día:**

- Sin dirección pública, y entra solo el grupo del programa.
- Cifrado al crearla: después obliga a hacerla de nuevo.
- Copias de al menos una semana, y **protección contra el borrado**.
- Contraseña creada y guardada por el propio servicio.

**Lo que cambia con el tamaño.** El disco puede crecer y no encoger. Cambiar de máquina es un corte corto. Subir de versión mayor es un proyecto: se ensaya con una copia.

## Error típico

Elegir el tamaño por miedo. Una máquina ocho veces mayor cuesta ocho veces más todos los meses, y el problema era un índice. Mide CPU, memoria y consultas lentas antes.

Una IA afirma que «multi-AZ es una copia de seguridad». Pregúntale qué pasa con un borrado por error.

## Fuentes

- [AWS: dos zonas en RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html)
- [AWS: copias automáticas](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html)
