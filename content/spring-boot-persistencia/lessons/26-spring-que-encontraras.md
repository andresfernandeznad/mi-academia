---
id: spring-que-encontraras
title: "El Spring que hay en las empresas"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/upgrading.html
  - https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide
  - https://docs.spring.io/spring-framework/reference/testing/annotations/integration-spring/annotation-mockitobean.html
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «Sube de versión sin que nadie lo note», con un programa pequeño en `reparto/`."
  learn: "A reconocer qué es antiguo, qué es un fallo y en qué orden tocarlo."
  workshop: true
---
## Por qué importa

Aquí trabajas con la versión actual y sin adornos. El repositorio de tu próximo trabajo llevará años funcionando, con las costumbres de cuando se escribió. No está mal: es antiguo. Saber leerlo, y distinguir lo que hay que cambiar de lo que se puede dejar, es la mitad del trabajo.

## Idea central

**Si ves esto, significa esto:**

| Ves | Qué es | Qué haces |
| --- | --- | --- |
| `import javax.persistence` | Spring Boot 2 | Sin soporte gratuito desde 2023. Subir es un proyecto, no una tarde |
| `import jakarta…` y `com.fasterxml.jackson.databind` | Spring Boot 3, con Jackson 2 | Muy común. Sin soporte gratuito desde junio de 2026: conviene tener un plan para subir |
| `@Autowired` en un campo | Estilo antiguo | En código nuevo, constructor. El que hay, cuando lo toques |
| `RestTemplate` | El cliente HTTP anterior | Funciona, pero desde Spring Boot 4.2 está marcado para desaparecer. En código nuevo, `RestClient`. Mira si tiene **plazos** |
| `@Data`, `@Builder`, `@RequiredArgsConstructor` | Lombok: genera métodos al compilar | `@Data` en una entidad es peligroso, abajo |
| `@Mapper` en una interfaz | Mira el `import`. `org.mapstruct` genera la conversión a DTO; `org.apache.ibatis` es MyBatis, consultas SQL | Lo que genera MapStruct está en `target/generated-sources` |
| `@MockBean` | Un doble dentro del contexto de Spring | En la 4 ya no existe: `@MockitoBean` |
| H2 en los tests | Una base de datos en memoria | No es PostgreSQL: acepta cosas que la real rechaza, y al revés |
| `WebSecurityConfigurerAdapter` | Seguridad de Spring Boot 2 | En la 3 desapareció: ahora es un `@Bean SecurityFilterChain` |
| Ni rastro de `open-in-view` | Está activo | Apagarlo saca a la luz `LazyInitializationException`: hazlo con tests |

**`@Data` en una entidad.** Genera `equals`, `hashCode` y `toString` con **todos** los campos, también las relaciones. Escribir la visita en el log carga a su técnico, que escribe sus visitas, que escriben a su técnico… `StackOverflowError`. Y una entidad dentro de un `HashSet` se pierde al cambiarle un campo. Con Lombok, en las entidades, solo `@Getter` y lo justo.

**La regla para convivir:** escribe como el resto del proyecto, salvo que lo del proyecto sea un fallo. Un servicio con `RestClient` en medio de veinte con `RestTemplate` no aporta nada por sí solo: el cambio se hace de todos a la vez, en su propio pull request; un `RestTemplate` sin plazos sí se arregla, y hoy. Las limpiezas van en un pull request aparte, sin cambios de comportamiento.

**Subir de versión,** cuando toque:

1. **¿Cuál usáis y hasta cuándo tiene soporte?** La fecha está en la página de Spring Boot. Es el mejor argumento para pedir tiempo.
2. **Antes de empezar, tests que pasen.** Sin ellos no sabrás qué has roto. Si no hay, escribe los de las rutas principales contra una base de datos real.
3. **Primero, a la última de la que tienes:** de la 3.2 a la 3.5, por ejemplo. Ahí lo que va a desaparecer sale **marcado como obsoleto**, con el sustituto al lado. Quita todos esos avisos.
4. **Después, la mayor,** con la guía de migración abierta. Añade `spring-boot-properties-migrator` mientras dura: al arrancar dice qué propiedades han cambiado de nombre. Quítalo al terminar.
5. **Una cosa por pull request.** Subir de versión y cambiar de paso a `RestClient` son dos.

**Lo que más toca el salto de la 3 a la 4:**

- **Jackson 3.** El paquete pasa de `com.fasterxml.jackson` a `tools.jackson`, menos las anotaciones, que se quedan donde estaban. `JsonSerializer` es `ValueSerializer`, `@JsonComponent`, `@JacksonComponent`, y en lugar de `ObjectMapper` se usa `JsonMapper`. Varios valores por defecto cambian: **el JSON puede salir distinto sin que falle nada**. Por eso, antes de subir, un test que compare el JSON campo a campo.
- **Spring Boot está partido en módulos.** Muchas clases cambian de paquete y algunas piezas, como las de llamar a otros sistemas, piden su propio *starter*.
- **Propiedades con otro nombre.** Unas impiden arrancar y otras se ignoran en silencio.

No te aprendas la lista: está entera en la guía de migración. Busca en ella cada error de compilación.

**Las versiones de las demás librerías** las decide Spring Boot. Si en el `pom.xml` hay versiones escritas a mano, pregunta por qué: a veces fue por un fallo de seguridad ya resuelto, y ahora impiden subir.

## Error típico

Modernizarlo todo la primera semana. Un pull request de 200 ficheros que «solo limpia» no lo puede revisar nadie, y el primer fallo que aparezca llevará tu nombre.

Con una IA el riesgo es otro: mezcla versiones. Te da `@MockBean` en un proyecto con Spring Boot 4 o un `import tools.jackson` en uno con la 3. Dile la versión exacta, que está en el `<parent>` del `pom.xml`, y compila antes de leer el resto.

## Fuentes

- [Spring Boot: Upgrading](https://docs.spring.io/spring-boot/upgrading.html)
- [Spring Boot: guía de migración a la versión 4](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- [Spring Framework: @MockitoBean](https://docs.spring.io/spring-framework/reference/testing/annotations/integration-spring/annotation-mockitobean.html)
