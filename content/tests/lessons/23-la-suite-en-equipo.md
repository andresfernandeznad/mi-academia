---
id: la-suite-en-equipo
title: "Una suite en la que el equipo confía"
minutes: 9
sources:
  - https://abseil.io/resources/swe-book/html/ch11.html
  - https://abseil.io/resources/swe-book/html/ch23.html
  - https://docs.github.com/en/actions/get-started/continuous-integration
---
## Por qué importa

La suite del taller tarda 25 minutos y uno de cada cinco intentos sale en rojo sin motivo. La gente sube el cambio, se va a comer y, si está en rojo, le da a repetir. El día que el rojo era de verdad también le dieron. Una suite no vale por los tests que tiene, sino por lo que hace la gente cuando se pone en rojo.

## Idea central

**Tiene que ejecutarse sola.** Un test que depende de que alguien se acuerde se olvida. Con **integración continua**, cada vez que subes un cambio una máquina limpia lo compila y ejecuta todo. En un repositorio con más gente, se configura para que no se pueda unir nada en rojo.

**Tiene que ser rápida.** Si tarda más de diez minutos, la gente deja de esperarla. Ordénala de lo barato a lo caro y reparte:

| Cuándo | Qué |
| --- | --- |
| Mientras programas | Los de la clase que tocas, en segundos |
| Antes de subir | Unidad e integración de tu parte |
| En cada cambio subido | Todo, con los lentos al final |
| Por la noche | Lo muy lento: mutación completa, el entorno de pruebas de un proveedor |

Para acelerar, mira primero **qué tarda**, que Maven lo escribe por clase. Casi siempre es arrancar Spring muchas veces, esperas fijas o casos probados en un nivel demasiado alto. Ejecutar en paralelo viene después, y solo funciona si cada test tiene sus datos.

**Los inestables tienen un trato.** El mismo para todos, y escrito:

1. se aparta de la suite principal el mismo día;
2. se abre una tarea con dueño y fecha;
3. si pasa la fecha, se arregla o se borra, y se apunta qué queda sin probar.

Apartarlo sin dueño es borrarlo despacio.

**Un rojo en la rama principal para al equipo.** Primero se deshace el cambio, que tarda un minuto; luego se busca la causa con calma.

**Los tests también se revisan.** Al mirar el cambio de otra persona, empieza por ellos:

- ¿Qué regla dice cada nombre? ¿Falta algún caso de la tarea?
- ¿Fallaría si el código estuviera mal? Si dudas, rómpelo tú.
- ¿Ha cambiado un test que ya existía? Entonces ha cambiado una regla: ¿quién lo pidió?
- ¿Ha desaparecido alguno, o hay un `@Disabled` nuevo?
- ¿Está en el nivel más barato que lo encontraría?

**Cada fallo que llega a producción deja un test.** Reprodúcelo primero, en el nivel más bajo que puedas, y mira por qué no lo encontró nadie: esa respuesta mejora más la suite que cincuenta tests nuevos.

**Cómo saber si va bien.** No por la cobertura. Cuenta cuánto tarda, cuántas veces se repite sin cambiar nada y cuántos fallos encontraron los usuarios antes que ella.

## Error típico

Proponer de golpe «a partir de ahora, 80 % de cobertura» en un proyecto sin tests. Salen tests de relleno y el equipo aprende a odiarlos. Empieza por la parte que más duele y por los fallos nuevos.

Una IA a la que se le pide «pon la integración continua en verde» tiene caminos muy cortos: `@Disabled`, `continue-on-error`, `|| true`. Busca esas palabras en el cambio antes que nada.

## Fuentes

- [Software Engineering at Google: tests](https://abseil.io/resources/swe-book/html/ch11.html)
- [Software Engineering at Google: integración continua](https://abseil.io/resources/swe-book/html/ch23.html)
- [GitHub: integración continua](https://docs.github.com/en/actions/get-started/continuous-integration)
