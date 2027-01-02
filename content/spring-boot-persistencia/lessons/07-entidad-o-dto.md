---
id: entidad-o-dto
title: "Lo que guardas no es lo que enseñas"
minutes: 8
sources:
  - https://docs.spring.io/spring-data/jpa/reference/repositories/projections.html
  - https://docs.spring.io/spring-framework/reference/data-access/dao.html
---
## Por qué importa

Añades a `Technician` una columna con su teléfono personal. Nadie toca la API, pero el controlador devolvía la entidad tal cual: desde ese despliegue, el teléfono sale en todas las respuestas.

## Idea central

Recuerda las capas y la [validación](https://andresfernandeznad.github.io/mi-academia/m/http-apis/spring-validar-errores) de la guía de Spring Boot, ahora con una pieza más:

| Capa | Su trabajo | Qué maneja |
| --- | --- | --- |
| Controlador | Traducir HTTP: rutas, cabeceras y validar lo que llega con `@Valid` o a mano | Objetos de la API |
| Servicio | Reglas y transacciones | Recibe datos, trabaja con entidades y devuelve objetos de la API |
| Repositorio | Leer y guardar | Entidades |

Un objeto de la API (**DTO**) tiene justo los campos del contrato. Como no cambia, un `record` le va perfecto:

```java
record VisitResponse(UUID id, String address, String technicianEmail) {

    static VisitResponse of(Visit visit) {
        var technician = visit.getTechnician();
        return new VisitResponse(visit.getId(), visit.getAddress(),
                technician == null ? null : technician.getEmail());
    }
}
```

**La conversión se hace en el servicio, dentro de la transacción,** porque ahí todavía se pueden cargar las relaciones. Hacia fuera solo sale el `record`.

Separarlos permite que cada uno cambie por su motivo: la tabla, porque quieres guardarlo mejor; el contrato, porque el cliente necesita otra cosa. Si el contrato dice «correo del técnico» y la tabla guarda un `technician_id`, la conversión es el sitio donde se encuentran.

Hacia dentro pasa lo mismo. Recibe un DTO con los campos que se **pueden** enviar. Si recibes la entidad, un cliente puede mandar `"status": "DONE"` o un `id`, y se lo guardas.

Cuando solo quieres leer unas columnas, el repositorio puede devolver el `record` directamente. Spring Data lo llama **proyección**.

## Error típico

Devolver la entidad «porque tiene los mismos campos». Al convertirla en JSON, Jackson recorre también las relaciones. Según el caso, falla porque la transacción ya terminó, lanza una consulta por cada una o entra en un bucle: el técnico tiene visitas, que tienen técnico, que tiene visitas…

Las IA suelen proponer `@JsonIgnore` en la entidad. Corta el bucle, pero deja el contrato de tu API escrito en la clase de la tabla.

## Fuentes

- [Spring Data JPA: Projections](https://docs.spring.io/spring-data/jpa/reference/repositories/projections.html)
- [Spring Framework: DAO Support](https://docs.spring.io/spring-framework/reference/data-access/dao.html)
