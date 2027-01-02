---
id: errores-del-navegador
title: "Lo que falla en el navegador de otros"
minutes: 9
sources:
  - https://angular.dev/best-practices/error-handling
  - https://developer.chrome.com/docs/devtools/developer-resources
  - https://web.dev/articles/vitals
---
## Por qué importa

Los paneles del cine están en verde: cero errores en el servidor. Aun así, nadie con cierto móvil puede elegir butaca: la pantalla lanza una excepción antes de llamar a la API. El servidor no ve una petición fallida. Ve una que no llega.

## Idea central

**El servidor no sabe lo que pasa en el navegador.** Tiene que contarlo la propia página. Angular reúne los fallos en un sitio, el `ErrorHandler`, que por defecto solo los escribe en una consola que nadie mira. Se cambia por uno tuyo:

```ts
@Injectable()
export class ReportingErrorHandler implements ErrorHandler {
  private readonly seen = new Set<string>();

  handleError(error: unknown): void {
    console.error(error);
    const message = error instanceof Error ? error.message : String(error);
    if (this.seen.has(message) || this.seen.size >= 10) return;
    this.seen.add(message);
    void fetch('/api/client-errors', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message.slice(0, 300),
        stack: error instanceof Error ? error.stack?.slice(0, 2000) : undefined,
        path: location.pathname,
        version: APP_VERSION,
      }),
    }).catch(() => undefined);
  }
}
```

Se registra con `{ provide: ErrorHandler, useClass: ReportingErrorHandler }`. Con `provideBrowserGlobalErrorListeners()`, que el CLI ya pone, también llegan los de las promesas y los temporizadores.

**Lo que no llega:** lo que tu código ya ha capturado, y los errores de un `resource`, que se quedan en su estado. Si al capturar uno no haces nada, se pierde.

**Por qué cada línea:**

- **Una vez cada error, y diez como mucho.** Un fallo en un temporizador manda mil avisos por minuto y por persona.
- **`keepalive`** deja que salga aunque se cierre la página.
- **El `catch` vacío, aquí sí.** Si avisar falla y eso genera otro aviso, tienes un bucle.
- **`version`,** el commit. Sin ella no sabes si ya está arreglado. `APP_VERSION` no existe: lo pone el build. Se declara en el código con `declare const APP_VERSION: string;` y se le da valor con la opción `define`: `ng build --define "APP_VERSION='3f9c2ab'"`.
- **Nada personal.** La ruta sin lo que va detrás de `?`, y nunca lo que la persona ha escrito. Una ruta también puede llevar un dato.

**Quien lo recibe** es una dirección que cualquiera puede llamar: tamaño máximo, límite de intentos y el texto tratado como un dato, nunca como HTML. Lo escribe en el log como un aviso, con su versión y su ruta. Con eso ya se busca y se cuenta.

**«main-K3F9QX2A.js:1:48213».** El código publicado está comprimido. El **mapa** (*source map*) lo traduce a tu fichero y tu línea. En Angular se generan sin enlazarlos, con `"sourceMap": { "scripts": true, "hidden": true }`. Se guardan con el commit y **no se publican**: llevan tu código entero. Ojo: el build los deja junto a la web, y hay que apartarlos antes de copiarla. Para leer un error, Chrome deja cargar el mapa a mano: en «Sources», abre el fichero comprimido, pulsa dentro con el botón derecho y elige «Add source map».

**Lo lento tampoco lo ve el servidor.** Tres medidas de lo que nota la gente, que se miran en el percentil 75: cuándo aparece lo principal (LCP, bien hasta 2,5 s), cuánto tarda en responder a un toque (INP, hasta 200 ms) y cuánto salta la página (CLS, hasta 0,1). En tu ordenador son estupendas. Importan las de los móviles de verdad.

Hay servicios que hacen todo esto, como Sentry, y en una empresa es lo habitual. Son estas mismas piezas, con una pantalla para agrupar.

## Error típico

Mirar solo el número de errores. Cien errores pueden ser una persona recargando. Pregunta a cuántas personas, en qué versión y desde cuándo.

Una IA rodea el fallo con un `try` y un `catch` que no hace nada. El aviso desaparece, y la butaca sigue sin poder elegirse.

## Fuentes

- [Angular: errores sin capturar](https://angular.dev/best-practices/error-handling)
- [Chrome: cargar un mapa a mano](https://developer.chrome.com/docs/devtools/developer-resources)
- [web.dev: Web Vitals](https://web.dev/articles/vitals)
