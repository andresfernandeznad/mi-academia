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
cd proyectos/curso-0-tickets-cli
mvn test
```

Los tests tienen que pasar antes de cambiar nada. Después abre el agente en esa carpeta y sigue los objetivos en orden, con un commit en cada uno.

## Objetivos

### Los compruebas tú

- [ ] **Instrucciones.** Escribe un `AGENTS.md` de menos de 30 líneas: comandos, reglas y trampas. Listo cuando el agente ejecuta los tests sin que se lo expliques.
- [ ] **Especificación.** Pide al agente que te entreviste. Decide el plazo, si cuentan los cerrados, qué pasa el día exacto del límite, el orden y qué queda fuera. Listo cuando cada decisión tiene un ejemplo.
- [ ] **Tests.** Escribe tú los casos, incluido el del límite. Listo cuando fallan por el motivo correcto.
- [ ] **Plan.** Pide un plan sin tocar código y corrígelo. Listo cuando sabes qué ficheros van a cambiar.
- [ ] **Construcción.** En una sesión limpia, con permiso para ejecutar `mvn test` y sin permiso para cambiar los tests. Listo cuando pasan los nuevos y los antiguos, sin modificar.
- [ ] **Revisión.** Lee el diff en el orden de la lección 9. Después, pide otra revisión a una sesión nueva. Listo cuando has comparado qué encontró cada una.
- [ ] **Prueba real.** Ejecuta la CLI con `tickets.csv` y con un caso que el agente no haya visto. Listo cuando el aviso es el que esperaría la responsable de soporte.
- [ ] **Publícalo en tu portfolio.** Sigue la sección «Para tu portfolio».

## Para tu portfolio

Amplía el repositorio público en el que publicaste la CLI y añade a su README:

1. **La petición original y tu especificación**, con las decisiones que tomaste.
2. **Una demo** del informe con tickets estancados. Usa datos inventados.
3. **Cómo trabajaste con el agente:** qué hizo él, qué decidiste tú y qué tuviste que corregir.
4. **Qué habría evitado cada corrección** y la línea que añadiste por ello a `AGENTS.md`.

Saber explicar el cambio sin mirar el código vale más que el código.
