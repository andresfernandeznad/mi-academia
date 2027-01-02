---
id: probar-los-permisos
title: "Probar lo que no se puede hacer"
minutes: 9
sources:
  - https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/authentication.html
  - https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/csrf.html
  - https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
---
## Por qué importa

En el taller, solo la jefa cambia los precios. Hay un test que entra como jefa, cambia uno y comprueba que queda guardado. Un día alguien reordena las reglas de seguridad y cualquier mecánico puede hacerlo también. El test de la jefa sigue en verde: ella todavía puede.

## Idea central

Un permiso tiene dos caras, y la que protege es la que dice **no**. Nadie se queja de un permiso de más, así que solo lo verá un test.

`spring-boot-starter-security-test` permite decir quién llama, sin pasar por la pantalla de entrada:

```java
@WebMvcTest(PricesController.class)
@Import(WebSecurity.class) // Tus reglas de seguridad
class PricesControllerTest {
  @Autowired MockMvc api;
  @MockitoBean Workshop workshop;

  @Test
  void aMechanicCannotChangePrices() throws Exception {
    api.perform(put("/prices/7?cents=4000")
            .with(user("eva").roles("MECHANIC")).with(csrf()))
        .andExpect(status().isForbidden());

    verifyNoInteractions(workshop);
  }
}
```

La última línea importa: comprueba que **no se ha hecho nada**, y no solo que se ha contestado que no.

**Comprueba que son tus reglas.** La rodaja `@WebMvcTest` no carga tus clases `@Configuration`. Sin el `@Import`, Spring aplica su seguridad por defecto, que solo pide haber entrado: el mecánico cambiaría el precio en el test y nadie te avisaría de por qué.

**La tabla de permisos es la lista de casos.** Escríbela antes que los tests:

| | Sin entrar | Mecánico | Jefa |
| --- | --- | --- | --- |
| Ver precios | 401 | 200 | 200 |
| Cambiar precios | 401 | **403** | 204 |
| Ver la reparación de otro taller | 401 | **404** | **404** |

`401` es «no sé quién eres» y `403`, «sé quién eres y no puedes».

**Una trampa con CSRF.** Si tu aplicación usa cookies, una petición que cambia datos sin el token CSRF recibe `403`. Un test que espera `403` y se olvida de `csrf()` pasa siempre, aunque el permiso esté abierto: lo está parando otra puerta. Por eso:

- en los tests de permisos, manda siempre `with(csrf())`;
- ten **un** test aparte que no lo mande, con alguien que sí tiene permiso, y que espere `403`.

**Permisos por dato.** «Cada cliente ve sus bicis» no depende de la ruta, sino de la fila. Una rodaja web con un doble no lo puede comprobar. Hace falta la consulta de verdad, con **dos** clientes en la base de datos, y que uno pida lo del otro. Es el fallo de permisos más frecuente y el que menos se prueba.

## Error típico

Apagar la seguridad en los tests, con `addFilters = false`, porque todo daba `401`. Desde ese día, nada de lo que pruebes dice si está protegido.

Una IA escribe el caso de quien puede y da el trabajo por hecho. Dale la tabla completa y pide un test por celda.

## Fuentes

- [Spring Security: probar como alguien](https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/authentication.html)
- [Spring Security: CSRF en los tests](https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/csrf.html)
- [Spring Boot: qué carga cada rodaja](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)
