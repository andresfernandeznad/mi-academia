---
id: varias-copias-un-programa
title: "Varias copias que se comportan como una"
minutes: 9
sources:
  - https://12factor.net/processes
  - https://docs.spring.io/spring-session/reference/index.html
---
## Por qué importa

Con una copia, todo iba bien. Se pone `replicas: 3` y empiezan las llamadas: «me he apuntado a la clase y dice que no», «me echa de la sesión», «el menú cambia cada vez que recargo». Nadie ha tocado el código. Es el código, que contaba con estar solo.

## Idea central

**Cada petición puede caer en una copia distinta.** Lo que una guarda en su memoria o en su disco, las otras no lo ven. Busca estas cinco cosas antes de poner una segunda copia:

| Dónde se esconde | Qué se ve | Salida |
| --- | --- | --- |
| **Sesiones** en memoria | Te echa a ratos | En la base de datos o en una caché compartida |
| **Cachés** en un `Map` | Cada copia cuenta una historia | Caducidad corta, o caché compartida |
| **Ficheros** en disco | Aparecen y desaparecen | Almacén de objetos |
| **Contadores y límites** | «5 intentos» son 15 | Compartido, o aceptar que es por copia |
| **Tareas programadas** | Tres correos iguales | La lección siguiente |

Y los `synchronized`: dentro de una copia protegen; entre copias, no existen. Lo que tiene que ser único lo garantiza la base de datos, con una restricción o un bloqueo de fila, como en 1.2 y 1.4.

**Una caché en memoria puede quedarse.** La pregunta es cuánto retraso se acepta. Si al cambiar el menú de hoy da igual que alguien vea el de hace dos segundos, una caducidad de dos segundos basta, y quita casi todo el trabajo a la base de datos:

```text
5.000 personas por segundo, 200 platos, 3 copias, 2 segundos
→ como mucho 300 consultas por segundo, en vez de 5.000
```

«Borrar la caché al escribir» solo borra la de la copia que escribe. Las demás no se enteran: esa es la trampa.

Cuando no se acepta ningún retraso (el saldo, las plazas que quedan), no se usa caché para decidir. Se puede enseñar un número algo viejo y comprobar de verdad al reservar.

**¿Y si cada persona va siempre a la misma copia?** Se llama sesión pegajosa. Tapa el problema: si esa copia muere, se pierde lo suyo, y el reparto queda cojo. Vale para salir del paso, apuntado como deuda.

**Cómo se prueba.** Con una copia nunca lo verás. Arranca tres en tu ordenador y habla **con cada una por su dirección**: escribe en la primera y lee en las otras. Es un test de diez líneas que encuentra casi todo.

## Error típico

Descubrirlo en producción el día que se sube de una a dos, que suele ser el día de más gente.

Una IA arregla una caché incoherente con un `synchronized` o un `ConcurrentHashMap`. Los dos ordenan los hilos de **una** copia. Dile cuántas hay.

## Fuentes

- [Los doce factores: procesos sin memoria](https://12factor.net/processes)
- [Spring Session: sesiones compartidas](https://docs.spring.io/spring-session/reference/index.html)
