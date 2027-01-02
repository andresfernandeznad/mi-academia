---
id: que-es-la-nube
title: "Qué se alquila cuando se alquila la nube"
minutes: 8
sources:
  - https://aws.amazon.com/compliance/shared-responsibility-model/
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html
---
## Por qué importa

Una plataforma de clases de cocina en directo crece de 200 a 20.000 alumnos en un mes. Alguien dice «lo subimos a la nube y ya escala». Tres meses después la factura se ha multiplicado por nueve, y la web sigue cayéndose cada jueves a las ocho, cuando empieza la clase más famosa.

## Idea central

La nube son **ordenadores de otros que se alquilan por minutos y se piden con una API**. Lo nuevo no es la máquina: es que puedes crear cien y devolverlas con una orden. Nada de eso arregla un programa que no está preparado.

**Cuánto haces tú.** Cada servicio se sitúa en un punto de esta escalera:

| Alquilas | Tú te ocupas de | Ejemplo |
| --- | --- | --- |
| Una máquina | Sistema, parches, programa, datos | Una máquina virtual |
| Dónde poner contenedores | La imagen y cuántas copias | Fargate, Cloud Run |
| Algo ya hecho | Usarlo bien y quién entra | Una base de datos gestionada, un almacén de ficheros |
| Un trozo de código que se ejecuta | Ese código | Una función |

Más arriba tienes más control y más trabajo de noche. Más abajo, menos trabajo y más dependencia de quien lo vende.

**La responsabilidad se reparte.** El proveedor responde de sus edificios, sus máquinas y sus servicios. Tú, de quién puede entrar, de qué está abierto a internet, de tus datos y de tu código. Casi todas las fugas de datos en la nube son de la segunda lista: un almacén abierto o una clave en un repositorio.

**Dónde está.** Una **región** es una zona del mundo, como España o Irlanda. Dentro hay varias **zonas de disponibilidad**: edificios separados, con su luz y su red, y muy cerca entre sí. La región se elige por tres cosas:

- **La ley:** dónde pueden estar los datos de tus usuarios.
- **La distancia:** desde Madrid, una petición a Estados Unidos pierde unos 100 ms en el viaje.
- **El precio y lo que hay:** no todas tienen todos los servicios.

**Repartir entre dos zonas** protege de que se caiga un edificio. No protege de un fallo tuyo: un borrado se copia a las dos.

**Los tres grandes se parecen.** AWS, Azure y Google Cloud llaman distinto a lo mismo. Aprende la idea con uno y busca la equivalencia: «almacén de objetos» es S3, Blob Storage y Cloud Storage. Aquí los ejemplos son de AWS porque hay una imitación libre para practicar sin cuenta.

## Error típico

Creer que por estar en la nube hay copias de seguridad, o que se reparte entre zonas solo. Casi siempre es una opción, y cuesta dinero.

Una IA propone servicios por el nombre, a veces uno que ya no acepta clientes nuevos. Pídele la página oficial y el precio, y ábrelos.

## Fuentes

- [AWS: quién responde de qué](https://aws.amazon.com/compliance/shared-responsibility-model/)
- [AWS: regiones y zonas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html)
