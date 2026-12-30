# API de avisos de un operador de internet

Una API en Spring Boot que recibe averías y reclamaciones, da una clave para seguirlas y no pierde ni duplica ninguna. Es el proyecto del módulo de HTTP y la primera pieza de **HelpDesk IA** en el servidor.

**Se hace en el ordenador, no en la app.** Tienes un contrato, una aplicación vacía y unos tests que fallan. La parte 1 la programas tú; la parte 2, con un agente.

## Para qué sirve

Un operador local da fibra y móvil en unos cuantos pueblos. Una noche, una excavadora corta la fibra de uno de ellos. Los clientes avisan con datos móviles y mala cobertura, y varios pulsan «Enviar» más de una vez.

Hoy los avisos llegan por teléfono, correo y WhatsApp. Se repiten, faltan datos y dos personas corrigen el mismo a la vez. El operador pide **una única entrada** que funcione con mala cobertura y en la que nadie pise el trabajo de nadie.

El operador es un supuesto, pero el problema es real. La [Ley 10/2025](https://www.boe.es/buscar/act.php?id=BOE-A-2025-26698) obliga a dar una clave para seguir cada gestión y a contestar en plazo. Este ejercicio no garantiza que una empresa la cumpla.

## Qué vas a aprender

- Implementar una API a partir de un contrato, sin inventarte respuestas.
- Explicar los errores con un formato estándar y sin enseñar detalles internos.
- Evitar que se pierdan cambios cuando dos personas editan a la vez.
- Hacer que reintentar un envío sea seguro.
- Especificar una ampliación, delegarla en un agente y revisar lo que entrega.

## Qué necesitas

- Una cuenta de [GitHub](https://github.com/).
- [Git](https://git-scm.com/downloads) y tu editor de siempre.
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `mvn -version` debe decir `Java version: 25`.
- Para la parte 2, un agente de código, el que prefieras. Mi Academia no usa ni paga ninguno.

## Cómo empezar

**1. Crea tu repositorio.** Abre [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base) y pulsa **Use this template** → **Create a new repository**. Llámalo `helpdesk-ia` y déjalo **público**: si no, la app no puede leer el resultado.

**2. Descárgalo y crea la rama del módulo.** Cambia `TU-USUARIO` por el tuyo:

```bash
git clone https://github.com/TU-USUARIO/helpdesk-ia.git
cd helpdesk-ia
git switch -c modulo-1-1
```

**3. Ejecuta los tests.** Tienen que fallar: es el punto de partida.

```bash
cd backend
mvn test
```

**4. Lee el contrato.** `contract/openapi.yaml` dice qué rutas hay, qué recibe cada una y qué responde en cada caso. Los tests hablan con tu API por HTTP y no conocen tus clases: organiza el código como quieras.

**5. Programa objetivo a objetivo.** Para ejecutar solo los tests del primero:

```bash
mvn test -Dtest=RegisterTicketTest
```

**6. Sube tu trabajo** cuando quieras, aunque queden tests en rojo:

```bash
git add .
git commit -m "feat: register tickets"
git push -u origin modulo-1-1
```

Cada push a `modulo-1-1` pide la corrección en GitHub, con los tests originales y no con los de tu copia. En esta página, indica cuál es tu repositorio y verás qué objetivos cumples y qué falla.

## Objetivos

### Los comprueban los tests

- [ ] **Registrar y seguir un aviso.** Parte 1, a mano. Un cliente avisa y encuentra su caso con la clave que recibe. Tests: `RegisterTicketTest`. Lecciones 2, 3 y 4.
- [ ] **Errores que dicen qué corregir.** Parte 1, a mano. Cada error sigue el contrato y nombra los campos que están mal. Tests: `ExplainErrorsTest`. Lecciones 3 y 9.
- [ ] **Corregir solo una parte.** Parte 1, a mano. Atención cambia un dato y el resto queda igual; si algo está mal, no cambia nada. Tests: `CorrectTicketTest`. Lección 7.
- [ ] **Editar a la vez sin perder nada.** Parte 1, a mano. Quien guarda sobre datos viejos recibe un aviso en lugar de borrar el trabajo de otra persona. Tests: `ConcurrentEditTest`. Lección 6.
- [ ] **Reintentar sin duplicar.** Parte 1, a mano. Pulsar «Enviar» diez veces a la vez crea un solo aviso. Tests: `SafeRetryTest`. Lección 8.
- [ ] **Tests propios del listado.** Parte 2, con un agente. Los escribes tú antes de delegar, fuera del paquete `grading`. Lección 10.
- [ ] **Contrato ampliado.** Parte 2, con un agente. Documentas `GET /tickets` en `contract/openapi.yaml` sin quitar nada de lo que había. Lecciones 13 y 14.
- [ ] **Listado de pendientes.** Parte 2, con un agente. Se recorren todos los avisos sin repetir ni perder ninguno mientras entran otros. Lección 10.

### Los compruebas tú

- [ ] **La parte 1 es tuya.** La has escrito sin que una IA te diera el código. Preguntarle un concepto sí vale.
- [ ] **Reproduce el corte de fibra.** Arranca la API con `mvn spring-boot:run` y, desde la terminal, registra un aviso, reenvíalo con la misma clave y edítalo dos veces con la misma versión. Tienes que poder predecir cada respuesta.
- [ ] **Revisa al agente.** Has leído el cambio entero y has apuntado qué corregiste y por qué.
- [ ] **Explícalo sin mirar el código.** En tres minutos y en voz alta: qué pasa si dos envíos con la misma clave llegan en el mismo instante.
- [ ] **Publícalo en tu portfolio.** Sigue la sección «Para tu portfolio».

## Parte 1: a mano

El contrato manda. Si un test falla y no entiendes por qué, busca en `contract/openapi.yaml` la respuesta que esperaba.

Los avisos se guardan **en memoria** y se pierden al reiniciar. Es a propósito: la base de datos llega en el módulo siguiente. Aun así, tu código atiende muchas peticiones a la vez, y varios tests lo comprueban.

Tampoco hay usuarios ni pantallas todavía.

## Parte 2: con un agente

**El encargo:** «Quiero ver lo pendiente de cada municipio, lo más reciente primero, sin que se me escape ninguno mientras entran avisos nuevos».

1. **Instrucciones.** Escribe un `AGENTS.md` corto: comandos, reglas y trampas de tu proyecto.
2. **Contrato.** Añade `GET /tickets` a `contract/openapi.yaml` y sube `info.version`. La tabla de abajo es lo mínimo; el resto lo decides tú.
3. **Tests.** Escribe los tuyos y míralos fallar.
4. **Construcción.** Encárgaselo al agente en una sesión limpia, sin permiso para tocar los tests ni el contrato.
5. **Revisión.** Lee el cambio completo antes de subirlo.

| Parte | Lo mínimo |
| --- | --- |
| `town` | Municipio exacto. Opcional |
| `status` | Estado. Se puede repetir: `?status=OPEN&status=IN_PROGRESS`. Opcional |
| `limit` | Avisos por página. El servidor nunca devuelve más de 100, pidan lo que pidan |
| `cursor` | El valor de `nextCursor` de la página anterior |
| Respuesta | `items`, con los avisos, y `nextCursor`, que es `null` o no está en la última página |
| Petición incorrecta | Un error 4xx con el mismo formato que los demás. `limit=0` lo es |

Los tests oficiales de esta parte no vienen en tu copia, para que pienses primero los tuyos. Están en la [rama del corrector](https://github.com/andresfernandeznad/helpdesk-ia-base/tree/grader): míralos solo después.

## Para tu portfolio

Sustituye el README de tu repositorio por uno propio con:

1. **El problema** en dos frases: el corte de fibra y lo que le cuesta al operador.
2. **Una demo** que se siga en tres minutos: aviso, reintento y dos personas editando.
3. **Dos decisiones** y la alternativa que descartaste. Por ejemplo, qué haces con dos envíos simultáneos.
4. **Cómo trabajaste con el agente:** qué le encargaste, qué corregiste y qué aprendiste.
5. **Qué venía dado:** el contrato de la parte 1 y los tests de corrección. El operador es un supuesto.

Usa solo datos inventados: nunca nombres, teléfonos ni averías reales.
