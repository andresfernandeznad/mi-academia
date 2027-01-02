# La taquilla que vende dos veces

La taquilla de un teatro acaba de mudarse a Kubernetes. No arranca. Y en cuanto arranca con más de una copia, vende el mismo asiento a dos personas. La dejas lista para la noche del estreno. Es el reto de «Nube e infraestructura»: otro problema, sin corrector y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes hacer un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

El viernes a las diez salen a la venta 400 entradas y hay 3.000 personas esperando. Cada asiento vendido dos veces es alguien en la puerta con una entrada que no vale. Quien hizo la mudanza dejó una nota: «solo falta aplicarlo».

Recibir unos ficheros ajenos que no funcionan, entenderlos y dejarlos en condiciones es un encargo corriente. El teatro es un supuesto.

## Qué vas a aprender

- Si encuentras por qué algo no arranca en un clúster, sin probar al azar.
- Si ves lo que deja de ser cierto al pasar de una copia a tres.
- Si sabes demostrar que nadie nota un cambio de versión.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, [Docker](https://docs.docker.com/get-started/get-docker/) en marcha, [kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) y [kubectl](https://kubernetes.io/docs/tasks/tools/). No hay que construir ninguna imagen.
- Entre 3 y 4 horas seguidas. Si a las 4 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

En Windows, usa Git Bash. Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-2-4
mkdir -p retos/taquilla
cd retos/taquilla
```

Copia ahí los ficheros de la sección «La taquilla» y haz un *commit* antes de tocar nada. Después, crea un clúster con una máquina que da órdenes y dos que trabajan (tres líneas `role:` en un fichero), y:

```bash
kubectl create namespace teatro
kubectl config set-context --current --namespace=teatro
kubectl apply -f store.yaml
kubectl create configmap code --from-file=server.mjs
kubectl apply -f tickets.yaml
```

**Las reglas del reto.** Sin lecciones, sin mirar `storm/` y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Arranca y vende.** Desde otro pod, `http://tickets/seats` contesta y se puede comprar el asiento 12. El README dice cada causa que has encontrado y **qué orden te la enseñó**.
  - **A mano, con la documentación oficial:** [depurar aplicaciones](https://kubernetes.io/docs/tasks/debug/debug-application/) en Kubernetes.
- [ ] **Un asiento, un dueño.** Con tres copias, 60 personas piden el mismo asiento a la vez: exactamente una recibe `201` y las demás, `409`. Lo has repetido con diez asientos, y las tres copias enseñan la misma lista.
  - **A mano, con la documentación oficial:** [peticiones condicionales](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests) en HTTP.
- [ ] **Nadie nota el cambio.** Con 20 personas por segundo mirando la lista, un cambio de versión y vaciar una máquina no pierden ninguna petición. Tienes la cuenta de antes y la de después.
  - **A mano, con la documentación oficial:** [vida de un pod](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/), [repartir los pods](https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/) y [presupuestos de interrupción](https://kubernetes.io/docs/tasks/run-application/configure-pdb/).
- [ ] **El almacén se para medio minuto.** Mientras dura, nadie compra, pero ninguna copia se reinicia, y al volver todo sigue sin tocar nada.
  - **A mano, con la documentación oficial:** [configurar las sondas](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/).
- [ ] **Cerrado.** `tickets` cumple el nivel *restricted* y su clave no está en Git. Solo `tickets` habla con `store`, y lo has comprobado con un pod que no debería poder.
  - **A mano, con la documentación oficial:** [niveles de seguridad](https://kubernetes.io/docs/concepts/security/pod-security-standards/) y [reglas de red](https://kubernetes.io/docs/concepts/services-networking/network-policies/).
- [ ] **Dónde y por cuánto.** Con los precios de la sección «Los números», el README dice cuánto cuesta al mes cada opción, cuál recomiendas al teatro y qué te haría cambiar de idea.
  - **A mano, con la guía de la academia:** la sección «Los números» de esta página.
- [ ] **El nombre feo.** En la sección «Los números» hay un trozo de OpenTofu. Has escrito qué diría el plan al aplicar ese cambio y qué añades para que no pase.
  - **A mano, con la documentación oficial:** [mover recursos](https://opentofu.org/docs/language/modules/develop/refactoring/) en OpenTofu.
- [ ] **Publicado y explicado.** Has abierto «Cuántos problemas hay» y has añadido al README cuáles no viste. La rama está en GitHub.
  - **A mano, con la guía de la academia:** las secciones «Cuántos problemas hay» y «Para tu portfolio» de esta página.

## La taquilla

`store.yaml` es de otra empresa y **no se toca**. Guarda los asientos vendidos:

- `GET /items`: todos, en un objeto `{"12": "ana"}`.
- `PUT /items/12`, con el comprador en el cuerpo: lo guarda. Si ya había algo, lo pisa. Con la cabecera `If-None-Match: *`, solo guarda si no había nada, y si lo había contesta `412`.
- `POST /pause?seconds=30`: para ensayar. Deja de contestar ese tiempo. Cuando hayas cerrado `store`, pídelo desde una de tus copias.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: store
data:
  store.mjs: |
    import { createServer } from 'node:http';
    const items = {};
    let until = 0;
    createServer(async (req, res) => {
      const url = new URL(req.url, 'http://store');
      let body = '';
      for await (const part of req) body += part;
      if (url.pathname === '/pause') {
        until = Date.now() + 1000 * url.searchParams.get('seconds');
        return res.end('paused');
      }
      const wait = Math.max(until - Date.now(), 20);
      await new Promise((done) => setTimeout(done, wait));
      if (req.method === 'GET') return res.end(JSON.stringify(items));
      const id = url.pathname.split('/')[2];
      if (req.headers['if-none-match'] === '*' && items[id]) return res.writeHead(412).end();
      items[id] = body;
      res.writeHead(204).end();
    }).listen(7000);
    process.on('SIGTERM', () => process.exit(0));
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: store
spec:
  selector:
    matchLabels: { app: store }
  template:
    metadata:
      labels: { app: store }
    spec:
      containers:
        - name: store
          image: node:24-alpine
          command: [node, /code/store.mjs]
          volumeMounts:
            - { name: code, mountPath: /code }
      volumes:
        - name: code
          configMap: { name: store }
---
apiVersion: v1
kind: Service
metadata:
  name: store
spec:
  selector: { app: store }
  ports:
    - port: 7000
```

`server.mjs` es la taquilla, y es tuya. Al arrancar tarda seis segundos en cargar el plano de la sala: eso es así y no se quita.

```js
import { createServer } from 'node:http';

const STORE = process.env.STORE_URL;
let sold = {};
let ready = false;

// The plan of the theatre takes a while
setTimeout(async () => {
  sold = await (await fetch(`${STORE}/items`)).json();
  ready = true;
  console.log('ready');
}, 6000);

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://tickets');
  const answer = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
  if (url.pathname === '/health') {
    const store = await fetch(`${STORE}/items`, { signal: AbortSignal.timeout(1000) }).catch(() => null);
    return answer(store?.ok ? 200 : 503, {});
  }
  if (!ready) return answer(503, { error: 'starting' });
  if (req.method === 'GET') return answer(200, sold);
  const seat = url.pathname.split('/')[2];
  const buyer = url.searchParams.get('buyer');
  if (sold[seat]) return answer(409, { error: 'sold' });
  await fetch(`${STORE}/items/${seat}`, { method: 'PUT', body: buyer });
  sold[seat] = buyer;
  answer(201, { seat, buyer });
}).listen(8080);
```

`tickets.yaml`, también tuyo:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tickets
spec:
  replicas: 1
  selector:
    matchLabels: { app: tickets }
  template:
    metadata:
      labels: { app: tickets }
    spec:
      containers:
        - name: tickets
          image: node:24-alpin
          command: [node, /code/server.mjs]
          env:
            - name: STORE_URL
              value: http://store.default:7000
            - name: ADMIN_KEY
              value: telon-2026
          resources:
            limits:
              memory: 20Mi
          livenessProbe:
            httpGet: { path: /health, port: 8080 }
            periodSeconds: 3
          volumeMounts:
            - { name: code, mountPath: /code }
      volumes:
        - name: code
          configMap: { name: code }
---
apiVersion: v1
kind: Service
metadata:
  name: tickets
spec:
  selector:
    app: ticket
  ports:
    - port: 80
      targetPort: 80
```

Para hacer de gente, `people.mjs`. Se ejecuta en un pod que creas tú con la imagen `node:24-alpine`, en el mismo espacio de nombres: `kubectl exec -i gente -- node --input-type=module - seat 12 < people.mjs`.

```js
// seat 12: 60 people want the same seat.   look 60: 20 people a second look at the list, for 60 seconds
import { request } from 'node:http';
const [what, number] = process.argv.slice(2);
const answers = {};
const ask = (method, path) => new Promise((done) => {
  const end = (key) => { answers[key] = (answers[key] ?? 0) + 1; done(); };
  const req = request(`http://tickets${path}`, { method, agent: false, timeout: 5000 }, (res) => { res.resume(); res.on('end', () => end(res.statusCode)); res.on('error', () => end('cut')); });
  req.on('timeout', () => req.destroy(Object.assign(new Error(), { code: 'no answer' })));
  req.on('error', (e) => end(e.code));
  req.end();
});
const all = [];
if (what === 'seat') for (let n = 0; n < 60; n++) all.push(ask('POST', `/seats/${number}?buyer=p${n}`));
else for (let n = 0; n < number * 20; n++) { all.push(ask('GET', '/seats')); await new Promise((r) => setTimeout(r, 50)); }
await Promise.all(all);
console.log(answers);
```

## Los números

**Dos opciones para el teatro,** con precios inventados:

| | Una plataforma que recibe la imagen | Un clúster gestionado |
| --- | --- | --- |
| Fijo | 0 € | 0,10 € la hora |
| Cada copia o máquina | 0,03 € la hora por copia | 0,05 € la hora por máquina, tres máquinas |
| Base de datos gestionada | 0,04 € la hora | 0,04 € la hora |
| Salida a internet | 0,09 € el GB | 0,09 € el GB |
| Personas | Una hora al mes | Seis horas al mes, a 35 € |

Tres copias siempre, menos en los estrenos: dos al mes, de cuatro horas, con doce. Salen 40 GB al mes. En el clúster caben las doce copias. Un mes tiene 730 horas.

**El nombre feo.** El teatro tiene esto descrito y aplicado:

```hcl
resource "aws_s3_bucket" "x2" {
  bucket = "teatro-entradas-pdf"
}
```

Alguien cambia `"x2"` por `"tickets"` y nada más.

## Cuántos problemas hay

<details>
<summary>Ábrelo cuando creas que están todos</summary>

Son quince, contando los que solo se ven el día del estreno:

1. La imagen `node:24-alpin` no existe.
2. Con 20 MiB de memoria, Node muere a los pocos segundos.
3. `store.default` busca en otro espacio de nombres.
4. El Service busca `app: ticket`, y los pods llevan `app: tickets`.
5. `targetPort: 80`, y el programa escucha en el 8080.
6. Los asientos vendidos están en la memoria de cada copia: las demás no se enteran.
7. El `PUT` no lleva `If-None-Match: *`, así que el segundo comprador pisa al primero.
8. Tampoco mira qué contesta el almacén: dice «vendido» aunque haya fallado.
9. Si el almacén no contesta al arrancar, la carga falla y la copia muere o se queda sin estar lista nunca.
10. La sonda de vida pregunta al almacén: si se para, mata las copias.
11. No hay sonda que diga si está lista: recibe gente durante los seis segundos del plano.
12. Node, como primer proceso del contenedor, no hace caso a `SIGTERM` si no se lo dices: tarda 30 segundos en parar y corta lo que tenía. Y falta la espera antes de cerrar.
13. Una sola copia, sin reparto entre máquinas ni presupuesto de interrupción.
14. La clave está escrita en el fichero.
15. Es administrador del contenedor, y cualquiera habla con `store`.

**Los números:** la plataforma sale por unos 100 € de factura (65,70 de tres copias, 2,16 de las nueve de más en ocho horas, 29,20 de la base de datos y 3,60 de salida) y una hora de trabajo. El clúster, por 215 € y seis horas. Con doce trabajos parecidos más, la cuenta sería otra.

**El nombre feo:** `1 to add, 1 to destroy`. Con el mismo nombre de bucket, además, fallaría a medias, porque el bucket con ficheros no se deja borrar. Hace falta un bloque `moved`.

</details>

## Qué no comprueba

El autoescalado, las capas de Kustomize, los permisos de la nube ni el pipeline. Tampoco la parte con agente: aquí todo va a mano.

## Para tu portfolio

En `retos/taquilla/README.md`: la lista de causas con la orden que te enseñó cada una, la cuenta de peticiones perdidas de antes y después, el resultado de las 60 personas, la tabla de costes y **qué te costó sin ayuda**. Di que el teatro es un supuesto.

Desde la raíz del repositorio:

```bash
git add retos/taquilla
git commit -m "fix: sell each seat only once"
git push -u origin reto-2-4
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes. Y borra el clúster.
