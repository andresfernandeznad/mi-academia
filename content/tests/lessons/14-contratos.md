---
id: contratos
title: "Un acuerdo que se puede ejecutar"
minutes: 10
sources:
  - https://martinfowler.com/bliki/ContractTest.html
  - https://docs.spring.io/spring-cloud-contract/reference/getting-started/introducing-spring-cloud-contract.html
  - https://docs.pact.io/
---
## Por qué importa

La API del taller cambia `ready` por `readyAt`. Sus tests, en verde: los han actualizado. Los de la pantalla, también: usan un JSON inventado que sigue diciendo `ready`. Se publica todo y ninguna bici aparece como lista. Cada lado probó su propia idea del otro.

## Idea central

Entre dos programas hay un acuerdo: direcciones, nombres, tipos y códigos. Si vive solo en la cabeza de cada equipo, o en dos copias, se separa sin que nadie lo note.

Un **test de contrato** usa **un solo acuerdo, escrito en un fichero, y lo comprueba en los dos lados**:

```json
{ "id": 7, "bike": "Roja", "readyAt": "2027-03-01" }
```

- **Quien ofrece la API** demuestra que responde **eso**, con esos nombres y tipos.
- **Quien la usa** demuestra que entiende **eso**: su doble devuelve ese mismo fichero, y no un JSON escrito a mano.

Ninguno de los dos necesita al otro encendido. Y si alguien cambia el fichero, o su lado, alguno de los dos tests falla **antes** de publicar.

```java
api.perform(get("/repairs/7"))
    .andExpect(content().json(agreed("repair"), JsonCompareMode.STRICT));
```

`STRICT` no admite campos de más ni de menos. Si no lo pones, un campo nuevo pasa sin avisar, que a veces es justo lo que quieres: añadir suele ser inofensivo y quitar o renombrar, no.

**La prueba del nueve:** cambia un nombre en el fichero del acuerdo. Si no fallan los dos lados, hay un lado que no lo está usando.

**Qué entra y qué no.** El contrato habla de la forma: qué campos hay, de qué tipo, qué códigos. No de las reglas: que el descuento esté bien calculado se prueba en otro sitio. Y basta con lo que el consumidor **usa**.

**Herramientas.** Con dos piezas en el mismo repositorio, un fichero compartido basta. Con equipos y repositorios distintos, hace falta repartir los acuerdos y saber quién depende de qué:

| | Quién escribe el acuerdo | Qué hace por ti |
| --- | --- | --- |
| **Spring Cloud Contract** | Normalmente, al lado de la API, a menudo a propuesta de quien la usa | Genera los tests de la API, y un doble que se publica para quien la consume |
| **Pact** | Sale de los tests de quien la usa | La API comprueba los de todos sus clientes; hay versión para muchos lenguajes |

Un esquema **OpenAPI**, como el del módulo de APIs, es otra clase de acuerdo: describe toda la API, y se puede comprobar que las respuestas lo cumplen. Le falta saber qué usa de verdad cada cliente.

Cuando el otro lado no es tuyo, como un proveedor de pagos, no va a ejecutar tu contrato. Entonces haces un test aparte, unas pocas veces al día, contra su entorno de pruebas, para saber si tu doble todavía se le parece.

## Error típico

Generar el fichero del acuerdo a partir de la respuesta actual, en cada ejecución. Siempre coincide, así que no comprueba nada.

Una IA que cambia la API actualiza también el JSON de ejemplo, el test y la pantalla, todo en verde. Es correcto si los dos lados se publican a la vez. Si hay una aplicación móvil instalada, acabas de dejarla fuera: mira qué ficheros del contrato ha tocado antes que nada.

## Fuentes

- [Martin Fowler: test de contrato](https://martinfowler.com/bliki/ContractTest.html)
- [Spring Cloud Contract: introducción](https://docs.spring.io/spring-cloud-contract/reference/getting-started/introducing-spring-cloud-contract.html)
- [Pact: documentación](https://docs.pact.io/)
