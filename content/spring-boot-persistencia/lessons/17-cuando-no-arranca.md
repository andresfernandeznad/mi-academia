---
id: cuando-no-arranca
title: "No arranca: leer el error de Spring"
minutes: 9
sources:
  - https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html
  - https://docs.spring.io/spring-boot/reference/using/auto-configuration.html
  - https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Primer objetivo del taller, «Que arranque». Resuelve un error cada vez y apunta qué lo demostraba antes de tocar nada."
  learn: "A leer un arranque fallido sin apagar ninguna comprobación."
  workshop: true
---
## Por qué importa

Cambias de rama, arrancas y salen doscientas líneas rojas. Spring comprueba casi todo **antes** de aceptar peticiones: que cada pieza existe, que la base de datos encaja, que el puerto está libre. Es una ventaja. Un error al arrancar es mucho más barato que uno a las tres de la mañana.

## Idea central

**Spring se para en el primer error.** Arreglas uno y aparece otro: no lo has empeorado, has avanzado. Cambia una sola cosa cada vez.

**Busca `APPLICATION FAILED TO START`.** Muchas veces Spring Boot lo explica en dos apartados, `Description` y `Action`. Lee el primero con calma y **desconfía del segundo**: propone lo que haría que arrancara, no lo que está mal. Si no hay cartel, ve al último `Caused by`.

| Dice | Significa | Mira |
| --- | --- | --- |
| `required a bean of type 'X' that could not be found` | Nadie ha creado esa pieza | La tabla siguiente |
| `required a single bean, but 2 were found` | Hay dos candidatos | `@Primary`, o `@Qualifier` en quien lo pide |
| `The dependencies … form a cycle` | A necesita a B y B necesita a A | El diseño: saca a un tercero lo que comparten |
| `Schema validation: missing column …` | La entidad y la tabla no dicen lo mismo | Las migraciones: ¿cuál de las dos tiene razón? |
| `password authentication failed` | Usuario o contraseña | Qué variable falta |
| `Port 8080 was already in use` | Otro programa, o una copia tuya sin cerrar | Ciérrala |
| `Detected failed migration` o `checksum mismatch` | Flyway: una migración a medias o editada | [Cuando una migración falla](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/migracion-fallida) |

**¿Por qué no encuentra una pieza que está ahí escrita?** Cuatro causas, de más a menos frecuente:

1. **El paquete.** `@SpringBootApplication` busca en su paquete y en los de dentro. Si vive en `es.agenda.app`, no ve `es.agenda.notify`. La clase principal va en el paquete de arriba del todo.
2. **La anotación.** Falta `@Service`, `@Component` o el `@Bean`. Un método con `@Bean` no sirve si su clase no lleva `@Configuration` ni la encuentra nadie.
3. **La dependencia.** La pieza la pone una librería que no está en el `pom.xml`, o que está y le falta algo para activarse.
4. **El perfil o una condición.** Lleva `@Profile("prod")` y has arrancado sin perfil.

**Para la tercera,** arranca con `--debug`. Spring Boot imprime el informe de condiciones: cada configuración automática, con lo que se cumplió (`Positive matches`) y lo que no (`Negative matches`). Busca ahí el nombre de la pieza. Los `@Profile` no salen en ese informe: para la cuarta, mira en las primeras líneas del log qué perfil está activo y busca `@Profile` en el código.

**Un test rápido para no volver aquí.** Esto falla en tu máquina, no en el despliegue:

```java
@SpringBootTest
class AgendaApplicationTest {
    @Test
    void starts() { }
}
```

Necesita una base de datos: la de Testcontainers, como en [Tu primer test contra un PostgreSQL de verdad](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/probar-con-postgres). Los tests de clases sueltas no lo sustituyen: pasan aunque nada encaje con nada.

## Error típico

Apagar la alarma en lugar de mirar qué la ha disparado. Son las soluciones que más se copian, y las que una IA propone si solo le pegas el error:

- `ddl-auto=update` para el esquema: Hibernate inventa una columna nueva y vacía, y los datos se quedan en la antigua.
- `allow-circular-references=true`: el ciclo sigue, y quien venga después lo heredará.
- Un `@ComponentScan` a mano: desde ese momento sustituye al automático, y deja fuera otros paquetes.
- Quitar `@Validated`, o poner `required = false`.

Todas arrancan. Ante cada una, la pregunta es: «¿qué me estaba avisando esto?».

## Fuentes

- [Spring Framework: Dependency Injection](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
- [Spring Boot: Auto-configuration](https://docs.spring.io/spring-boot/reference/using/auto-configuration.html)
- [Spring Boot: estructura del código](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html)
