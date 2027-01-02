# Aviso de tickets estancados, con un agente

Amplías la CLI de tickets del Curso 0 dirigiendo a un agente de código: tú decides qué se construye y compruebas el resultado.

**Se hace en el ordenador, no en la app.** Aquí no hay tests preparados ni corrección automática: escribirlos es parte del ejercicio. Marca cada objetivo cuando puedas demostrarlo.

## Para qué sirve

Una empresa que atiende incidencias pierde clientes por un motivo concreto: un ticket se queda abierto, nadie lo mira y el cliente se cansa de esperar. La responsable de soporte te pide:

> Quiero que el informe avise de los tickets estancados. Y los urgentes no pueden esperar lo mismo que los demás.

Nada más. Lo que falta por decidir es parte del trabajo, como con un cliente de verdad. La empresa es un supuesto.

## Qué vas a aprender

- Convertir una petición vaga en una especificación que se pueda comprobar.
- Dar contexto y límites a un agente, y dividir su trabajo.
- Revisar código que no has escrito y detectar lo que falta.
- Convertir cada corrección en una instrucción para la próxima vez.

Las dependencias inventadas, la inyección de instrucciones, el trabajo en paralelo y las skills, hooks y servidores MCP solo se comprueban aquí con preguntas: este cambio no los necesita. Se practican después, en el taller [El programa que dejó otro](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/taller), sobre código que no es tuyo. Qué no delegar tampoco lo decides del todo: esta guía ya reparte qué va a mano.

## Qué necesitas

- La CLI de tickets del Curso 0 **resuelta por ti**, con sus tests en verde.
- Un agente de código en tu ordenador, el que ya uses. Comprueba antes si tu plan tiene coste o límites.
- Git, el JDK 25 y Maven, como en el Curso 0.

## Cómo empezar

En una terminal, desde la carpeta de tu repositorio, parte de la rama con tu solución:

```bash
git switch curso-0
git switch -c tickets-estancados
cd tickets-cli
mvn test
cd ..
```

Los tests tienen que pasar antes de cambiar nada. Si tu solución está en una copia de `mi-academia`, pásala antes a tu `helpdesk-ia` como explica la guía del Curso 0. Después abre el agente en la raíz del repositorio y sigue los objetivos en orden, con un commit en cada uno.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican. Así aprendes a resolverlo sin una guía.
- **A mano, con la guía de la academia:** escribes tú, siguiendo la lección o la sección que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

En lo que va a mano, una IA puede aclararte un concepto, pero no darte el código.

## Objetivos

### Los compruebas tú

- [ ] **Instrucciones.** Completa la sección «Mi proyecto» del `AGENTS.md` de la raíz, en menos de 30 líneas: comandos, reglas y trampas. Listo cuando, en una sesión nueva, el agente cita una regla que solo aparece ahí y ejecuta los tests sin que se lo expliques.
  - **A mano, con la documentación oficial:** [AGENTS.md](https://agents.md/) explica qué poner. Escríbelo tú, sin generarlo. El resto del fichero es el tutor: déjalo como está.
- [ ] **Especificación.** Decide el plazo de cada prioridad, si cuentan los cerrados, qué pasa el día exacto del límite, el orden y qué queda fuera. Listo cuando cada decisión tiene un ejemplo con fecha y resultado.
  - **Con un agente:** pídele que te entreviste para encontrar lo que falta por decidir.
  - **A mano, con la guía de la academia:** las decisiones y sus ejemplos los escribes tú, con la [lección 5](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/especificar). Su ejemplo es de otra función: copia la forma, no las decisiones.
- [ ] **Tests.** Los casos, incluido el del límite de cada prioridad, y al menos uno del texto del informe con el aviso. Crea antes los métodos con un resultado vacío y la fecha de referencia como parámetro: si no compila, no es un rojo válido. Listo cuando los que esperan tickets fallan en la aserción. Los que esperan una lista vacía ya pasan: los comprobarás al final, rompiendo el código.
  - **A mano, con la documentación oficial:** [tests parametrizados de JUnit](https://docs.junit.org/current/writing-tests/parameterized-classes-and-tests.html), útiles para probar los días alrededor del límite.
- [ ] **Plan.** Un plan sin tocar código, dividido en al menos dos pasos pequeños. Listo cuando sabes qué ficheros cambia cada paso y qué tests tienen que pasar al terminarlo.
  - **Con un agente:** pídele el plan y que no escriba nada todavía.
  - **A mano, con la guía de la academia:** lo corriges tú, con la [lección 6](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/dividir-trabajo).
- [ ] **Construcción.** En una sesión limpia, con permiso para ejecutar `mvn test` y sin permiso para cambiar los tests: mira «Cómo limitar los permisos». Listo cuando pasan los nuevos y los antiguos, sin modificar.
  - **Con un agente:** escribe él todo el código, un paso del plan cada vez. Revisa y guarda un commit antes de pedir el siguiente. Antes de encargarlo, repasa la [lección 8](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/tests-y-trampas) y la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/permisos-aislamiento).
- [ ] **Revisión.** El cambio completo, leído dos veces. Listo cuando has comparado qué encontró cada revisión.
  - **A mano, con la guía de la academia:** la primera es tuya: lee el diff en el orden de la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios).
  - **Con un agente:** después, pide la segunda a una sesión nueva.
- [ ] **Tus tests detectan fallos.** Con todo en verde, rompe el código de las cuatro formas de «Comprueba tu resultado». Listo cuando cada una pone en rojo al menos un test.
  - **A mano, con la guía de la academia:** la sección «Comprueba tu resultado».
- [ ] **Prueba real.** Ejecuta la CLI con `tickets.csv` y con un caso que el agente no haya visto. Listo cuando el aviso es el que esperaría la responsable de soporte.
  - **A mano, con la guía de la academia:** el comando está en «Probarlo con el CSV de ejemplo», en la [guía del Curso 0](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/proyecto). El caso nuevo lo inventas tú.
- [ ] **Publícalo en tu portfolio.** La petición, tus decisiones y una demo.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

## Cómo limitar los permisos

En Claude Code, crea `.claude/settings.json` en la raíz del repositorio antes de construir:

```json
{
  "permissions": {
    "allow": ["Bash(mvn test *)"],
    "deny": ["Edit(/tickets-cli/src/test/**)"]
  }
}
```

En Codex se hace con un [perfil de permisos](https://learn.chatgpt.com/docs/permissions.md) que deje `tickets-cli/src/test` en solo lectura. En otra herramienta, busca «permissions» en su documentación oficial. Si no lo permite, escríbelo en el encargo.

Con cualquiera, compruébalo al final. Cambia `COMMIT` por el de tus tests; no tiene que salir nada:

```bash
git diff COMMIT -- tickets-cli/src/test
git status --short tickets-cli/src/test
```

Esa prueba no depende del agente.

## Comprueba tu resultado

**Tus tests detectan fallos.** Con todo en verde y guardado en un commit, rompe el código de una en una y deshaz cada cambio:

1. mueve un límite un día;
2. deja de filtrar los cerrados, o lo contrario si decidiste incluirlos;
3. quita el orden;
4. usa el mismo plazo para todas las prioridades.

Si tus tests siguen en verde, falta un caso.

**El resultado es correcto.** Calcula a mano, antes de ejecutar, qué tickets de `tickets.csv` saldrían con tus plazos en tres fechas: la víspera de un límite, el día justo y el siguiente. La CLI usa la fecha de hoy, así que esas fechas no se prueban ejecutándola: escribe un test tuyo que importe las líneas de `tickets.csv` y llame a tu método con cada una. En la prueba real, con la fecha de hoy, usa un CSV con fechas recientes. Como referencia, con un único plazo de «más de 14 días» saldría esto:

| Fecha | Estancados |
| --- | --- |
| 2026-11-10 | T-101 (T-102 cumple 14 días justos) |
| 2026-11-11 | T-101 y T-102 |
| 2026-11-13 | T-101, T-102 y T-106 |

**La especificación está completa** si otra persona, leyéndola sin preguntarte, rellena tu misma tabla.

**La revisión sirve.** Pide a una sesión nueva que introduzca un fallo en una rama aparte, sin decirte cuál. Pégale este párrafo: la rama nueva no está en la tabla de `AGENTS.md` y, si no, actuará como tutor. Encuentra el fallo leyendo el diff, antes de ejecutar los tests. Al terminar, guarda o descarta lo que quede en esa rama y vuelve con `git switch tickets-estancados`.

## Para tu portfolio

Añade al README de `tickets-cli`:

1. **La petición original y tu especificación**, con las decisiones que tomaste.
2. **Una demo** del informe con tickets estancados. Usa datos inventados.
3. **Cómo trabajaste con el agente:** qué hizo él, qué decidiste tú y qué tuviste que corregir.
4. **Qué habría evitado cada corrección** y la línea que añadiste por ello a `AGENTS.md`.

Desde la raíz del repositorio, guárdalo todo y une tu rama a `main`:

```bash
git add -A
git commit -m "docs: explain the project"
git switch main
git merge tickets-estancados
git push
```

Saber explicar el cambio sin mirar el código vale más que el código.
