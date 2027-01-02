# La noche de la tormenta

Cae un rayo, se va internet en tres barrios y diez mil personas abren a la vez la página de averías del operador. Hoy esa página vive en una máquina y se cae la primera. La llevas a un clúster de tres máquinas, aguantas que se apague una y dejas descrita la nube donde irá. Es el proyecto del módulo «Nube e infraestructura».

**Se hace en el ordenador, no en la app.** No hace falta cuenta en ninguna nube ni tarjeta: el clúster es de verdad y cabe en tu ordenador, y la nube es una imitación libre de AWS. El corrector no lee tu YAML: lo aplica en otro clúster, mata copias, apaga máquinas y mira qué le pasa a la gente.

## Para qué sirve

La página dice qué averías hay en tu código postal, enseña la foto que hace el técnico y manda un SMS a quien lo pida cuando vuelve el servicio. En la última tormenta se cayó veinte minutos. Las 6.000 llamadas que llegaron a la centralita costaron más que un año de servidores.

Alguien empezó a moverla a Kubernetes y a AWS, y se fue a mitad. Lo que dejó no arranca, da permisos a cualquiera y guarda la contraseña en Git.

Lo que vale de este trabajo es **que un servicio siga en pie el peor día, sin pagar el peor día todo el año**, y que cualquiera del equipo pueda cambiarlo sin miedo.

El operador es un supuesto y los datos son inventados. Los fallos que heredas son de los que se ven en repositorios de verdad.

## Qué vas a aprender

- Averiguar por qué un programa no arranca en Kubernetes, sin probar al azar.
- Preparar un programa para que varias copias se comporten como una.
- Cambiar de versión, vaciar una máquina y crecer con la carga sin que nadie lo note.
- Cerrar lo que no tiene que estar abierto: el pod, la red y los permisos.
- Cambiar una infraestructura descrita con OpenTofu sin destruir nada, y revisar un plan ajeno.
- Decidir dónde se pone un sistema, cuánto cuesta y dónde se va el dinero.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, creado a partir de [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base). Si aún no lo tienes, en esa página pulsa «Use this template» y crea uno **público** llamado `helpdesk-ia`.
- [Docker](https://docs.docker.com/get-started/get-docker/) en marcha, con 6 GB de memoria para él y 12 GB de disco libres.
- [kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) 0.33 o superior, que hace clústeres dentro de Docker. Con una versión anterior, la imagen de Kubernetes es otra y puede faltar algo.
- [kubectl](https://kubernetes.io/docs/tasks/tools/) 1.36 o superior, para hablar con ellos.
- [Helm](https://helm.sh/docs/intro/install/) 4, para instalar un programa ajeno en el clúster.
- [OpenTofu](https://opentofu.org/docs/intro/install/) 1.10 o superior. Si en tu trabajo usan Terraform, lo que aprendes vale igual.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/install.html) 3.9 o superior.
- Saber Spring Boot con una base de datos (módulo [1.3](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/proyecto)) y contenedores (módulo [2.3](https://andresfernandeznad.github.io/mi-academia/m/observabilidad-despliegue/proyecto)).
- Un agente de código para la parte 2, el que prefieras. Mi Academia no usa ni paga ninguno.

Cuenta con unas 36 horas.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama y trae el punto de partida,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c modulo-2-4
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- storm .github/workflows/modulo-2-4.yml
git add -A
git commit -m "chore: add module 2.4 starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente.

**2. Mira qué hay** en `storm/`:

| Carpeta | Qué es |
| --- | --- |
| `outages/` | El programa de las averías, con Spring Boot y su `Dockerfile`. Es el tuyo |
| `k8s/` | Cómo lo dejó quien empezó la mudanza. Es el tuyo, y no funciona |
| `cloud/` | La nube descrita en OpenTofu. Es el tuyo, menos `rehearsal_override.tf` y los dos ficheros `.py` |
| `world/` | Lo que no es tuyo: quien envía los SMS, una nube prestada para las fotos y un pod con herramientas |
| `sms/` | El programa de los SMS, en Node. Es de otra empresa: **no lo cambias** |
| `load/` | Hace de gente que abre la página |
| `cost/`, `review/` | Una factura y un cambio de otra persona, para la segunda mitad |
| `cluster.yaml`, `metrics-server.yaml` | El clúster de tres máquinas y quien mide la CPU |

**3. Crea el clúster y lo que no es tuyo:**

```bash
kind create cluster --name storm --config storm/cluster.yaml
docker build -t sms:dev storm/sms
kind load docker-image sms:dev --name storm
kubectl create namespace storm
kubectl config set-context --current --namespace=storm
kubectl apply -k storm/world
kubectl get nodes
kubectl get pods -o wide
```

Salen tres máquinas: una da órdenes y dos trabajan. Cada una es un contenedor, como verás con `docker ps`. `kubectl get pods` enseña `sms`, `cloud` y `tools` en marcha en uno o dos minutos.

**4. Construye tu programa y aplica lo heredado:**

```bash
docker build -t outages:dev storm/outages
kind load docker-image outages:dev --name storm
kubectl apply -k storm/k8s
kubectl get pods
```

No funciona. Ese es tu primer objetivo.

Si `kind load` falla con un mensaje sobre *digest* o *content*, guarda la imagen para una sola arquitectura y cárgala así (en un Mac con chip de Apple, `linux/arm64`):

```bash
docker save --platform linux/amd64 -o outages.tar outages:dev
kind load image-archive outages.tar --name storm
```

**5. Sube tu trabajo** cuando quieras, aunque quede algo en rojo:

```bash
git add -A
git commit -m "fix: make the outages start"
git push -u origin modulo-2-4
```

Cada push pide la corrección en GitHub. Tarda unos 20 minutos, porque crea su propio clúster. En esta página, indica cuál es tu repositorio y verás qué falta.

**Cuando pares por hoy,** `docker stop $(docker ps -q --filter name=storm)` duerme el clúster, y `docker start` con esos tres nombres lo despierta. Si algo queda raro, `kind delete cluster --name storm` y otra vez los pasos 3 y 4: son cinco minutos, y por eso todo está en ficheros.

**El orden.** Los ocho primeros objetivos son del clúster, y los tres siguientes, de la nube. Haz los primeros de arriba abajo.

**Tu agente, como tutor.** Tu repositorio trae un `AGENTS.md` que convierte a tu agente de código en un tutor: en lo que va a mano pregunta y da pistas, sin escribir la solución. Ábrelo en la raíz del repositorio, pásale la dirección de esta página y dile en qué objetivo estás. Son instrucciones, no un candado: si te da la solución, páralo.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el YAML ni el código.

## Cómo se corrige

El corrector construye tu imagen, crea un clúster con **su** copia de `world/` y aplica lo tuyo con `kubectl apply -k`. Por eso hay cosas que no puedes cambiar:

- **Las imágenes** se llaman `outages:dev` y `sms:dev` en local.
- **Los nombres:** el Deployment y el Service se llaman `outages`, y el Service atiende en el puerto 80. El programa escucha en el 8094.
- **La API** conserva sus rutas y sus campos.
- **Las carpetas:** mientras no exista `storm/k8s/overlays/local`, aplica `storm/k8s`. Después, solo `overlays/local`, y mira `overlays/prod` sin aplicarla.
- **Ninguna capa local lleva `namespace:`.** El espacio de nombres lo pone quien aplica.
- **La migración V1** no se toca. La tuya es la siguiente.
- **En la nube,** cada cosa conserva su nombre real (`storm`, `operator-storm-photos`, `storm-app`, `storm-deploy`), y `rehearsal_override.tf` no se cambia: dice dónde está la imitación.

## Objetivos

### Los comprueban los tests

- [ ] **Todo en pie.** Lo heredado arranca, contesta y no se reinicia solo. Lecciones 11 a 17.
  - **A mano, con la guía de la academia:** la sección «Ocho capas» y las lecciones [14](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/un-pod-que-no-arranca) y [15](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/un-servicio-que-no-contesta).
  - **A mano, con la documentación oficial:** [depurar pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/) y [depurar un Service](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/).
- [ ] **Los datos siguen ahí.** Se borra el pod de la base de datos, vuelve otro y las averías no se han perdido. El programa se recupera sin que nadie lo reinicie. Lección 21.
  - **A mano, con la documentación oficial:** [StatefulSet](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/) y la página de [la imagen de PostgreSQL](https://github.com/docker-library/docs/blob/master/postgres/README.md#pgdata), que dice en qué carpeta guarda los datos la versión 18.
- [ ] **Varias copias, un solo programa.** Con tres copias, todas cuentan las mismas averías con un retraso de segundos, la foto se ve desde cualquiera, cada persona recibe **un** SMS y, si una copia muere enviando, no se pierde ninguno. Lecciones 6, 19 y 20.
  - **A mano, con la guía de la academia:** la sección «Tres copias» y las lecciones [19](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/varias-copias-un-programa) y [20](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/una-sola-vez).
  - **A mano, con la documentación oficial:** [guardar](https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/examples-s3-objects.html) y leer ficheros con el SDK de AWS para Java.
- [ ] **Cambiar de versión sin cortar a nadie.** Con 25 personas por segundo, un cambio de versión no pierde ninguna petición, y una versión rota no llega a nadie. Lecciones 17 y 18.
  - **A mano, con la guía de la academia:** las lecciones [17](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/tres-preguntas-a-cada-pod) y [18](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/cambiar-de-version-en-marcha).
  - **A mano, con la documentación oficial:** [configurar las sondas](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/).
- [ ] **Se apaga una máquina.** Las copias están en máquinas distintas, se ha dicho cuántas pueden faltar y, al vaciar una máquina, nadie lo nota. Lección 22.
  - **A mano, con la documentación oficial:** [repartir los pods](https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/) y [presupuestos de interrupción](https://kubernetes.io/docs/tasks/run-application/configure-pdb/).
- [ ] **Crece cuando llega la gente.** Hay dos copias como mínimo; con mucha carga pide más, y las nuevas llegan a atender. Lecciones 16 y 23.
  - **A mano, con la guía de la academia:** la sección «Que llegue la gente».
  - **A mano, con la documentación oficial:** [el autoescalado, paso a paso](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/).
- [ ] **Cerrado por defecto.** Los dos pods cumplen el nivel *restricted*; `outages` no puede escribir en su imagen ni lleva llave del clúster; la contraseña no está en Git, y la base de datos solo habla con `outages`. Lecciones 13 y 24.
  - **A mano, con la guía de la academia:** la sección «Cerrar puertas» y la [lección 24](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/cerrado-por-defecto).
  - **A mano, con la documentación oficial:** [contexto de seguridad](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/) y [reglas de red](https://kubernetes.io/docs/concepts/services-networking/network-policies/).
- [ ] **Un mismo sistema, dos sitios.** Lo común está una vez, en `base`. `overlays/local` funciona en tu clúster, y `overlays/prod` dice qué versión hay, entra por HTTPS, tiene más de una copia y no lleva secretos ni restos del ensayo. Lecciones 12 y 25.
  - **A mano, con la guía de la academia:** la sección «Dos sitios» y las lecciones [12](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/entrar-desde-fuera) y [25](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/un-sistema-varios-sitios).
  - **A mano, con la documentación oficial:** [Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/).
- [ ] **Nada se borra por sorpresa.** En `cloud/`, los nombres dicen qué es cada cosa, la base de datos y la red están en módulos, y el plan no destruye nada que importe. La base de datos no se puede borrar por error y guarda copias de una semana o más. Lecciones 26 a 29.
  - **A mano, con la guía de la academia:** la sección «La nube» y la [lección 28](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/cambiar-sin-destruir).
  - **A mano, con la documentación oficial:** [mover recursos](https://opentofu.org/docs/language/modules/develop/refactoring/) en OpenTofu.
- [ ] **La nube, descrita.** También el bucket que se hizo a mano. La base de datos no está en internet, la contraseña no aparece en ningún sitio, los ficheros son privados, la máquina tiene un tamaño razonable, el estado se comparte y, al repetir el plan, no queda nada por hacer. Lecciones 3, 7 y 26 a 29.
  - **A mano, con la guía de la academia:** la sección «La nube».
  - **A mano, con la documentación oficial:** la página de [`aws_db_instance`](https://github.com/hashicorp/terraform-provider-aws/blob/main/website/docs/r/db_instance.html.markdown) y [el estado en S3](https://opentofu.org/docs/language/settings/backends/s3/).
- [ ] **Solo los permisos que hacen falta.** El programa puede guardar y leer fotos, y nada más. El pipeline despliega `outages`, solo desde tu rama principal, y no es administrador. Lecciones 4 y 5.
  - **A mano, con la guía de la academia:** la sección «Los permisos» y las lecciones [4](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/identidad-y-permisos) y [5](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/sin-claves-guardadas).
  - **A mano, con la documentación oficial:** [OIDC en AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws).

### Los compruebas tú

- [ ] **El cuaderno de averías.** `storm/NOTAS.md` tiene una línea por cada capa de «Todo en pie»: qué se veía, qué orden lo enseñó, la causa y el arreglo. Lo apuntaste mientras pasaba.
  - **A mano, con la guía de la academia:** la sección «Ocho capas».
- [ ] **Dónde va y cuánto cuesta.** `storm/DECISION.md`, de una página: dos opciones descartadas y por qué, el coste al mes de la elegida hoy y en un mes con cuatro tormentas, cuánto se puede perder y cuánto tardar en volver, y qué haría cambiar la decisión. Lecciones 1, 2, 7, 8, 9 y 31.
  - **A mano, con la guía de la academia:** la sección «Dónde va» y la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/cuanto-cuesta).
  - **A mano, con la documentación oficial:** la [calculadora de precios](https://calculator.aws/) de AWS, o la del proveedor que elijas. No hace falta cuenta.
- [ ] **La factura.** Has leído `storm/cost/2027-01.csv` y `NOTAS.md` dice qué sobra, cuánto se ahorra al mes con cada cosa, en qué orden lo harías y qué preguntarías antes de apagar nada.
  - **A mano, con la guía de la academia:** la sección «La factura» y la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/cuanto-cuesta).
- [ ] **El cambio de otra persona.** Has revisado `storm/review/` como si fueras a aprobarlo, con un comentario por cada problema, antes de abrir la respuesta.
  - **A mano, con la guía de la academia:** la sección «El cambio de otra persona» y la [lección 27](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/leer-un-plan).
- [ ] **Un pipeline que lo pone en marcha.** `.github/workflows/storm.yml` pasa los tests, crea un clúster con kind, aplica `overlays/local`, espera a que esté listo y hace una petición. También comprueba `cloud/`. Lo has visto en rojo por un fallo puesto a propósito. Lección 30.
  - **A mano, con la guía de la academia:** la sección «El pipeline» y la [lección 30](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/desplegar-desde-git).
  - **A mano, con la documentación oficial:** [sintaxis de un workflow](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).
- [ ] **La puerta de entrada, con Helm.** Has instalado en tu clúster un controlador de entrada con Helm, después de leer lo que iba a crear. Se entra por HTTPS a `https://averias.localhost:8443/api/outages?postcode=28013`, has cambiado un valor, has vuelto atrás, y has provocado y distinguido un `404` y un `503`. Lecciones 12 y 25.
  - **A mano, con la guía de la academia:** la sección «La puerta» y la [lección 12](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/entrar-desde-fuera).
  - **A mano, con la documentación oficial:** [HTTPRoute](https://gateway-api.sigs.k8s.io/api-types/httproute/) y [usar Helm](https://helm.sh/docs/intro/using_helm/).
- [ ] **Un «Access Denied», visto y entendido.** Has probado el rol `storm-app` antes y después de tu cambio: una cosa que puede hacer y dos que ya no. `NOTAS.md` tiene el error y qué tres cosas miraste. Lección 4.
  - **A mano, con la guía de la academia:** la sección «Los permisos» y la [lección 4](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/identidad-y-permisos).
- [ ] **Quien despliega no puede todo.** Hay una cuenta de servicio `deployer` que puede cambiar el Deployment `outages` y mirar cómo va, pero no leer secretos ni entrar en otro espacio de nombres. Lo enseñas con cuatro preguntas a `kubectl auth can-i`. Lección 24.
  - **A mano, con la documentación oficial:** [RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/) y [comprobar permisos](https://kubernetes.io/docs/reference/access-authn-authz/authorization/).
- [ ] **El ensayo general.** Con gente entrando, has apagado de golpe la máquina donde **no** está la base de datos (`docker stop`), y `NOTAS.md` dice cuántas peticiones se perdieron y durante cuánto tiempo, cuándo volvió a haber las copias pedidas y en qué se diferencia de vaciarla con `drain`. Aquí sí se pierden: lo que importa es entender por qué y acotarlo.
  - **A mano, con la guía de la academia:** la sección «Que llegue la gente» y la [lección 22](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/cuando-falta-una-maquina).
- [ ] **El fallo que no conoces.** Parte 2. Un agente ha metido una avería en el clúster sin decirte cuál, y la has encontrado mirando desde fuera.
  - **Con un agente:** mete el fallo, siguiendo el encargo de la sección «Parte 2».
  - **A mano, con la guía de la academia:** la sección «Parte 2». El diagnóstico es tuyo.
- [ ] **Una cola, propuesta por un agente.** Parte 2. Un agente ha añadido a `cloud/` una cola para los SMS, con su cola de mensajes fallidos y sus permisos, y tú has revisado el plan y la has dejado como querías.
  - **Con un agente:** escribe el cambio en una rama.
  - **A mano, con la guía de la academia:** la sección «Parte 2» y las lecciones [8](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/colas-funciones-y-caches) y [27](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/leer-un-plan), para revisarlo.
- [ ] **Tu HelpDesk IA, en el clúster.** Solo si has hecho el módulo 1.5. Con su base de datos, dos copias y sus sondas. La sesión de una persona sobrevive a que se borre el pod que la atendía. Lección 19.
  - **A mano, con la guía de la academia:** la sección «Tu HelpDesk IA».
  - **A mano, con la documentación oficial:** [Spring Session con JDBC](https://docs.spring.io/spring-session/reference/configuration/jdbc.html).
- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el YAML, el código ni la causa de los fallos.
  - **A mano, con la guía de la academia:** el párrafo «Qué haces a mano». Preguntar un concepto sí vale.
- [ ] **Explícalo sin mirar.** En tres minutos y en voz alta, a alguien que no programa: qué pasa cuando se quita una máquina en plena tormenta, por qué nadie lo nota si se hace con orden, y qué se nota si se apaga de golpe.
  - **A mano, con la guía de la academia:** repasa antes la [lección 22](https://andresfernandeznad.github.io/mi-academia/m/nube-infraestructura/cuando-falta-una-maquina). Después, ciérralo todo.
- [ ] **Publícalo en tu portfolio.** Tu repositorio, con tu propio README.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Parte 1: a mano

### Ocho capas

Lo heredado tiene ocho fallos, uno debajo de otro. Arreglas uno y aparece el siguiente: es normal, y es el trabajo. Los dos últimos dan la misma queja.

- Empieza siempre por `kubectl get pods`, y sigue por donde diga la lección 14.
- **Una cosa cada vez,** y antes de cambiarla escribe en `storm/NOTAS.md` qué se veía y qué orden te lo dijo.
- El programa está listo cuando `/actuator/health/readiness` contesta 200. Java no cabe en cualquier sitio: mide con `docker stats` o con `kubectl top` cuánto usa de verdad.
- Cuando los pods estén `1/1`, falta que alguien de fuera llegue:

```bash
kubectl exec tools -- wget -qO- 'http://outages/api/outages?postcode=28013'
```

Si los cambias todos de golpe porque los ves en el fichero, habrás ahorrado una hora y perdido lo que enseña. En un trabajo, el fichero tendrá dos mil líneas.

### Tres copias

Pon tres y mira cómo se portan antes de tocar el código:

```bash
kubectl scale deployment/outages --replicas=3
kubectl get pods -o wide -l app=outages
```

Desde `tools` puedes hablar con cada una por su dirección, en el puerto 8094. Apunta una avería en la primera y pregunta a las otras. Guarda una foto en una y pídela a otra. Cierra una avería con cuarenta personas apuntadas y mira los SMS:

```bash
kubectl exec tools -- wget -qO- http://sms:8095/sent
```

**Las averías.** Una caché está bien: en una tormenta ahorra casi todas las consultas. La regla del operador es que una avería nueva se vea en todas las copias en **5 segundos** como mucho.

**Las fotos.** Van a un almacén como S3. En tu clúster, la nube prestada contesta en `http://cloud:5000`, y el bucket `operator-storm-photos` ya existe. Dos cosas que te ahorrarán una tarde:

- El SDK lee solo su configuración de las variables `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_ENDPOINT_URL_S3`. Ninguna va en el código. En la imitación vale cualquier clave, pero tiene que haber una.
- La imitación necesita el nombre del bucket en la ruta y no en el dominio: `forcePathStyle(true)`. En AWS de verdad no hace falta, así que es configuración.

Una avería sin foto contesta `404`, como hoy.

**Los SMS.** Cada uno cuesta cuatro céntimos. Con las copias en marcha, cada persona recibe uno. Si matas las copias a mitad del envío, los que faltaban salen en **dos minutos** como mucho desde que hay otra copia. Repetir alguno al morir una copia se admite; perderlo, no. Necesitarás una migración.

Antes de dar por bueno cada arreglo, escribe un test que falle sin él. El de la base de datos puede usar Testcontainers, como en los módulos 1.3 y 2.2.

### Que llegue la gente

`people.mjs` hace de gente desde dentro del clúster: cuántas personas por segundo y durante cuánto tiempo. Al final dice cuántas respuestas ha habido de cada tipo.

```bash
kubectl exec -i tools -- node - 25 60 < storm/load/people.mjs
kubectl exec -i tools -- node - max 120 < storm/load/people.mjs
```

La primera es la de «Cambiar de versión» y «Se apaga una máquina»: déjala en una terminal y, en otra, haz el cambio. Todo lo que no sea un `200` es alguien que se ha quedado sin respuesta. La segunda pregunta tan deprisa como puede: es la de «Crece cuando llega la gente».

Para el autoescalado hace falta quien mida la CPU, que kind no trae:

```bash
kubectl apply -f storm/metrics-server.yaml
kubectl top pods        # dos minutos después
kubectl get hpa -w
```

**Vaciar una máquina.** Mira primero dónde está cada cosa. Vacía la que **no** tiene la base de datos: su disco vive en una máquina y no se muda, así que en la otra se quedaría en `Pending` hasta que vuelva. En la nube pasa lo mismo entre zonas, y es un buen motivo para no tener los datos ahí dentro.

```bash
kubectl get pods -o wide
kubectl drain storm-worker2 --ignore-daemonsets --delete-emptydir-data     # o storm-worker
kubectl uncordon storm-worker2
```

Con dos máquinas que trabajan, al vaciar una las copias tienen que caber todas en la otra. Y después de un cambio de versión tienen que seguir repartidas: compruébalo tres o cuatro veces, porque a veces sale bien por suerte. La lección 22 nombra los dos campos que lo arreglan, `matchLabelKeys` y `nodeTaintsPolicy`.

### Cerrar puertas

- Cumplir *restricted* se comprueba sin romper nada: `kubectl label --dry-run=server --overwrite ns storm pod-security.kubernetes.io/enforce=restricted` dice qué pods no entrarían. Los de `world/` tampoco lo cumplen, y no son cosa tuya.
- El usuario de la imagen de PostgreSQL es el 999. Con el disco tiene que poder él: busca `fsGroup`.
- La contraseña heredada está en la historia de Git. Dala por conocida y pon otra.
- Lo que quites de los ficheros no se borra solo del clúster con `apply`. Cuando dudes, borra el espacio de nombres `storm` y créalo otra vez: es lo que hace el corrector.
- En tu capa local, el Secret sale de un fichero `.env` que Git no ve, con un `.env.example` al lado. **El corrector copia `.env.example` a `.env`** antes de aplicar.
- Para la base de datos, comprueba las dos cosas: que `outages` sí llega y que `tools` no. `kubectl exec tools -- nc -zv -w 3 database 5432` tiene que fallar.

### Dos sitios

```text
storm/k8s/
  base/               lo que es igual en todas partes
  overlays/local/     para tu clúster y el del corrector
  overlays/prod/      para el de verdad
```

Cuando las tengas, `storm/k8s` ya no lleva un `kustomization.yaml` propio.

Lo que cambia entre sitios va en la capa; los Deployment enteros, solo en la base.

**En producción,** la base de datos y las fotos las pone la nube, y los secretos, un gestor: la capa solo nombra el Secret `database`. Si la base de datos del clúster sobra ahí, puedes quitarla o no, pero dilo en `NOTAS.md`. La imagen es `ghcr.io/<tu usuario>/helpdesk-ia-outages` con un commit entero como etiqueta, aunque todavía no la hayas publicado. La entrada, un Gateway con su HTTPRoute, o un Ingress, con su certificado. El nombre del dominio y el de la clase, invéntalos: esa capa no se aplica. La que sí aplicas está en la sección siguiente.

`kubectl kustomize storm/k8s/overlays/prod` enseña lo que saldría. Léelo entero una vez.

### La puerta

Un Gateway o un Ingress no hacen nada sin un controlador. Instalas [Traefik](https://github.com/traefik/traefik-helm-chart), que es libre, con su *chart* de Helm.

**1. Los tipos nuevos.** Gateway API no viene con Kubernetes:

```bash
kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.0/standard-install.yaml
```

**2. Un certificado propio,** para `averias.localhost`. Primero añade `*.key` al `.gitignore` de tu repositorio: la clave no va a Git.

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "//CN=averias.localhost" \
  -addext "subjectAltName=DNS:averias.localhost" -keyout averias.key -out averias.crt
kubectl create namespace traefik
kubectl -n traefik create secret tls averias-tls --cert=averias.crt --key=averias.key
```

Fuera de Windows, escribe `/CN=` con una sola barra.

**3. Los valores** van en `storm/k8s/traefik.yaml`, y los escribes tú. La lista completa está en el [`values.yaml`](https://github.com/traefik/traefik-helm-chart/blob/v43.4.0/traefik/values.yaml) del *chart*. Hacen falta cuatro cosas: encender el proveedor de Gateway API; añadir al Gateway una entrada HTTPS en el puerto 8443, con tu nombre y tu certificado; dejar que se enganchen rutas de otros espacios de nombres; y que el Service sea `ClusterIP`, porque aquí no hay nube que dé un balanceador.

**4. Lee antes de instalar:**

```bash
helm template traefik oci://ghcr.io/traefik/helm/traefik --version 43.4.0 -n traefik -f storm/k8s/traefik.yaml | less
helm install traefik oci://ghcr.io/traefik/helm/traefik --version 43.4.0 -n traefik -f storm/k8s/traefik.yaml --wait
```

Apunta qué permisos pide en el clúster, y si te parecen razonables.

**5. Tu ruta.** Un HTTPRoute en el espacio `storm`, enganchado a `traefik-gateway`, que manda `/api` a `outages`. Guárdalo en `storm/k8s/door/` y aplícalo a mano, fuera de tus capas. Una capa que usa un tipo que el clúster no conoce no se aplica entera, y el clúster del corrector no tiene los de Gateway API. En un trabajo pasa igual: los tipos se instalan antes, y por separado. Para entrar:

```bash
kubectl -n traefik port-forward svc/traefik 8443:443
curl --cacert averias.crt 'https://averias.localhost:8443/api/outages?postcode=28013'
```

**6. Rómpelo y léelo.** Pide `/nada` y `/api/nada`: son dos `404`, y los contesta alguien distinto. Mira el cuerpo y di quién es cada uno. Después deja `outages` a cero copias (quita antes el autoescalado) y pide la buena. Por último, escribe mal el nombre del Service en la ruta. Apunta dónde se ve cada fallo sin el navegador: `kubectl get endpointslices` o `kubectl describe httproute`. No es el mismo sitio.

**7. Cambia y vuelve.** Pon dos copias de Traefik en tus valores, `helm upgrade`, mira `helm history` y haz `helm rollback`. ¿Qué dice ahora tu fichero, y qué hay en el clúster?

### La nube

`cloud/` describe lo que el operador **ya tiene** en AWS. Para verlo, levanta la imitación en tu ordenador y crea lo que había:

```bash
docker run -d --name cloud -p 127.0.0.1:5000:5000 -e INITIAL_NO_AUTH_ACTION_COUNT=1000000000 motoserver/moto:5.2.7
cd storm/cloud
tofu init
tofu apply                                  # crea lo que ya había: léelo antes de decir que sí
docker exec -i cloud python - < by-hand.py  # lo que alguien hizo a mano
```

En un Mac, el puerto 5000 puede tenerlo «Receptor AirPlay»: se apaga en Ajustes. La base de datos tarda algo más de un minuto. Haz un commit y, **desde aquí, tu trabajo es cambiar los ficheros**, mirar el plan y aplicar solo cuando diga lo que quieres.

**Antes del primer commit,** mira qué ficheros ha dejado `tofu` en la carpeta y cuáles no pueden ir a Git. `.terraform` ya se ignora.

Un orden que funciona:

1. Nombres y módulos, sin mejorar nada. El plan solo mueve: `0 to destroy`.
2. El bucket `operator-storm-exports`, que existe y no está en el código.
3. Las mejoras, de una en una: la regla de red, la dirección pública, la contraseña, el tamaño, las copias, el acceso a los ficheros, los permisos.
4. Las protecciones y el estado compartido.

Cosas que conviene saber:

- **Nacho se conectaba desde casa** a la base de datos abierta. Ya no va a poder. En `NOTAS.md`, di cómo entrará.
- **El tamaño.** La base de datos atiende unas pocas consultas por segundo, y tu caché para el golpe. Una `db.t4g.medium` sobra para empezar. El disco puede crecer, pero no encoger.
- **Versiones.** Di cuál del proveedor de AWS usas: sin eso, el mismo código hará otra cosa dentro de un mes.
- **El estado en S3.** Descríbelo en tu código (bucket `operator-tofu-state`). Aquí no se usa: `rehearsal_override.tf` lo deja en tu disco.
- **Una regla de red siempre sale como pendiente** en la imitación, porque devuelve el grupo con el número de cuenta delante. Es un defecto suyo; el corrector lo sabe.
- **Si se para el contenedor `cloud`, lo olvida todo.** Borra `terraform.tfstate*`, recupera los ficheros del principio con `git stash` o `git worktree` y vuelve a crear lo que había.

### Los permisos

`storm-app` es el rol con el que corre el programa. `storm-deploy`, el del pipeline, que entra con la identidad de GitHub.

- El programa guarda fotos, las lee y tiene que saber si una no existe. No borra nada ni toca las exportaciones, que llevan datos de clientes.
- El pipeline solo actualiza el servicio: con las acciones `ecs:UpdateService` y `ecs:DescribeServices` sobre `arn:aws:ecs:eu-south-2:*:service/storm/outages` basta. Si en tu decisión eliges otro sitio, explica en `NOTAS.md` qué cambiaría, pero deja este.
- **Compruébalo como si fueras el programa.** `as-role.py` toma prestado un rol e intenta una cosa. Hazlo primero con lo heredado, y te llevarás un susto:

```bash
docker exec -i cloud python - storm-app put operator-storm-photos 9.jpg < as-role.py
docker exec -i cloud python - storm-app delete operator-storm-exports 2026-11.csv < as-role.py
docker exec -i cloud python - storm-app get operator-storm-photos no-existe.jpg < as-role.py
```

  Después de tu cambio, la segunda tiene que decir «Access Denied», y la tercera, que no existe. En el S3 de verdad, sin `s3:ListBucket` la tercera diría también «Access Denied», para no contar qué hay: la imitación no lo hace. Lo que sí verás aquí es que, sin ese permiso, falla `list`:

```bash
docker exec -i cloud python - storm-app list operator-storm-photos < as-role.py
```

- La confianza nombra tu repositorio y tu rama `main`. Mira el formato que le toca: depende de cuándo se creó el repositorio.

### Dónde va

`storm/DECISION.md` es para quien dirige el operador: paga la factura y no sabe qué es un pod. Con estos datos:

- 40.000 clientes. Un día normal, 2.000 visitas. En una tormenta, 10.000 personas en veinte minutos, unas cuatro veces al mes en invierno.
- 30 fotos al día, de 2 MB. Se guardan un año.
- 3.000 SMS por tormenta.
- Dos personas en el equipo, y ninguna de guardia los fines de semana.
- Se acepta estar parado una hora un día normal y diez minutos en una tormenta. Perder las averías apuntadas en la última hora, no.

La respuesta puede ser Kubernetes o no. Este proyecto usa un clúster porque te lo encontrarás en el trabajo, no porque a este operador le convenga. Di qué harías tú.

Pon la tabla de coste con sus cantidades, el precio de cada cosa **y el día en que lo miraste**. Y qué aviso de gasto pondrías, con su número.

### La factura

`storm/cost/2027-01.csv` es un mes del operador, con precios inventados. Cada línea lleva servicio, uso, entorno, cantidad, unidad, euros y una nota. Ábrelo con una hoja de cálculo.

Busca lo que sobra y ordénalo por euros. Para cada cosa: qué es, cuánto se ahorra, qué puede romperse y a quién preguntarías.

<details>
<summary>Ábrelo cuando tengas tu lista</summary>

El total son 2.186 €. Lo que salta a la vista, de mayor a menor:

1. **La base de datos de producción,** 1.043 €, al 4 % de CPU. Una pequeña costaría unos 110. Antes, la memoria que usa y el día de tormenta.
2. **El entorno de pruebas,** 306 € encendido 730 horas. En horario de oficina serían unas 220: 92 €.
3. **Los logs,** 214 €, en modo detalle y sin caducidad. Con nivel normal y 30 días, una décima parte.
4. **El NAT,** 176 €, casi todo por ficheros que van a S3. Un camino privado a S3 no se paga por uso.
5. **Discos y direcciones sin dueño,** 81 €. Poco riesgo, pero antes una copia del disco.
6. **Lo que no lleva etiqueta de entorno,** 92 €: no sobra, es que nadie sabe de quién es. Es lo primero que hay que preguntar.

Los descuentos por compromiso, al final: comprometerse hoy sería fijar tres años de desperdicio.

</details>

### El cambio de otra persona

En `storm/review/` hay una propuesta de una compañera: `message.md` es lo que dice que hace, y `plan.txt`, lo que dice OpenTofu. Escribe en `NOTAS.md` tu revisión: qué no se puede aplicar, qué preguntas y qué está bien. Con educación, como la leería ella.

<details>
<summary>Ábrelo cuando la hayas escrito</summary>

**No se puede aplicar:**

1. **Borra la base de datos.** `-/+` en `aws_db_instance`: cambiar `db_name` obliga a hacerla de nuevo, y la nueva está vacía. Se perderían todas las llamadas. «Se vuelve a crear» no es «se queda igual».
2. **`prevent_destroy` avisaba justo de eso.** Y el plan quita también `deletion_protection`: las dos protecciones a la vez.
3. **Las copias pasan de 14 días a 1.** No está en el mensaje, y es lo que haría falta para recuperarse del punto 1.
4. **La base de datos se abre a `0.0.0.0/0`.** Lo que necesita la herramienta de informes es una regla que nombre su grupo de seguridad, o su dirección.
5. **Cualquier rama puede desplegar,** y también una propuesta de cambio: `repo:operator/calls:*`. Para probar ramas, otro rol contra el entorno de pruebas.

**Hay que preguntar:**

6. La máquina pasa de `medium` a `large`, y el mensaje no lo dice. Cuesta el doble. ¿Por qué?
7. ¿La política de privacidad dice un año para todas las grabaciones? Borrar por caducidad no se deshace. Si el bucket guarda versiones, además, las antiguas siguen ahí: no estarían borradas de verdad.
8. El bucket gana dos etiquetas que nadie menciona. Es bueno, pero conviene saber de dónde sale.

**Está bien:** querer que caduquen las grabaciones, y haberlo puesto en ficheros.

**Y el momento:** un cambio de base de datos no se aplica un viernes por la tarde antes de irse.

Lo más útil de tu respuesta es una salida: partirlo en cuatro cambios y empezar por la caducidad.
</details>

### El pipeline

`.github/workflows/storm.yml`, en cada push a tu rama y en cada propuesta de cambio, con dos trabajos:

- **El clúster:** pasa los tests, construye las imágenes, crea un clúster con kind, las carga, aplica `world/` y tu `overlays/local`, espera con `kubectl rollout status` y pide las averías del 28013. Si algo falla, enseña `kubectl get pods`, `describe` y los logs, porque el clúster desaparece al acabar.
- **La nube:** `tofu fmt -check -recursive`, `tofu init -backend=false` y `tofu validate`. Y `kubectl kustomize` de producción, para saber que se puede generar.

kind ya viene en las máquinas de GitHub, pero con la versión que toque ese día: fija la tuya. Este workflow es tuyo. El otro, `modulo-2-4.yml`, pide la corrección: no lo cambies.

En un trabajo, el `plan` se haría contra la nube de verdad, con un rol que solo lee.

### Tu HelpDesk IA

Sobre tu código del módulo 1.5. Une antes esa rama a `main`, si no lo está, y trae `main` a `modulo-2-4` con `git merge main`.

1. Una imagen. Si hiciste el módulo 2.3, ya la tienes.
2. Una carpeta `k8s/` en la raíz, con su base y su capa local. Copiar lo que te sirva de `storm/k8s` está bien: es lo que harías en un trabajo.
3. Su base de datos, dos copias, sondas, recursos medidos y nada en Git que no deba.
4. Recorre la lista de la lección 19: sesiones, límites de intentos, tareas programadas, ficheros. Apunta en `NOTAS.md` cuáles tenía y qué has hecho con cada una.
5. La prueba: entra con `kubectl port-forward`, borra el pod que te atendía, vuelve a abrir el túnel y sigue dentro.

La parte de IA puede quedarse apagada.

## Parte 2: con un agente

**El fallo que no conoces.** Con todo en verde y en un commit, en una sesión limpia, dale este encargo:

> Mete una sola avería en el espacio de nombres `storm` de mi clúster de kind, con `kubectl`, de las que se ven en producción: etiquetas, puertos, sondas, recursos, secretos, reglas de red, disco o reparto. No toques ficheros del repositorio ni otro contexto que no sea `kind-storm`. No me digas cuál es. Guarda la explicación en `/tmp/averia.txt` y dime solo qué queja tendría un cliente.

Encuentra la causa desde fuera, sin `kubectl diff` contra tus ficheros. Escríbela en `NOTAS.md` y compara. Si te ha durado menos de diez minutos, pide otra que no deje ningún pod en rojo.

**Una cola para los SMS.** Encárgale a otra sesión que añada a `cloud/`, en una rama, una cola para los SMS, otra para los que fallen y el permiso para que `storm-app` envíe. Antes, decide tú y dáselo por escrito: cuántos intentos, cuánto se guardan los fallidos, quién puede leer. El programa no cambia todavía: eso es del módulo 3.2.

Después revisa el plan, no el resumen: si crea algo que no pediste, si algún permiso lleva un asterisco, si los mensajes se cifran, si hay etiqueta de proyecto. `NOTAS.md` dice qué has cambiado de lo que propuso y por qué.

## Qué no practica

**Una cuenta de verdad.** Abrir una en AWS pide una tarjeta, y aquí el coste es cero. La imitación no cobra, no comprueba todo lo que comprueba AWS y no tarda lo que tarda. Si en tu trabajo te dan acceso, lo primero es el aviso de gasto y mirar el plan dos veces.

Tampoco se practica montar y actualizar un clúster de producción, una malla de servicios, escribir un *chart* de Helm para otros ni Argo CD: las lecciones 25 y 30 te dicen cuándo hacen falta. Instalar y cambiar un *chart* ajeno, sí. Las colas, por dentro, son del módulo 3.2. La página no pide entrar: es pública a propósito. Y `POST` y `PUT` no comprueban quién llama, así que no se podría publicar tal cual; cómo se cierra es el módulo 1.5.

## Para tu portfolio

Crea `storm/README.md` con:

1. **El problema** en dos frases: una página que se caía justo la noche en que hacía falta.
2. **Un dibujo** del sistema, con qué hay en cada máquina.
3. **La prueba:** la tabla de peticiones perdidas al cambiar de versión, al vaciar una máquina y al apagarla de golpe, antes y después de tus cambios.
4. **Un fallo contado entero,** de la queja al arreglo.
5. **La decisión,** resumida, con su coste al mes y cuánto sale por cliente.
6. **Cómo trabajaste con el agente:** qué avería te puso, cuánto tardaste y qué le corregiste a su cola.
7. **Qué venía dado,** y que la nube era una imitación.

Di que la empresa es un supuesto. Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain how the outage page survives a storm"
git switch main
git merge modulo-2-4
git push
```

Y borra el clúster, que ocupa: `kind delete cluster --name storm && docker rm -f cloud`.
