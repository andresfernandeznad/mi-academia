---
id: contrato-openapi
title: "El contrato: OpenAPI"
minutes: 8
sources:
  - https://spec.openapis.org/oas/latest.html
  - https://learn.openapis.org/
---
## Por qué importa

Backend dice que `priority` es opcional y el frontend la da por segura. Nadie miente: el acuerdo estaba en un mensaje de hace dos meses. Un contrato que lee una máquina convierte esa discusión en un error de compilación.

## Idea central

**OpenAPI** describe una API HTTP en YAML o JSON: rutas, parámetros, cuerpos y respuestas.

```yaml
openapi: 3.1.1
info:
  title: HelpDesk API
  version: 1.0.0
paths:
  /tickets/{id}:
    get:
      operationId: findTicket
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        "200":
          description: The ticket
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Ticket" }
        "404":
          description: Ticket not found
components:
  schemas:
    Ticket:
      type: object
      required: [id, title]
      properties:
        id: { type: string }
        title: { type: string }
        assignee: { type: [string, "null"] }
```

Con ese fichero puedes generar el cliente de Angular, la documentación y pruebas que comprueben que el servidor cumple.

Hay dos formas de trabajar. **Contrato primero:** escribes el YAML, lo acordáis y después programáis; frontend y backend avanzan en paralelo. **Código primero:** se genera desde los controladores; es rápido, pero el contrato es una consecuencia y no una decisión.

Hay dos versiones que no debes confundir: `openapi` es la de la **especificación** e `info.version` la de **tu documento**. Antes de usar la última versión de la especificación, comprueba que tus herramientas la admiten.

## Error típico

Documentar solo el caso feliz. Si el 404 y el 409 no están en el contrato, el cliente generado no los conoce y cada pantalla improvisa.

Las IA generan OpenAPI convincente con dos fallos típicos: olvidan `required`, con lo que **todos los campos son opcionales**, y usan `nullable: true`, que era de OpenAPI 3.0 y desde la 3.1 se expresa como `type: [string, "null"]`.

## Fuentes

- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [OpenAPI: Getting Started](https://learn.openapis.org/)
