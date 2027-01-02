---
id: spring-security-por-dentro
title: "Spring Security por dentro"
minutes: 10
sources:
  - https://docs.spring.io/spring-security/reference/servlet/architecture.html
  - https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html
  - https://docs.spring.io/spring-security/reference/servlet/authentication/architecture.html
---
## Por qué importa

Añades la dependencia de Spring Security y, sin tocar nada, todo responde 401 y aparece una contraseña en el log. Parece magia, y por eso mucha gente lo configura copiando hasta que deja de molestar. Con un plano de cuatro piezas dejas de adivinar.

## Idea central

Antes de llegar a tu controlador, cada petición cruza una **cadena de filtros**. Cada uno hace una cosa y deja pasar o corta:

1. **Recuperar quién eres.** Lee la sesión y deja el resultado en el `SecurityContext`, a mano durante esa petición.
2. **Protección CSRF** (lección 7).
3. **Entrada,** si la petición es la de entrar.
4. **Autorización.** Mira tus reglas: ¿esta persona puede ir a esta dirección?

Si el último dice que no, decide la respuesta así: si no has entrado, el `AuthenticationEntryPoint` responde **401**; si has entrado y no puedes, el `AccessDeniedHandler` responde **403**. Ojo: eso pasa en los filtros, **fuera** de tu `@RestControllerAdvice`. Si quieres que esos errores tengan el formato de tu API, escribes los dos en `http.exceptionHandling(…)`.

```java
@Bean
SecurityFilterChain agenda(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(rules -> rules
            .requestMatchers("/health").permitAll()
            .requestMatchers("/reports/**").hasRole("MANAGER")
            .anyRequest().authenticated())
        .formLogin(Customizer.withDefaults())
        .build();
}
```

Las reglas se miran **en orden** y gana la primera que encaja.

**Las piezas de la entrada:**

| Pieza | Qué hace |
| --- | --- |
| `UserDetailsService` | Busca a la persona por su nombre y devuelve su hash y sus roles |
| `PasswordEncoder` | Compara lo escrito con el hash |
| `AuthenticationManager` | Junta las dos y devuelve un `Authentication`, o lanza una excepción |
| `SecurityContextRepository` | Guarda el resultado en la sesión, para la petición siguiente |

Con el formulario incluido, todo eso ocurre solo. Si la entrada es un `POST` con JSON en tu propio controlador, haces tú los pasos: autenticar, renovar la sesión y **guardar** el contexto. Si olvidas lo último, entras bien y la petición siguiente responde 401.

En un controlador, pide la persona como parámetro: `Authentication who`. `who.getName()` es su nombre, y viene de la sesión, no de la petición.

Un detalle de nombres: `hasRole("MANAGER")` busca el permiso `ROLE_MANAGER`. El prefijo lo pone él.

## Error típico

Responder a un 403 con `csrf.disable()` y `permitAll()` hasta que funcione. Es la respuesta número uno en los foros y la que más repiten las IA. Un 403 tiene una razón concreta: sube el log de `org.springframework.security` a `DEBUG` en tu ordenador y te dice qué filtro ha cortado.

También es común encontrar ejemplos con `WebSecurityConfigurerAdapter` o `antMatchers`. Son de versiones antiguas y ya no existen.

## Fuentes

- [Spring Security: arquitectura](https://docs.spring.io/spring-security/reference/servlet/architecture.html)
- [Spring Security: sesión y autenticación a mano](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html)
- [Spring Security: piezas de la autenticación](https://docs.spring.io/spring-security/reference/servlet/authentication/architecture.html)
