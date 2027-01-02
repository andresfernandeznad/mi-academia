---
id: spring-por-partes
title: "Arrancar solo la parte que pruebas"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
  - https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/ctx-management/caching.html
  - https://docs.spring.io/spring-framework/reference/testing/mockmvc.html
---
## Por qué importa

La suite del taller tarda seis minutos, y cinco se van en leer «Started WorkshopApplication» una y otra vez. Cada clase de test arranca la aplicación entera para mirar una cosa pequeña.

## Idea central

Lo primero: **una regla no necesita Spring**. `new Workshop(repairs, clock)` funciona en un test normal. Spring hace falta cuando quieres probar algo que hace Spring: convertir JSON, asociar una ruta, abrir una transacción.

Y entonces no hace falta todo. Spring Boot sabe arrancar **una rodaja**:

| Anotación | Qué arranca | Para probar |
| --- | --- | --- |
| `@WebMvcTest(RepairsController.class)` | Ese controlador, el JSON y los errores | Rutas, códigos y formato |
| `@JdbcTest`, `@DataJpaTest` | El acceso a datos | Consultas y restricciones |
| `@SpringBootTest` | Todo | Que las piezas encajan |

Con la rodaja web no hay servidor ni puerto: `MockMvc` llama al controlador por dentro. Lo que el controlador necesita lo pones con un doble:

```java
@WebMvcTest(RepairsController.class)
class RepairsControllerTest {
  @Autowired MockMvc api;
  @MockitoBean Workshop workshop;

  @Test
  void anUnknownRepairIsNotFound() throws Exception {
    when(workshop.find(9)).thenThrow(new RepairNotFound(9));
    api.perform(get("/repairs/9")).andExpect(status().isNotFound());
  }
}
```

Aquí se prueba lo que es **del controlador**: que un id desconocido es un `404`, que una fecha mal escrita es un `400`, que el JSON lleva los nombres acordados. La regla del negocio ya está probada más abajo.

En una rodaja solo entran las piezas de ese tipo. Tu `@Repository` propio, el que usa `JdbcClient`, **no** entra en `@JdbcTest`: añádelo con `@Import(Repairs.class)`.

**El contexto se guarda y se comparte.** Spring arranca un contexto una vez y lo reutiliza en todas las clases que piden **exactamente la misma configuración**. Cada cosa distinta crea otro: un `@MockitoBean` diferente, otra propiedad, otro perfil. `@DirtiesContext` lo tira a la basura.

Por eso una suite con veinte clases y veinte mezclas de dobles arranca veinte veces. Se arregla usando pocas configuraciones, las mismas en todas.

## Error típico

`@SpringBootTest` en todo, «porque así seguro que funciona». Funciona, tarda y falla por cualquier cosa: una propiedad que falta tumba un test de redondeo.

Una IA lo pone por costumbre, y lo acompaña de `@MockitoBean` para casi todo. Es lo peor de los dos mundos: el arranque completo y nada de verdad dentro.

## Fuentes

- [Spring Boot: probar aplicaciones](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)
- [Spring: los contextos se reutilizan](https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/ctx-management/caching.html)
- [Spring: MockMvc](https://docs.spring.io/spring-framework/reference/testing/mockmvc.html)
