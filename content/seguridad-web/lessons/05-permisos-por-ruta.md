---
id: permisos-por-ruta
title: "Permisos por ruta y por rol"
minutes: 8
sources:
  - https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html
  - https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
---
## Por qué importa

La agenda tenía `/reports` protegido. Seis meses después alguien añadió `/reports-export`, que no encajaba con ninguna regla y quedó abierto. Nadie lo vio, porque funcionaba.

## Idea central

Empieza por una **tabla**, no por el código. Filas: lo que se puede hacer. Columnas: los roles.

| | Sin entrar | Técnico | Encargado |
| --- | --- | --- | --- |
| Pedir cita | Sí | Sí | Sí |
| Ver una visita | No | Solo las suyas | Todas |
| Cambiar la hora | No | No | Sí |
| Ver informes | No | No | Sí |

Con ella delante se ve enseguida que hay dos clases de regla. «Ver informes» depende **del rol**, y se decide con la dirección. «Solo las suyas» depende **del dato**, y la dirección no basta: es la lección siguiente.

Las primeras se escriben en la cadena de filtros:

```java
.authorizeHttpRequests(rules -> rules
    .requestMatchers(HttpMethod.POST, "/appointments").permitAll()
    .requestMatchers("/reports/**").hasRole("MANAGER")
    .requestMatchers("/visits/**").authenticated()
    .anyRequest().denyAll())
```

Fíjate en tres cosas:

- **El método cuenta.** `POST /appointments` está abierto; `GET /appointments`, no.
- **Gana la primera que encaja.** Una regla general delante de una concreta la anula.
- **`denyAll()` al final.** Lo que nadie ha pensado queda cerrado. Con `/reports-export` habría salido un 403 el primer día y alguien habría escrito la regla.

Un efecto que despista: cuando tu código falla, el servidor redirige por dentro a `/error`, y **esa dirección también pasa por las reglas**. Con `denyAll()`, un error interno se ve como un 401 o un 403. Se permite solo esa redirección, no la dirección. Va la primera, antes de las demás reglas:

```java
.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
```

Y ante una duda, **falla cerrado**: si no puedes comprobar un permiso porque algo ha fallado, la respuesta es no.

`@PreAuthorize("hasRole('MANAGER')")` pone la misma regla en un método. Hay que activarlo con `@EnableMethodSecurity`; sin eso, la anotación **no hace nada** y tampoco avisa. Úsalo como segunda capa en operaciones delicadas.

**¿Qué responder?**

| Respuesta | Cuándo |
| --- | --- |
| `401` | No sabemos quién eres: entra |
| `403` | Sabemos quién eres, y esto no te toca |
| `404` | Ni siquiera debes saber que existe |

**Pocos roles y con nombre de trabajo.** Un rol por persona o por pantalla acaba siendo imposible de revisar. Cuando una regla es «puede ver informes», hay quien prefiere comprobar ese permiso y repartirlo entre los roles.

## Error típico

Probar solo que quien puede, puede. Los fallos de seguridad están en lo contrario, así que por cada «no» de la tabla hace falta una prueba.

Una IA suele terminar la cadena con `.anyRequest().authenticated()` y escribir pruebas del camino feliz. Lo primero deja cada ruta nueva abierta a todo el equipo; lo segundo no lo detectará nunca.

## Fuentes

- [Spring Security: autorizar peticiones](https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html)
- [Spring Security: autorizar métodos](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)
- [OWASP: autorización](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
