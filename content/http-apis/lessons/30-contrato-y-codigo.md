---
id: contrato-y-codigo
title: "Que el contrato no mienta"
minutes: 8
sources:
  - https://spec.openapis.org/oas/latest.html
  - https://www.rfc-editor.org/rfc/rfc9745.html
  - https://www.rfc-editor.org/rfc/rfc8594.html
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Corrige el contrato heredado, compruébalo con un test y cambia la dirección sin romper a la tienda."
  learn: "A mantener un contrato en el que se puede confiar y a cambiarlo con gente dentro."
  workshop: true
---
## Por qué importa

Quieres cambiar un campo de texto por un objeto. Es mejor en todo. También lo usan dos webs, una hoja de cálculo y alguien a quien no conoces.

## Idea central

**Primero, que sea cierto.** Un contrato que nadie ejecuta se desvía en semanas. Ponle un test que compare **respuestas reales** con el YAML:

1. llama a la ruta;
2. busca en el contrato esa ruta, ese método y **ese código**;
3. valida el cuerpo contra su esquema.

OpenAPI 3.1 usa JSON Schema, así que sirve cualquier validador. En Java, `com.networknt:json-schema-validator`. Pon `additionalProperties: false` en las respuestas mientras pruebas: sin eso, un campo sin documentar pasa.

Prueba también los errores. Son la parte que más miente.

**Después, cambia sin romper.** ¿Qué rompe a quien ya te usa?

| No suele romper | Rompe |
| --- | --- |
| Añadir una ruta o un campo opcional | Quitar o renombrar un campo |
| Añadir un campo a la respuesta | Cambiar su tipo o su significado |
| Aceptar más valores de entrada | Hacer obligatorio lo que no lo era |

Cambiar `precio` de texto a objeto está en la segunda columna. Se hace en tres fases, con días o meses entre ellas:

**1. Amplía.** Añade el campo nuevo **al lado** del viejo. Las respuestas llevan los dos. Las peticiones aceptan cualquiera. Decide qué pasa si llegan ambos, y que nunca se contradigan: al cambiar uno, el otro también.

**2. Migra.** Avisa y mide:

```
Deprecation: @1764547200
Sunset: Mon, 30 Nov 2026 23:59:59 GMT
```

`Deprecation` lleva la fecha desde la que está en desuso, en segundos desde 1970 y con una arroba. `Sunset`, el día en que dejará de funcionar. En el contrato, `deprecated: true`.

Nadie lee cabeceras por su cuenta. **Registra quién sigue usando lo viejo** y escríbele.

**3. Recorta,** cuando el registro diga que nadie lo usa, no cuando llegue la fecha.

Una versión nueva entera (`/v2`) es la misma idea aplicada a toda la API, y mucho más cara: mantienes dos. Resérvala para cuando el cambio no quepa al lado.

En la revisión de un cambio, compara los dos contratos. Hay herramientas que lo hacen y detectan lo que rompe. Un campo quitado en el YAML es una pregunta obligada: ¿quién lo usaba?

## Error típico

Arreglar el contrato para que el test pase, sin preguntarse cuál de los dos estaba bien. El test dice que no coinciden, no quién miente.

Las IA renombran un campo «por claridad» en el servidor, el contrato y los tests a la vez. Todo queda en verde, y lo único que no aparece en el cambio son los clientes.

## Fuentes

- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [RFC 9745: Deprecation](https://www.rfc-editor.org/rfc/rfc9745.html)
- [RFC 8594: Sunset](https://www.rfc-editor.org/rfc/rfc8594.html)
