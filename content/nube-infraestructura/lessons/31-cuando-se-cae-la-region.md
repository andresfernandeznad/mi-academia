---
id: cuando-se-cae-la-region
title: "Cuánto puedes perder y cuánto puedes tardar"
minutes: 8
sources:
  - https://docs.aws.amazon.com/wellarchitected/latest/framework/rel_planning_for_recovery_objective_defined_recovery.html
  - https://sre.google/sre-book/data-integrity/
---
## Por qué importa

Quien dirige la escuela pregunta: «¿y si se cae Amazon?». La respuesta mala es «no se cae». La segunda peor es montar todo en dos nubes. La buena empieza por dos números que no decides tú.

## Idea central

**Los dos números:**

- **RPO:** cuántos datos puedo perder. «Lo de los últimos cinco minutos».
- **RTO:** cuánto puedo tardar en volver. «Dos horas».

Los pone el negocio, sabiendo lo que cuestan. Perder una reserva de clase se arregla con una llamada. Perder un pago, no.

**De más barato a más caro:**

| Preparación | Se vuelve en | Se paga |
| --- | --- | --- |
| Copias en otra región y todo descrito en ficheros | Horas | El almacenamiento |
| Base de datos copiándose allí, el resto apagado | Decenas de minutos | Una base de datos de más |
| Una versión pequeña encendida | Minutos | Una parte del sistema |
| Las dos atendiendo a la vez | Casi nada | El doble, y un programa bastante más difícil |

Casi todas las empresas pequeñas están bien con la primera, **si la han probado**. Una copia que nunca se ha recuperado es una esperanza.

**De qué hay que protegerse,** por orden de lo que pasa de verdad:

1. Un cambio vuestro. Lo más común, con mucha diferencia.
2. Una persona o una herramienta que borra lo que no debía.
3. Un servicio concreto del proveedor que va mal unas horas.
4. Un edificio.
5. Una región entera.

Los dos primeros no se arreglan con más regiones: se copian a todas.

**Copias que sirven cuando alguien entra.** Si quien se hace con tu cuenta puede borrar también las copias, no tienes copias. Van en otra cuenta, con permiso de escribir y no de borrar, y con un plazo en que no se pueden quitar.

**El ensayo,** dos veces al año y con reloj:

1. Recuperar la base de datos en un sitio vacío.
2. Levantar el sistema con los ficheros de infraestructura.
3. Comprobar con datos que ha vuelto: ¿cuántas reservas de ayer hay?
4. Apuntar cuánto ha costado cada paso y qué no estaba escrito.

Siempre aparece algo: un secreto que nadie sabía dónde estaba, un permiso, un nombre de DNS con un día de caducidad.

**Y no lo es todo la técnica.** ¿Quién decide el cambio? ¿Cómo se avisa a la gente si la página de avisos estaba en el mismo sitio?

## Error típico

Prometer «99,99 %» porque lo dice la página de un servicio. Tu sistema depende de varios, y de ti.

Una IA propone varias nubes a la vez para no depender de una. Triplica el trabajo de todos los días para protegerte de lo quinto de la lista.

## Fuentes

- [AWS: objetivos de recuperación](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel_planning_for_recovery_objective_defined_recovery.html)
- [Google SRE: cuidar de los datos](https://sre.google/sre-book/data-integrity/)
