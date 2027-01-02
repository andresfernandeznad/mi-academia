---
id: una-sola-vez
title: "Tareas que se hacen una sola vez"
minutes: 10
sources:
  - https://www.postgresql.org/docs/18/sql-select.html
  - https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/
---
## Por qué importa

Cada noche a las nueve, la web de cocina manda un recordatorio a quien tiene clase mañana. Lo hace un `@Scheduled`. Desde que hay tres copias, cada alumno recibe tres. Cada mensaje cuesta dinero, y a la tercera noche empiezan las bajas.

## Idea central

Cada copia tiene su reloj. Las tres miran a la vez la misma lista, ven lo mismo y lo envían todo. Hay tres salidas:

**1. Que no sean las copias quienes lo hacen.** Un **CronJob** de Kubernetes arranca un pod a esa hora, hace el trabajo y termina. Bien para lo que va por horas. Su propia documentación avisa de que, en casos raros, puede arrancar dos veces o ninguna.

**2. Que trabaje solo una.** Un cerrojo compartido: quien lo coge, trabaja. Sencillo cuando la tarea es una y corta (la biblioteca ShedLock hace esto con una tabla).

**3. Que se repartan el trabajo.** Cada copia **coge** unas cuantas filas, y las demás se las saltan. Es lo que mejor aguanta muchas:

```sql
update reminders set taken_at = now()
where id in (
  select id from reminders
  where sent_at is null
    and (taken_at is null or taken_at < now() - interval '1 minute')
  order by id limit 20
  for update skip locked)
returning id, phone;
```

`for update` bloquea las filas elegidas. `skip locked` hace que otra copia no espere: coge las siguientes. Después se envía, **ya fuera de la transacción**, y se marca `sent_at`.

**¿Y si la copia muere entre coger y enviar?** Para eso está el minuto: pasado ese tiempo, otra puede volver a cogerlas. Tiene que ser bastante más que lo que tarda el envío, o dos copias lo harían a la vez.

**Aquí hay una verdad incómoda.** Enviar y apuntar que has enviado son dos pasos en dos sistemas. Si mueres en medio, al volver no sabes si salió. Hay que elegir:

- **Apuntar antes de enviar:** como mucho una vez. Puede perderse alguno.
- **Apuntar después:** al menos una vez. Puede repetirse alguno.

«Exactamente una» no existe entre dos sistemas que no comparten transacción. Lo que se hace es «al menos una» y que **repetir no haga daño**: mandar un identificador único, para que quien recibe descarte el segundo. Muchos proveedores lo admiten, igual que viste con la clave de idempotencia en 1.1.

Para un recordatorio, mejor uno repetido muy de vez en cuando que uno perdido. Para un cobro, un identificador, siempre.

## Error típico

Poner la tarea en `replicas: 1` aparte y darlo por resuelto. Durante un despliegue hay dos un rato, la vieja y la nueva.

Una IA propone marcar la fila como enviada antes de enviar «para evitar duplicados», y no dice que así puede perder mensajes. Pregúntale qué pasa si el proceso muere en cada línea.

## Fuentes

- [PostgreSQL: bloquear filas al leer](https://www.postgresql.org/docs/18/sql-select.html)
- [Kubernetes: CronJob](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/)
