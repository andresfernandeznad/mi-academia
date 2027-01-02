---
id: varios-modulos
title: "Un build de varios módulos, el wrapper y Gradle"
minutes: 9
sources:
  - https://maven.apache.org/guides/mini/guide-multiple-modules.html
  - https://maven.apache.org/tools/wrapper/
  - https://docs.gradle.org/current/userguide/command_line_interface.html
outside:
  open: "La guía del taller «La factura que no cuadra», en la sección «Varios módulos»."
  how: "Arregla un proyecto de dos módulos que no compila, añádele un tercero que hereda las versiones del padre y pon el wrapper."
  learn: "A moverte por el tipo de proyecto que vas a encontrar en casi cualquier empresa."
  workshop: true
---
## Por qué importa

Clonas el proyecto del trabajo y tiene catorce `pom.xml`. Cambias una línea en uno, ejecutas los tests de otro y el cambio no aparece. Casi todas las aplicaciones de empresa con unos años están partidas en módulos.

## Idea central

Un proyecto de varios módulos tiene un `pom.xml` **raíz** que no lleva código, solo organiza:

```xml
<artifactId>tienda</artifactId>
<packaging>pom</packaging>
<modules>
  <module>catalogo</module>
  <module>pedidos</module>   <!-- pedidos usa catalogo -->
</modules>
```

Cada hijo nombra a su **padre** con `<parent>` y hereda sus propiedades, plugins y `<dependencyManagement>`. Por eso los hijos declaran dependencias **sin versión**. Si uno escribe la suya, gana, y ahí empiezan las sorpresas. Lo heredado no se ve en el fichero: `mvn help:effective-pom` lo enseña entero.

Maven ordena los módulos según quién depende de quién, no según la lista. Desde la raíz:

```bash
mvn test                   # todos
mvn -pl pedidos test       # solo ese módulo
mvn -pl pedidos -am test   # ese y los que necesita
mvn -pl catalogo -amd test # ese y los que dependen de él
```

El segundo es la trampa. Con `-pl pedidos`, Maven no compila `catalogo`: busca el `.jar` que haya en `~/.m2`, de la última vez que alguien hizo `install`. Si no está, falla. Si está, **usa el antiguo sin avisar**. Con `-am` (*also make*) lo compila antes.

**El wrapper.** Si en la raíz hay un fichero `mvnw`, usa `./mvnw` en lugar de `mvn` (en Windows, `mvnw.cmd`). Descarga la versión de Maven que eligió el equipo, y todos usan la misma. Se añade con `mvn wrapper:wrapper` y se sube a Git.

Otras dos piezas que encontrarás:

- **Perfiles:** trozos del `pom.xml` que solo se activan a veces, por ejemplo con `-Pintegracion`. Si algo pasa en CI y no en tu ordenador, mira con qué perfil se ejecuta.
- **`~/.m2/settings.xml`:** repositorios privados de la empresa y sus credenciales. Si el primer día no descarga una librería interna, falta esto. No se sube a Git.

**¿Y Gradle?** Es la otra herramienta habitual. Las ideas son las mismas y cambian los nombres:

| Maven | Gradle |
| --- | --- |
| `pom.xml` | `build.gradle` o `build.gradle.kts` |
| `<modules>` | `settings.gradle` |
| `./mvnw package` | `./gradlew build` |
| `test -Dtest=PedidoTest` | `test --tests PedidoTest` |
| `-pl pedidos -am test` | `:pedidos:test`, que ya compila lo que necesita |
| `dependency:tree` | `dependencies` y `dependencyInsight` |

Hay una diferencia importante: ante dos versiones de una librería, **Gradle usa la más alta**, y Maven la más cercana.

## Error típico

Ejecutar `mvn install` cada vez que algo no cuadra. Funciona, y deja en `~/.m2` una copia que mañana será vieja y nadie recordará. Usa `-am` y deja `install` para cuando otro proyecto aparte necesite el `.jar`.

Las IA, al añadir una dependencia a un módulo, ponen la versión allí mismo. En un proyecto con padre se decide arriba, una vez. Mira qué hacen los módulos vecinos y haz lo mismo.

## Fuentes

- [Maven: proyectos de varios módulos](https://maven.apache.org/guides/mini/guide-multiple-modules.html)
- [Maven Wrapper](https://maven.apache.org/tools/wrapper/)
- [Gradle: la línea de comandos](https://docs.gradle.org/current/userguide/command_line_interface.html)
