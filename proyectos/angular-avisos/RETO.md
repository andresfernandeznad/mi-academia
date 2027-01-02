# El próximo autobús

Una pantalla para saber cuándo pasa el autobús, mirada de pie, con prisa y con mala cobertura. La haces desde cero, contra una API que va lenta y falla a propósito. Es el reto de «Angular moderno»: otro problema, sin tests preparados y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes hacer un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

El autobús de un pueblo pasa cada media hora. La web del ayuntamiento dice «Sin servicio» cuando se cae, y la gente se va andando mientras el autobús llega. La concejala de transporte quiere una pantalla que, cuando no sepa algo, lo diga.

El ayuntamiento es un supuesto y las paradas son inventadas.

## Qué vas a aprender

- Si sabes levantar una aplicación de Angular desde una carpeta vacía.
- Si tratas los datos que tardan, fallan, llegan en desorden o envejecen.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia` y Node 24.15 o superior. No hace falta haber terminado ningún otro módulo.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

En Windows, usa Git Bash. Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-2-1
mkdir -p retos
cd retos
npx @angular/cli@22 new autobus --defaults --skip-git --ai-config none
cd autobus
```

Guarda la API de la sección «La API» en `api.ts`, dentro de `retos/autobus`, y arráncala en otra terminal con `node api.ts`. Haz que tu aplicación la vea en `/api` con el [proxy del servidor de desarrollo](https://angular.dev/tools/cli/serve).

**Las reglas del reto.** Sin lecciones, sin mirar tu código de HelpDesk IA y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Buscar sin mentir.** Al escribir, la lista cambia sola. Escribe «s» y, enseguida, «san p»: queda San Pedro, aunque la respuesta de «s» llegue después. Buscando, sin resultados y con error se leen tres textos distintos, y del error se sale con un botón.
  - **A mano, con la documentación oficial:** [httpResource](https://angular.dev/guide/http/http-resource) en Angular.
- [ ] **Una parada se puede enviar.** Cada parada tiene su dirección. Recargar la conserva, atrás vuelve a la búsqueda **con lo que habías escrito**, y una parada que no existe lo dice sin ofrecer reintentar.
  - **A mano, con la documentación oficial:** [leer el estado de la ruta](https://angular.dev/guide/routing/read-route-state) y [navegar](https://angular.dev/guide/routing/navigate-to-routes) en Angular.
- [ ] **Se actualiza sola.** Cada 15 segundos pide los tiempos otra vez, sin que la pantalla se quede en blanco. Si falla, conserva los últimos y dice **de qué hora son**. Al salir de la parada deja de pedir: lo has visto en la terminal de la API.
  - **A mano, con la documentación oficial:** [recursos](https://angular.dev/guide/signals/resource), [efectos](https://angular.dev/guide/signals/effect) y [`linkedSignal`](https://angular.dev/guide/signals/linked-signal) en Angular.
- [ ] **Sin autobuses no es un error.** En «Hospital» ya no pasa ninguno hoy, y la pantalla lo cuenta de otra manera que un fallo.
  - **A mano, con la guía de la academia:** la sección «Las reglas» de esta página.
- [ ] **Mis paradas.** Se marcan y siguen ahí al cerrar el navegador. Si escribes cualquier cosa en ese dato desde las herramientas de desarrollo y recargas, la aplicación abre igual.
  - **A mano, con la documentación oficial:** [almacenamiento web](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) en MDN.
- [ ] **Sin ratón.** Se busca, se abre una parada y se marca solo con el teclado, y se ve siempre dónde está el foco. El botón de marcar dice qué parada marca y si ya lo está.
  - **A mano, con la documentación oficial:** [accesibilidad](https://angular.dev/best-practices/a11y) en Angular.
- [ ] **Publicado y explicado.** La rama está en GitHub y el README cuenta dos decisiones y qué no has comprobado.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Las reglas

- Una parada enseña, de cada autobús, su línea, su destino y los minutos que faltan, primero el más cercano. Con 0 minutos: «Llegando».
- Nunca se enseña un tiempo sin que se pueda saber de cuándo es.
- Nadie lee «503» ni «undefined».
- Se lee bien en un móvil, al sol y de pie. El resto del aspecto no cuenta.

## La API

`retos/autobus/api.ts`. Falla una de cada seis veces y tarda más cuanto más corta es la búsqueda. Son rarezas que existen, aquí juntas.

```ts
import { createServer } from 'node:http';

const stops = ['San Juan', 'San Pedro', 'Santa Ana', 'Estación', 'Hospital', 'Plaza Mayor', 'Mercado', 'Instituto']
  .map((name, i) => ({ id: String(i + 1), name }));
let requests = 0;

createServer(async (request, response) => {
  const url = new URL(request.url!, 'http://localhost');
  const answer = (status: number, body: unknown) => {
    console.log(status, request.method, decodeURIComponent(request.url!));
    response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
  };
  const query = (url.searchParams.get('q') ?? '').toLowerCase();
  // The shorter the search, the longer it takes: «s» arrives after «san»
  await new Promise((resolve) => setTimeout(resolve, url.pathname === '/api/stops' ? Math.max(200, 2400 - query.length * 800) : 400));
  if (++requests % 6 === 0) return answer(503, { title: 'Servicio saturado' });

  if (url.pathname === '/api/stops') return answer(200, stops.filter((stop) => stop.name.toLowerCase().includes(query)));
  const stop = stops.find((s) => url.pathname === `/api/stops/${s.id}`);
  if (!stop) return answer(404, { title: 'No existe' });
  // The stop of the hospital has no buses left today
  const buses = stop.id === '5' ? [] : ['Centro', 'Universidad', 'Polígono'].map((destination, i) => ({
    line: `${i + 1}`, destination, minutes: (i * 7 + Number(stop.id) * 3 + 60 - new Date().getMinutes()) % 25,
  }));
  answer(200, { ...stop, buses });
}).listen(4400, () => console.log('API de autobuses en http://localhost:4400'));
```

- `GET /api/stops?q=san`: las paradas que contienen ese texto, con `id` y `name`.
- `GET /api/stops/3`: la parada, con `buses`. `404` si no existe.

## Qué no comprueba

La sesión, los permisos, los formularios con validación y guardar cambios. Tampoco la parte con agente: aquí todo va a mano.

## Para tu portfolio

En `retos/autobus/README.md`: una captura en el móvil, qué dice la pantalla en cada situación y **qué te costó sin ayuda**. Di que los datos son inventados.

Desde la raíz del repositorio:

```bash
git add retos/autobus
git commit -m "feat: show the next buses"
git push -u origin reto-2-1
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
