---
id: build-roto
title: "El build falla: por dónde empezar"
minutes: 8
sources:
  - https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html
  - https://maven.apache.org/shared/maven-archiver/examples/classpath.html
outside:
  open: "La guía del taller «La factura que no cuadra», en la sección «El build roto»."
  how: "Arregla un proyecto de Maven que nadie compila desde hace dos años: cada problema tapa al siguiente, así que avanza de uno en uno."
  learn: "A leer la salida de Maven y a dejar un build que prueba lo que dice y un programa que arranca."
  workshop: true
---
## Por qué importa

Clonas un proyecto, ejecutas `mvn package` y salen doscientas líneas rojas. O peor: en tu ordenador pasa y en GitHub no. Mientras el build esté roto, nadie del equipo puede entregar nada.

## Idea central

Maven ejecuta **fases** en orden. Si pides una, ejecuta todas las anteriores:

| Fase | Qué hace | Si falla |
| --- | --- | --- |
| `compile` | compila `src/main` | falta algo en el código o en las dependencias |
| `test` | compila y ejecuta los tests | el informe está en `target/surefire-reports` |
| `package` | crea el `.jar` en `target/` | configuración del empaquetado |
| `verify` | comprobaciones sobre el paquete | tests de integración, cobertura |
| `install` | lo copia a tu repositorio local, `~/.m2` | |

Saber la fase ya descarta casi todo. Para encontrar el fallo:

1. **Busca el primer `ERROR`,** no el último. Las últimas líneas son el resumen de Maven y los errores posteriores suelen ser consecuencia del primero.
2. **Clasifícalo.** `COMPILATION ERROR` es código. `There are test failures` es un test. `Could not resolve dependencies` es una descarga: versión que no existe, red o repositorio privado.
3. **Repite solo lo que falla:** `mvn test -Dtest=AgendaTest`.
4. Si no basta, `-e` enseña la traza del plugin y `-X`, todo lo que hace.

**Un build verde también puede mentir.** Busca la línea `Tests run:`. Si no aparece o pone 0, no se ha probado nada.

**«En mi máquina funciona»** es una diferencia que hay que encontrar. Las habituales:

- otra versión del JDK o de Maven;
- restos en `target/` o en `~/.m2`: prueba con `mvn clean` y un clon nuevo;
- un fichero que no has subido: `git status`;
- mayúsculas en los nombres: Windows y macOS no suelen distinguirlas; Linux, sí;
- zona horaria, idioma u orden de los tests.

**Un `.jar` no arranca solo.** `java -jar` necesita saber qué clase tiene el `main` y dónde están las librerías. Las dos cosas van en su manifiesto, con `maven-jar-plugin`. El `.jar` normal **no lleva dentro** las dependencias: o las dejas al lado, o usas un plugin que las empaqueta, que es lo que hace Spring Boot.

En código antiguo mira también los plugins. Una versión de 2014 puede no funcionar con un JDK de ahora.

## Error típico

Ejecutar con `-DskipTests` para que pase y dejarlo ahí. Has quitado la alarma, no el incendio.

El segundo es cambiar tres cosas a la vez. Cuando pasa, no sabes cuál era, y las otras dos se quedan para siempre. Un cambio, una ejecución. Es también lo primero que hay que exigirle a un agente que arregla un build: que diga cuál era la causa antes de enseñar el diff.

## Fuentes

- [Maven: el ciclo de vida](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html)
- [Maven: hacer un .jar ejecutable](https://maven.apache.org/shared/maven-archiver/examples/classpath.html)
