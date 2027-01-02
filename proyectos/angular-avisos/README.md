# La pantalla de los avisos

Los técnicos ya pueden entrar en la API desde la calle, pero nadie trabaja con `curl`. Haces la aplicación web de HelpDesk IA: entrar, ver los avisos, cambiarlos y dar de alta a gente, en un móvil con mala cobertura y con dos personas tocando lo mismo. Es el proyecto del módulo de Angular.

**Se hace en el ordenador, no en la app.** La parte 1 la programas tú. En la parte 2 escribes los tests y un agente programa.

## Para qué sirve

El operador enseñó la primera versión a sus doce técnicos. A la semana, nueve habían vuelto a llamar por teléfono a la oficina. No era fea. Era que, al perder la cobertura, decía «No hay avisos»; que al volver atrás se perdían los filtros, y que una vez cerró un aviso que otra persona acababa de reabrir.

Ninguna de esas cosas se ve en una demostración. Este proyecto consiste en que no pasen: **una pantalla que dice la verdad, que se puede compartir y que no pierde el trabajo de nadie**.

El operador es un supuesto y los datos son inventados. Los problemas son los de cualquier herramienta interna.

## Qué vas a aprender

- Repartir una aplicación en pantallas, componentes y servicios.
- Poner en pantalla datos que tardan, que fallan o que llegan tarde.
- Hacer que la dirección recuerde lo que se está viendo.
- Entrar, salir y tratar la sesión que caduca, con pantallas según el rol.
- Hacer formularios que explican qué falta.
- Encargar a un agente el formulario de los clientes y comprobar que no pierde ni duplica avisos.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, creado a partir de [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base). Si aún no lo tienes, en esa página pulsa «Use this template» y crea uno **público** llamado `helpdesk-ia`.
- [Node](https://nodejs.org/en/download) 24.15 o superior. `node --version` debe responder `v24.15.0` o más.
- No hace falta nada más para empezar: el proyecto trae una **API de mentira** con las mismas reglas que la tuya del módulo [1.5](https://andresfernandeznad.github.io/mi-academia/m/seguridad-web/proyecto). Si has hecho ese módulo, al final la conectas a la de verdad.
- Para la parte 2, un agente de código, el que prefieras. Mi Academia no usa ni paga ninguno.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama y trae el punto de partida,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c modulo-2-1
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- frontend .github/workflows/modulo-2-1.yml
cd frontend
npm ci
npx playwright install --only-shell chromium
cd ..
git add -A
git commit -m "chore: add module 2.1 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente. En Linux, si al navegador le falta alguna biblioteca, ejecuta `npx playwright install-deps chromium`.

**2. Mira qué hay** en `frontend/`:

| Carpeta | Qué es |
| --- | --- |
| `src/` | La aplicación, recién creada con Angular CLI. Aquí trabajas tú |
| `api/` | La API de mentira, en memoria. Léela: es corta y es tu contrato. No se cambia |
| `e2e/` | Los tests, que usan un navegador de verdad. No se cambian. Los tuyos irán en `e2e/propios` |
| `proxy.conf.json` | Hace que `/api` llegue a la API de mentira |
| `proxy.backend.json` | Lo mismo, hacia tu API de Spring Boot |

**3. Arranca las dos cosas,** cada una en su terminal y desde `frontend`:

```bash
npm run api
```

```bash
npm start
```

Abre `http://localhost:4200`. La primera terminal dice con qué correos y contraseña se entra.

**4. Ejecuta los tests.** Tienen que fallar: es el punto de partida.

```bash
npm run build
npx playwright test entrar
```

Los tests abren lo que has **compilado**, no lo que enseña `npm start`. Después de cada cambio, compila otra vez; `npm run e2e` hace las dos cosas con todos. Para ver qué hace el navegador: `npx playwright test entrar --headed --workers 1`.

**5. Trabaja objetivo a objetivo,** en el orden de la lista.

**6. Sube tu trabajo** cuando quieras, aunque queden tests en rojo:

```bash
git add -A
git commit -m "feat: list the tickets"
git push -u origin modulo-2-1
```

Cada push a `modulo-2-1` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples y qué falla.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los comprueban los tests

- [ ] **Entrar y volver a donde ibas.** Se entra con correo y contraseña, recargar no te echa y salir cierra la sesión en el servidor. Quien abre el enlace de un aviso llega a ese aviso. Tests: `entrar`. Lecciones 6, 7, 12 y 13.
  - **A mano, con la guía de la academia:** la sección «Entrar» y la [lección 12](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/sesion-en-el-navegador).
  - **A mano, con la documentación oficial:** [guards](https://angular.dev/guide/routing/route-guards) en Angular.
- [ ] **La lista dice la verdad.** Cargando, vacía, con datos y con error son cuatro cosas distintas, y pedir más no borra lo que ya había. Tests: `listado`. Lecciones 2, 3, 8 y 9.
  - **A mano, con la guía de la academia:** la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/estados-de-una-pantalla).
  - **A mano, con la documentación oficial:** [httpResource](https://angular.dev/guide/http/http-resource) en Angular.
- [ ] **Filtros que se pueden compartir.** Estado y pueblo viven en la dirección: atrás, recargar y enviar el enlace funcionan. Una respuesta lenta no pisa a la última. Tests: `filtros`. Lecciones 7 y 8.
  - **A mano, con la documentación oficial:** [leer el estado de la ruta](https://angular.dev/guide/routing/read-route-state) y [navegar](https://angular.dev/guide/routing/navigate-to-routes) en Angular.
- [ ] **La sesión se acaba.** Si caduca a mitad de trabajo, lo dice, pide entrar y devuelve a la persona a donde estaba. Quien entra después no ve nada de quien salió. Tests: `sesion`. Lecciones 12 y 13.
  - **A mano, con la documentación oficial:** [interceptores](https://angular.dev/guide/http/interceptors) en Angular.
- [ ] **Cada uno, sus pantallas.** Un técnico no ve lo que no puede hacer y, si llega por su cuenta, se le explica. Tests: `roles`. Lección 13.
  - **A mano, con la guía de la academia:** la sección «Las pantallas» y la [lección 13](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/guards-e-interceptores).
- [ ] **Cambiar sin pisar a nadie.** El aviso se guarda con su versión. Si alguien lo cambió antes, la persona ve lo nuevo, conserva lo que había elegido y decide. Tests: `detalle`. Lección 11.
  - **A mano, con la guía de la academia:** la sección «Un aviso» y la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/guardar-cambios).
- [ ] **Un alta que ayuda.** Cada error sale junto a su campo, también los que solo conoce el servidor, y nunca se pierde lo escrito. Tests: `equipo`. Lección 10.
  - **A mano, con la documentación oficial:** [formularios con signals](https://angular.dev/essentials/signal-forms), [enviar un formulario](https://angular.dev/guide/forms/signals/form-submission) y [limpiarlo](https://angular.dev/guide/forms/signals/field-state-management) en Angular.
- [ ] **La puede usar cualquiera.** Una herramienta automática no encuentra fallos, cada pantalla tiene su título y se trabaja sin ratón. Tests: `accesible`. Lección 14.
  - **A mano, con la documentación oficial:** [accesibilidad](https://angular.dev/best-practices/a11y) en Angular.
- [ ] **Tests propios del formulario.** Parte 2. Están en `e2e/propios` y pasan.
  - **A mano, con la guía de la academia:** la sección «Parte 2». La corrección solo ve que existen y pasan: si prueban algo lo compruebas tú, rompiendo el formulario a propósito.
- [ ] **Un aviso sin cobertura.** Parte 2. Un cliente registra su avería sin entrar, desde un móvil que pierde la conexión, y llega una sola vez. Tests: `registrar`. Lecciones 4, 10 y 11.
  - **Con un agente:** escribe él la pantalla, sin permiso para tocar tus tests, `api/` ni las demás pantallas.

### Los compruebas tú

- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código.
  - **A mano, con la guía de la academia:** la sección «Parte 1: a mano». Preguntar un concepto sí vale.
- [ ] **Estado mínimo.** Has repasado todos tus `signal` y ninguno se puede calcular de otro. Cada `effect` habla con algo que no es Angular, y `frontend/NOTAS.md` dice con qué. Si no tienes ninguno, también lo dice.
  - **A mano, con la guía de la academia:** las lecciones [3](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/signals) y [4](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/efectos).
- [ ] **Pruébala donde se va a usar.** En un móvil, o con el navegador simulando uno y la red lenta: has entrado, filtrado y cambiado un aviso. `NOTAS.md` cuenta qué te molestó y qué cambiaste.
  - **A mano, con la guía de la academia:** la actividad de la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/estados-de-una-pantalla).
- [ ] **Sin ratón y sin mirar.** Has completado un cambio de estado solo con el teclado y has escuchado la lista con un lector de pantalla.
  - **A mano, con la documentación oficial:** [comprobaciones sencillas](https://www.w3.org/WAI/test-evaluate/easy-checks/) del W3C.
- [ ] **Cuánto pesa.** `NOTAS.md` dice el tamaño inicial del build, qué se carga aparte y una medida de Lighthouse sobre la versión compilada.
  - **A mano, con la guía de la academia:** la [lección 15](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/rapido-en-el-movil).
- [ ] **Con tu API de verdad.** Solo si has hecho el módulo 1.5: la aplicación funciona con tu backend y has apuntado en qué se diferencia de la API de mentira.
  - **A mano, con la guía de la academia:** la sección «Conectarla a tu API».
- [ ] **Revisa al agente.** Has leído el cambio entero, has cortado la red en mitad de un envío y está apuntado qué corregiste y por qué.
  - **A mano, con la guía de la academia:** la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios), del módulo «Desarrollar con agentes».
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: qué pasa desde que alguien elige «Abierto» en el filtro hasta que cambia la lista, y qué pasa si en ese momento no hay red.
  - **A mano, con la guía de la academia:** repasa antes las lecciones [5](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/cuando-se-repinta) y [8](https://andresfernandeznad.github.io/mi-academia/m/angular-moderno/pedir-datos). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

Los tests buscan las cosas como lo haría una persona: por el texto de un botón o la etiqueta de un campo. Por eso esos textos están fijados aquí. El aspecto, los componentes y cómo lo repartes los decides tú.

### Las pantallas

| Dirección | Encabezado principal | Quién |
| --- | --- | --- |
| `/entrar` | Entrar | Cualquiera |
| `/avisos` | Avisos | El equipo. `/` lleva aquí |
| `/avisos/:id` | Lleva el nombre del pueblo | El equipo. Si la API responde 404, el encabezado es «Este aviso no existe» |
| `/equipo` | Equipo | Quien coordina. Para un técnico, el encabezado es «No tienes permiso», sin sacarlo de su sesión |
| Cualquier otra | Página no encontrada | Cualquiera |

- Con alguien dentro hay un menú con los enlaces «Avisos» y «Equipo» (este, solo para quien coordina) y un botón «Salir».
- Cada pantalla tiene su propio título en la pestaña, y la página está en español también para el navegador.
- «Estado», «Función» y «Tipo» son desplegables (`<select>`), con esos textos en sus opciones.
- Si al abrir una pantalla del equipo el servidor no dice quién ha entrado, no es que nadie haya entrado: «No hay conexión con el servidor» y un botón «Reintentar», que lleva a donde se iba.
- Los problemas se anuncian con `role="alert"`, y lo demás («Cargando…», «Cambios guardados»), con `role="status"`.

### Entrar

- Campos «Correo» y «Contraseña», y botón «Entrar».
- `401`: «Correo o contraseña incorrectos», sin borrar el correo. `429`: «Demasiados intentos». Cualquier otro fallo también se dice.
- Sin sesión, las pantallas del equipo llevan aquí **antes** de pedir ningún aviso. Después de entrar, la persona va a donde quería ir.
- Solo se vuelve a direcciones de esta aplicación, aunque alguien prepare un enlace con otra.
- La API exige el token CSRF también para entrar. Lo trae su primera respuesta, sea cual sea.
- Al salir desaparece el menú. Si el servidor no puede cerrar la sesión, se dice, porque sigue abierta.
- Si la sesión termina mientras alguien trabaja: «Tu sesión ha terminado». A quien llega por primera vez no se le dice eso.

### La lista

- Cada aviso es un elemento de una lista, con un enlace a su página que incluye el pueblo. Dice su tipo (Avería, Factura, Consulta) y su estado (Abierto, En curso, Cerrado).
- Sin avisos: «No hay avisos». Si falla: «No se han podido cargar los avisos» y un botón «Reintentar», que vuelve a decir que está cargando.
- Llegan de veinte en veinte. Con más por ver, hay un botón «Cargar más», que los añade debajo. Si falla, lo dice, conserva los que había y se puede repetir.
- Los filtros son «Estado» (Todos, Abierto, En curso, Cerrado) y «Pueblo», un texto que se aplica con Intro o al salir del campo. En la dirección se llaman `status` y `town`, con los valores de la API: `/avisos?status=OPEN&town=Robledo`. Un `status` que no existe es como no poner ninguno.

### Un aviso

- Enseña todos sus datos. Si no se puede cargar, lo dice y hay un botón «Reintentar»; si no existe, no, porque no serviría. El teléfono es un enlace `tel:`, para llamar con un toque.
- «Estado» se puede cambiar, y el botón es «Guardar». Quien coordina tiene además «Persona asignada», un correo; vacío es nadie. Un técnico no ve ese campo.
- El `PATCH` lleva **solo lo que ha cambiado** y la versión que se estaba viendo, en `If-Match`. Su `Content-Type` es `application/merge-patch+json`: con otro, la API responde `415`. Dos clics son un cambio.
- Al terminar: «Cambios guardados». Se puede hacer otro cambio enseguida, sin recargar.
- `412`: «Alguien ha cambiado este aviso», con los datos nuevos en pantalla y lo que la persona había elegido todavía puesto. No se guarda hasta que vuelva a pulsar.
- `422` en la persona asignada: el mensaje del servidor, unido al campo.
- `403`: «No tienes permiso», sin sacar a la persona de su sesión ni perder lo elegido.
- Cualquier otro fallo se dice y no pierde lo elegido.

### El alta

- Campos «Nombre», «Correo», «Función» (Técnico, que viene puesta, o Coordinación) y «Contraseña». Botón «Dar de alta».
- Los errores de cada campo están unidos a él con `aria-describedby`, y no aparecen hasta que hay algo que corregir.
- Lo que se puede saber sin el servidor (falta un dato, el correo no lo parece, la contraseña no llega a 15 caracteres) se dice sin enviar nada, y el foco va al primer campo con un problema.
- Lo que solo sabe el servidor llega en un `422` y sale en su campo, hasta que se corrige.
- Mientras se envía, el botón está apagado. Al terminar: «Marta ya puede entrar», y el formulario queda limpio.

### Conectarla a tu API

Arranca tu backend del módulo 1.5 y usa `npm run start:backend` en lugar de `npm start`. El proxy quita `/api` de la dirección, porque tus rutas no lo llevan.

La cookie de sesión de tu API es `Secure`. Chrome y Firefox la aceptan en `localhost`; con otros navegadores puede que no.

## Parte 2: con un agente

**El encargo:** «Quien se queda sin fibra nos avisa desde el móvil, con una raya de cobertura. Rellena el formulario, se corta y lo ha perdido. O lo envía tres veces y mandamos a tres técnicos».

Estas son las reglas de `/registrar`, con el encabezado «Registrar un aviso»:

- Es pública: no pide entrar.
- Campos «Tipo» (Avería, Factura, Consulta), «Pueblo», «Descripción» y «Teléfono», que es opcional. Botón «Enviar». Los errores, como en el alta. Pueblo, hasta 100 caracteres; descripción, hasta 2.000.
- Al terminar: «Aviso registrado», con su número.
- Lo escrito **sobrevive a recargar la página**, que es lo que hace un móvil cuando le falta memoria.
- Pero es un dato personal: no lo ve otra pestaña, y una vez enviado no queda nada en el navegador.
- Sin respuesta del servidor: «No se ha enviado», con todo lo escrito en su sitio. Enviar de nuevo **lo mismo** no crea otro aviso, aunque el primero llegara, y tampoco si la página se recargó entre medias.
- Si la persona cambia algo antes de repetir, es otro envío. Y registrar más tarde una segunda avería igual es un aviso nuevo.
- Dos toques son un solo aviso.

Cómo hacerlo:

1. **Instrucciones.** Añade a tu `AGENTS.md`, en «Mi proyecto», cómo escribes componentes y qué versión de Angular usas. Dile que sea como tus pantallas.
2. **Tests.** Escribe los tuyos en `e2e/propios`, a partir de las reglas. `e2e/helpdesk.ts` tiene lo que necesitas: `api.troubles` permite que la API tarde, falle o corte la conexión antes o después de hacer el trabajo. Mira cómo lo usan los demás. Ejecútalos con `npx playwright test e2e/propios` y míralos fallar.
3. **Construcción.** Encárgaselo al agente en una sesión limpia.
4. **Revisión.** Lee el cambio. Pregúntate cuándo nace la clave de idempotencia y cuándo muere.

Los tests oficiales de esta parte no vienen en tu copia, para que pienses primero los tuyos. Están en la [rama del corrector](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader/2-1/e2e): míralos solo después.

## Qué no practica

**Los tests de componentes y de servicios**, que son del módulo siguiente. Tampoco pintar en el servidor, traducir la interfaz, avisar en directo de los cambios ni trabajar sin conexión durante horas: aquí se conserva un formulario, no toda la aplicación.

No hay pantalla para dar de baja ni para ver el equipo, porque la API no tiene cómo listarlo. Apúntalo como mejora: es una conversación normal entre quien hace la pantalla y quien hace la API, aunque seas la misma persona.

El diseño visual va por tu cuenta y no se corrige. Que se lea bien en un móvil, sí te toca.

## Para tu portfolio

Añade al README de tu repositorio un apartado propio con:

1. **El problema** en dos frases: por qué los técnicos volvían al teléfono.
2. **Una captura en el móvil** y una demo de dos minutos: filtras, envías el enlace, cortas la red y se ve qué dice la pantalla.
3. **El caso del 412:** dos ventanas cambiando el mismo aviso.
4. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, los filtros en la dirección en lugar de un servicio.
5. **Lo que mediste:** tamaño y Lighthouse, con el aparato simulado.
6. **Cómo trabajaste con el agente:** qué hacía mal con la clave o con el borrador.
7. **Qué venía dado:** la API de mentira, los textos, las reglas y los tests de corrección.

Usa solo datos inventados, también en las capturas.

Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain the web application"
git switch main
git merge modulo-2-1
git push
```
