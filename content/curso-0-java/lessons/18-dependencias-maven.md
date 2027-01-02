---
id: dependencias-maven
title: "Dependencias: de dónde sale cada versión"
minutes: 9
sources:
  - https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html
  - https://maven.apache.org/plugins/maven-dependency-plugin/tree-mojo.html
---
## Por qué importa

Subes una librería, compila y los tests pasan. En producción falla con `NoSuchMethodError`. Otra dependencia traía una versión más antigua de lo mismo y ganó ella. Sin saber cómo elige Maven, esto se arregla probando versiones al azar.

## Idea central

Una dependencia se identifica por sus **coordenadas**: `groupId`, `artifactId` y `version`. Las que escribes en el `pom.xml` son **directas**. Cada una trae las suyas, que son **transitivas**. Un proyecto pequeño tiene diez directas y cien transitivas.

El **ámbito** (`scope`) dice dónde hace falta:

| Ámbito | Compilar | Ejecutar | Ejemplo |
| --- | --- | --- | --- |
| `compile` (por defecto) | sí | sí | una librería que llamas |
| `provided` | sí | no: lo pone el servidor | la API de servlets |
| `runtime` | no | sí | un driver de base de datos |
| `test` | solo los tests | solo los tests | JUnit |

Solo puede haber **una versión** de cada librería. Si dos caminos piden versiones distintas, Maven no escoge la más nueva: escoge **la más cercana a tu proyecto**. A igual distancia, la primera que se declara.

```text
mi-app → informes 2.1 → pdf 1.4 → fuentes 3.0
mi-app → etiquetas 1.0 → fuentes 1.8            ← gana: está más cerca
```

`pdf` se compiló contra `fuentes` 3.0 y se ejecutará con la 1.8. Si llama a un método que no existía, `NoSuchMethodError`.

Para verlo:

```bash
mvn dependency:tree -Dverbose -Dincludes=com.ejemplo:fuentes
```

Con `-Dverbose` salen también las descartadas: `omitted for conflict with 1.8`.

Para arreglarlo, de mejor a peor:

1. **Quita la versión vieja,** si la declaras tú y ya no hace falta.
2. **Fija la versión** en `<dependencyManagement>`. Manda sobre las transitivas y no añade la dependencia: solo dice qué versión usar si aparece.
3. **Importa un BOM,** que es una lista de versiones que alguien ya ha probado juntas. Es lo que hacen JUnit y Spring Boot: por eso sus dependencias se escriben sin versión.
4. **Excluye** la transitiva con `<exclusions>`. Es el último recurso: quitas algo que esa librería esperaba tener.

Después de tocar versiones, ejecuta el programa, no solo el compilador: el conflicto aparece al ejecutar.

## Error típico

Poner una versión más nueva «porque será mejor» sin mirar el árbol. Puedes arreglar una librería y romper otra que necesitaba la antigua. El número mayor indica que puede haber cambios incompatibles.

Las IA escriben versiones de memoria. Unas son viejas y otras no existen. Compruébalas en Maven Central antes de darlas por buenas y, si el proyecto tiene un BOM, no escribas la versión.

## Fuentes

- [Maven: el mecanismo de dependencias](https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html)
- [Maven: dependency:tree](https://maven.apache.org/plugins/maven-dependency-plugin/tree-mojo.html)
