# Aviso de tickets estancados, con un agente

Amplías la CLI de tickets del Curso 0 dirigiendo a un agente de código: tú decides qué se construye y compruebas el resultado.

**Se hace en el ordenador, no en la app.** Aquí no hay tests preparados ni corrección automática: escribirlos es parte del ejercicio. Marca cada objetivo cuando puedas demostrarlo.

## Para qué sirve

Una empresa que atiende incidencias pierde clientes por un motivo concreto: un ticket se queda abierto, nadie lo mira y el cliente se cansa de esperar. La responsable de soporte te pide:

> Quiero que el informe avise de los tickets estancados.

Nada más. Lo que falta por decidir es parte del trabajo, como con un cliente de verdad. La empresa es un supuesto.

## Qué vas a aprender

- Convertir una petición vaga en una especificación que se pueda comprobar.
- Dar contexto y límites a un agente, y dividir su trabajo.
- Revisar código que no has escrito y detectar lo que falta.
- Convertir cada corrección en una instrucción para la próxima vez.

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

- [ ] **Instrucciones.** Completa la sección «Mi proyecto» del `AGENTS.md` de la raíz, en menos de 30 líneas: comandos, reglas y trampas. Listo cuando el agente ejecuta los tests sin que se lo expliques.
  - **A mano, con la documentación oficial:** [AGENTS.md](https://agents.md/) explica qué poner. Escríbelo tú, sin generarlo. El resto del fichero es el tutor: déjalo como está.
- [ ] **Especificación.** Decide el plazo, si cuentan los cerrados, qué pasa el día exacto del límite, el orden y qué queda fuera. Listo cuando cada decisión tiene un ejemplo.
  - **Con un agente:** pídele que te entreviste para encontrar lo que falta por decidir.
  - **A mano, con la guía de la academia:** las decisiones y sus ejemplos los escribes tú, con la [lección 5](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/especificar).
- [ ] **Tests.** Los casos, incluido el del límite. Listo cuando fallan por el motivo correcto.
  - **A mano, con la documentación oficial:** [tests parametrizados de JUnit](https://docs.junit.org/current/writing-tests/parameterized-classes-and-tests.html), útiles para probar los días alrededor del límite.
- [ ] **Plan.** Un plan sin tocar código. Listo cuando sabes qué ficheros van a cambiar.
  - **Con un agente:** pídele el plan y que no escriba nada todavía.
  - **A mano, con la guía de la academia:** lo corriges tú, con la [lección 6](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/dividir-trabajo).
- [ ] **Construcción.** En una sesión limpia, con permiso para ejecutar `mvn test` y sin permiso para cambiar los tests. Listo cuando pasan los nuevos y los antiguos, sin modificar.
  - **Con un agente:** escribe él todo el código. Antes de encargarlo, repasa la [lección 8](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/tests-y-trampas) y la [lección 11](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/permisos-aislamiento).
- [ ] **Revisión.** El cambio completo, leído dos veces. Listo cuando has comparado qué encontró cada revisión.
  - **A mano, con la guía de la academia:** la primera es tuya: lee el diff en el orden de la [lección 9](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios).
  - **Con un agente:** después, pide la segunda a una sesión nueva.
- [ ] **Prueba real.** Ejecuta la CLI con `tickets.csv` y con un caso que el agente no haya visto. Listo cuando el aviso es el que esperaría la responsable de soporte.
  - **A mano, con la guía de la academia:** el comando está en «Probarlo con el CSV de ejemplo», en la guía del Curso 0. El caso nuevo lo inventas tú.
- [ ] **Publícalo en tu portfolio.** La petición, tus decisiones y una demo.
  - **A mano, con la guía de la academia:** sigue la sección «Para tu portfolio». El texto lo escribes tú: es lo que tendrás que defender.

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
