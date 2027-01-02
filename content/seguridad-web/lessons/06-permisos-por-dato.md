---
id: permisos-por-dato
title: "Permisos sobre cada dato"
minutes: 9
sources:
  - https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/
  - https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/
  - https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
---
## Por qué importa

Un cliente abre su factura en `/invoices/1041`. Cambia el número a `1042` y ve la de su vecino. Ha entrado con su cuenta, la ruta está protegida y todo «funciona». Es el riesgo número uno en APIs, y ningún filtro lo para.

## Idea central

La regla de la ruta dice «puede ver facturas». Falta la otra mitad: **¿puede ver esta?** Solo lo sabes después de leer el dato, así que se comprueba donde se carga.

```java
Invoice find(UUID id, String customer) {
    return invoices.findByIdAndCustomer(id, customer)
        .orElseThrow(InvoiceNotFound::new);
}
```

La persona va **dentro de la consulta**. Así no hay un momento en que tengas la factura ajena en la mano y se te pueda olvidar mirar. Y si no es suya, responde lo mismo que si no existiera: un 404. Un 403 confirmaría que la factura 1042 existe.

Cuatro sitios donde se escapa:

- **Las demás operaciones.** Protegiste el `GET` y olvidaste el `PATCH`, el PDF o los comentarios que cuelgan de la factura. Una sola función para cargar, que usen todas, lo evita.
- **Los listados y los totales.** Si la lista enseña las de todos, da igual que el detalle esté cerrado. El filtro va en la consulta, no en la pantalla. «Hay 312 facturas» también cuenta algo.
- **Los campos.** Puedes ver tu factura, pero no cambiarle el importe. Si tu código copia todo lo que llega, un `{"total": 0}` funcionará. Acepta una **lista de campos permitidos** para cada rol.
- **La identidad.** `{"author": "ana"}` en el cuerpo lo escribe quien quiera. Quién hace algo se saca de la sesión, nunca de la petición.

Un identificador aleatorio, como un UUID, hace más difícil adivinar. No es un permiso: las direcciones se reenvían, se quedan en el historial y salen en los registros.

**Los permisos cambian.** Si una visita pasa de un técnico a otro, el primero deja de verla en ese momento. Por eso se comprueba cada vez, sin guardarlo en la sesión.

**Cómo se prueba.** Dos personas del mismo rol y un dato de cada una. Con la primera, intenta leer, cambiar y listar lo de la segunda, y mira en la base de datos que no ha cambiado nada.

## Error típico

Filtrar en Angular: el servidor envía todas las visitas y la pantalla enseña las tuyas. Con las herramientas del navegador se ven las demás.

Si pides a una IA «que cada técnico vea solo sus visitas», suele arreglar el listado y dejar abierto `/visits/{id}`. Pídele una tabla con **todas** las rutas que tocan ese dato y qué comprueba cada una.

## Fuentes

- [OWASP API1: autorización por objeto](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/)
- [OWASP API3: autorización por propiedad](https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/)
- [OWASP: referencias directas inseguras](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)
