---
id: transactional
title: "@Transactional: dónde empieza y dónde acaba"
minutes: 9
sources:
  - https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html
  - https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html
---
## Por qué importa

Cerrar una visita son dos escrituras: el resultado y las piezas gastadas. Si la segunda falla y la primera queda, el almacén ya no cuadra y nadie lo sabe. En el módulo anterior lo resolvías con `BEGIN` y `COMMIT`. Aquí lo declaras, y tienes que saber dónde caen.

## Idea central

```java
@Service
class VisitService {

    @Transactional
    public VisitResponse finish(UUID id, List<String> partNames) {
        Visit visit = visits.findById(id).orElseThrow(VisitNotFoundException::new);
        visit.finish();
        partNames.forEach(name -> parts.save(new Part(visit, name)));
        return VisitResponse.of(visit);
    }
}
```

Spring no cambia tu método: pone delante un objeto intermediario, el **proxy**. Quien pide un `VisitService` recibe el proxy, que hace esto:

1. Pide una conexión y empieza la transacción.
2. Llama a tu método.
3. Si termina bien, confirma. Si sale una excepción **no comprobada** (`RuntimeException`) o un `Error`, deshace.

**Dónde ponerlo.** En el método del servicio que representa la operación completa. Cada método de un repositorio ya tiene su propia transacción: sin la tuya, dos `save` seguidos son dos transacciones, y la segunda puede fallar sola.

**El commit es posterior a tu `return`.** Un error que solo aparece al confirmar, como un cambio que choca con otro, no lo puedes capturar dentro del método. Lo recibe quien lo llama y, si nadie lo captura, tu `@RestControllerAdvice`.

`@Transactional(readOnly = true)` es para los métodos que solo leen: Hibernate no busca cambios que guardar. Si modificas una entidad ahí, el cambio **se pierde sin avisar**.

**Mientras dura, ocupas una conexión** de las diez. Si dentro llamas a una web que tarda 20 segundos, bastan diez peticiones para dejar a las demás esperando. Lo lento, fuera. Cómo se hace está en [Avisar cuando ya es verdad](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/despues-del-commit).

## Error típico

Capturar la excepción dentro del método y apuntarla en el log. Spring ve que el método ha terminado bien y confirma lo que haya: la mitad del trabajo.

Las IA suelen poner `@Transactional` en el controlador o en cada método del repositorio. En el primero, la transacción abarca cosas que no son datos; en el segundo, cada paso se confirma por separado.

## Fuentes

- [Spring Framework: Using @Transactional](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)
- [Spring Framework: Rolling Back a Declarative Transaction](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html)
