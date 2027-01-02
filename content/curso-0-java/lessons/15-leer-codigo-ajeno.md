---
id: leer-codigo-ajeno
title: "Entender código que no has escrito"
minutes: 8
sources:
  - https://git-scm.com/docs/git-log
  - https://git-scm.com/docs/git-blame
outside:
  open: "La guía del taller «La factura que no cuadra», en tu ordenador, junto a una terminal y tu editor."
  how: "Trae el programa a tu repositorio, ejecútalo, clona su historial y dibuja el recorrido de un parte hasta la factura. Después contesta las seis preguntas del mapa."
  learn: "A orientarte en un programa de otro antes de tocarlo, que es como empieza casi cualquier tarea en un trabajo."
  workshop: true
---
## Por qué importa

En un trabajo casi nunca se empieza de cero. El primer día te dan un programa de años y una tarea pequeña. Lo difícil no es escribir las diez líneas: es saber dónde van y qué se rompe si te equivocas.

## Idea central

No leas el programa entero. **Sigue un dato** desde que entra hasta que sale.

1. **Ejecútalo** con un ejemplo pequeño y guarda la salida.
2. **Busca la entrada:** `main`, un endpoint o una tarea programada.
3. **Elige un dato concreto,** como el pedido 17, y sigue por dónde pasa: quién lo lee, dónde se transforma y quién lo escribe.
4. **Anota el recorrido** en diez líneas, con clase y método. Ese papel es tu mapa.

El editor hace el trabajo pesado: «ir a la definición» baja un nivel y **«buscar usos»** te dice quién depende de lo que quieres cambiar. Si un método tiene un uso, es fácil; si tiene cuarenta, necesitas un plan.

**Los tests son documentación que se ejecuta.** Sus nombres dicen qué reglas existen. Lo que no tiene test es una zona de la que nadie te va a avisar.

El código dice **qué** hace. El **porqué** está en el historial:

```bash
git log --oneline -- src/main/java/almacen/Stock.java  # cómo ha cambiado un fichero
git blame -L 40,60 src/main/java/almacen/Stock.java     # qué commit escribió cada línea
git show 3f2a9c1                                        # ese commit entero, con su mensaje
git log -p -S 'RESERVA_MINIMA'                          # cuándo apareció o desapareció un texto
```

`blame` enseña el **último** commit que tocó cada línea, no el primero, y no dice nada de lo que se borró. Para eso sirve `log -S`. Si el último fue un cambio de formato, sigue desde el commit anterior.

Con el mapa en la mano, separa lo que sabes de lo que supones. Lo que supones se pregunta, y mejor con una propuesta: «Creo que esto descarta los pedidos repetidos porque la tienda reintenta. ¿Sigue pasando?».

## Error típico

Decidir que el código raro está mal y borrarlo. Un `if` absurdo suele ser la respuesta a algo que pasó un martes de 2019. Antes de quitarlo, mira qué commit lo puso. A veces el motivo ya no existe, y entonces lo puedes demostrar; a veces sigue ahí.

Lo contrario también falla: fiarse de un comentario. Los comentarios no se ejecutan y se quedan viejos. Si el comentario y el código se contradicen, el historial dice cuál cambió después.

Una IA te resume un programa en segundos y es un buen punto de partida, pero se inventa motivos con la misma seguridad. Compruébalos en el historial.

## Fuentes

- [git log](https://git-scm.com/docs/git-log)
- [git blame](https://git-scm.com/docs/git-blame)
