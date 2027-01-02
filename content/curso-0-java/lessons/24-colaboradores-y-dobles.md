---
id: colaboradores-y-dobles
title: "Código que se puede probar: colaboradores y dobles"
minutes: 8
sources:
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Clock.html
  - https://docs.junit.org/current/user-guide/
outside:
  open: "La guía del taller «La factura que no cuadra»."
  how: "En el refactor, haz que el servicio reciba sus datos y un reloj por el constructor, y fija con un test la fecha de emisión."
  learn: "A quitar dependencias escondidas de una clase antigua para poder probarla."
  workshop: true
---
## Por qué importa

Quieres probar que un aviso se envía tres días antes de la cita. El método llama a `LocalDate.now()` y a un servidor de correo. El test solo pasaría tres días concretos y mandaría correos de verdad. El problema no es el test, sino cómo está hecho el código.

## Idea central

Un **colaborador** es un objeto que otro necesita para hacer su trabajo. Si lo crea él mismo con `new`, estás atado a ese. Si lo **recibe por el constructor**, tú eliges cuál:

```java
class Recordatorios {
    private final Correo correo;   // interfaz
    private final Clock reloj;

    Recordatorios(Correo correo, Clock reloj) {
        this.correo = correo;
        this.reloj = reloj;
    }

    void enviar(List<Cita> citas) {
        LocalDate limite = LocalDate.now(reloj).plusDays(3);
        for (Cita cita : citas) {
            if (cita.dia().equals(limite)) correo.enviar(cita.email(), "Te esperamos el " + cita.dia());
        }
    }
}
```

En producción se pasa `Clock.system(ZoneId.of("Europe/Madrid"))`. En el test, un reloj parado y un **doble**: una versión de mentira que escribes tú.

```java
class CorreoFalso implements Correo {
    final List<String> enviados = new ArrayList<>();
    public void enviar(String destino, String texto) { enviados.add(destino); }
}

@Test
void remindsThreeDaysBefore() {
    var correo = new CorreoFalso();
    var reloj = Clock.fixed(Instant.parse("2026-05-10T08:00:00Z"), ZoneId.of("Europe/Madrid"));

    new Recordatorios(correo, reloj).enviar(List.of(
            cita("ana@example.com", "2026-05-13"), cita("leo@example.com", "2026-05-14")));

    assertThat(correo.enviados).containsExactly("ana@example.com");
}
```

Lo que conviene recibir de fuera es lo que **no controlas**: la hora, el azar, la red, los ficheros y la base de datos. Un `ArrayList` o un `record` se crean con `new` sin problema.

Todavía más simple: **separa el cálculo de la entrada y la salida**. Si un método recibe datos y devuelve datos, no necesita dobles. Deja en el borde una capa fina que lee y escribe, y pon las reglas en el centro.

Este patrón se llama inyección de dependencias. Spring lo automatiza: crea los objetos y los pasa por el constructor. Como lo has hecho a mano, sabrás qué hace. Las librerías que generan dobles, como Mockito, llegan en «Tests de verdad».

## Error típico

Hacer un doble de todo. Si el test sustituye hasta el cálculo, solo comprueba que unas piezas de mentira se llaman entre sí, y pasa aunque el resultado esté mal. Dobla lo que está fuera de tu programa y usa de verdad lo demás.

El segundo es dejar `LocalDate.now()` «porque es una línea». Ese test falla un día 31, o a partir de las doce de la noche en un servidor con otra zona.

## Fuentes

- [Javadoc de Clock](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Clock.html)
- [JUnit User Guide](https://docs.junit.org/current/user-guide/)
