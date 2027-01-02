---
id: json-sin-sorpresas
title: "JSON: lo que se pierde al traducir"
minutes: 9
sources:
  - https://docs.spring.io/spring-boot/reference/features/json.html
  - https://www.rfc-editor.org/rfc/rfc8259.html
  - https://www.rfc-editor.org/rfc/rfc3339.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Busca qué traducciones pierden información en la API heredada y demuéstralo con el JSON de entrada y el de salida."
  learn: "A decidir con criterio qué se acepta, qué se rechaza y qué significa una fecha."
  workshop: true
---
## Por qué importa

El JSON llega bien y tu objeto tiene otra cosa. Nadie ha lanzado un error: la traducción ha decidido por ti, y no te lo ha contado.

## Idea central

JSON solo tiene texto, números, booleanos, listas, objetos y `null`. Todo lo demás es un acuerdo. Esto hace Spring Boot 4, con Jackson 3, si no le dices nada:

| Llega | En tu `record` | Resultado |
| --- | --- | --- |
| No llega `noches`, y es `int` | | **400** |
| No llega `noches`, y es `Integer` | `null` | 200 |
| `"noches": 1.9`, y es `int` | **1** | 200, sin avisar |
| `"noches": "3"`, y es `int` | 3 | 200 |
| Un campo que no conoces | | **se ignora** |
| Un valor nuevo de un `enum` | | 400 |

**Un campo desconocido, ¿se ignora?** Depende de quién habla:

- Lo que **lees de otros**, sí. Añadirán campos sin avisarte y no debe romperte.
- Lo que **te envían**, piénsalo. Si lo ignoras, quien lo envía creerá que ha servido de algo.

Se cambia para toda la aplicación con `spring.jackson.deserialization.fail-on-unknown-properties=true`, y se deja tolerante un tipo concreto con `@JsonIgnoreProperties(ignoreUnknown = true)`.

**Fechas.** Hay dos cosas distintas, y mezclarlas es el error más caro:

- **Un momento:** cuándo ocurrió algo. Viaja con su desfase, como en RFC 3339: `2026-05-05T18:30:00+02:00` o `…Z`. En Java, `Instant` u `OffsetDateTime`.
- **Un día del calendario:** un cumpleaños, el día de una factura. `2026-05-05`, sin hora ni zona. En Java, `LocalDate`.

Pasar de un momento a un día **necesita una zona**, y la decide el negocio, no el servidor. Y otra sorpresa: un `OffsetDateTime` que llega con `+02:00` se convierte a UTC al leerlo. Es el mismo momento, pero el desfase original se ha perdido.

**Números.** JavaScript solo es exacto hasta 9.007.199.254.740.991. Un identificador de 64 bits puede llegar cambiado: envíalo como texto. El dinero, en céntimos enteros o como texto, no como `12.5`.

**`null` o ausente.** En un PATCH, «no lo toques» y «bórralo» son distintos, y un `record` los ve igual.

Lo que más protege es un test **del JSON**, no del objeto: escribe a mano el texto que llega y comprueba el texto que sale.

## Error típico

Probar convirtiendo tu objeto a JSON y volviéndolo a leer. Siempre cuadra, porque usas las mismas reglas en los dos sentidos. El otro lado no las tiene.

Las IA arreglan un fallo de formato con un ajuste **global** de Jackson. Arregla esa ruta y cambia las otras cincuenta.

## Fuentes

- [Spring Boot: JSON](https://docs.spring.io/spring-boot/reference/features/json.html)
- [RFC 8259: JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [RFC 3339: fechas](https://www.rfc-editor.org/rfc/rfc3339.html)
