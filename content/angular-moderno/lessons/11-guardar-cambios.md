---
id: guardar-cambios
title: "Guardar cuando la red y los demás existen"
minutes: 9
sources:
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match
  - https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/412
  - https://angular.dev/guide/http/making-requests
---
## Por qué importa

Una socia pulsa «Pagar». No pasa nada. Pulsa otra vez. Le cobran dos veces. En el módulo de APIs aprendiste qué hace el servidor con eso; ahora te toca la otra mitad, porque **quien decide si es un reintento o una orden nueva es la pantalla**.

## Idea central

Al guardar pueden pasar cinco cosas, no dos:

| Qué ha pasado | Qué haces |
| --- | --- |
| Ha ido bien | Dilo, y enseña lo que ha devuelto el servidor |
| Hay un dato mal (`422`) | El error, en su campo |
| Alguien lo ha cambiado antes (`412`) | Enseña lo nuevo y que decida la persona |
| No le toca (`403`, `404`) | Explícalo; reintentar no sirve |
| No hay respuesta, o es un `5xx` | **No sabes** si se hizo. Conserva todo y deja repetir |

**El doble clic.** Desactiva el botón mientras se envía y comprueba lo mismo al entrar en el método: entre el primer clic y el repintado puede colarse otro.

```ts
async save(): Promise<void> {
  if (this.saving()) return;
  this.saving.set(true);
  try { /* … */ } finally { this.saving.set(false); }
}
```

El `finally` no es opcional: sin él, un fallo deja el botón apagado para siempre.

**El reintento.** Cuando no hay respuesta, el servidor puede haberlo hecho. La clave de idempotencia lo resuelve si la pantalla la trata bien: se crea **por operación**, no por petición. Repetir lo mismo lleva la misma clave; pedir otra cosa, una nueva. Si la generas dentro de la función que envía, cada reintento parece una compra distinta.

**Los cambios de otros.** Al leer, guarda la versión que llega en `ETag`. Al modificar, envíala en `If-Match`:

```ts
const response = await firstValueFrom(this.http.patch<Court>(url, change, {
  observe: 'response',
  headers: { 'If-Match': this.version() },
}));
this.version.set(response.headers.get('ETag') ?? '');
```

`observe: 'response'` te da la respuesta entera, con sus cabeceras. Y fíjate en la última línea: después de guardar, la versión es **otra**. Si no la actualizas, el segundo cambio choca contigo mismo.

Con un `412`, lo cómodo es pedir la versión nueva y repetir el cambio sin decir nada. Eso es pisar al otro con más pasos.

Envía **solo lo que ha cambiado**. Si mandas el objeto entero, devuelves también campos viejos que otra persona acaba de corregir.

**¿Y pintar el cambio antes de que conteste?** Se llama actualización optimista. Queda muy ágil en un «me gusta», que se deshace sin daño. En un cobro, espera.

## Error típico

Un solo `catch` con «Ha ocurrido un error». Quien lo lee no sabe si corregir, esperar o llamar.

Las IA añaden reintentos automáticos (`retry(3)`) a cualquier petición, también a los `POST`. Sin clave de idempotencia son tres cobros; con ella, quizá tres esperas que nadie ha pedido.

## Fuentes

- [MDN: If-Match](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match)
- [MDN: 412](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/412)
- [Angular: hacer peticiones](https://angular.dev/guide/http/making-requests)
