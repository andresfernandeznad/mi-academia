# ¿Vamos mejor o peor?

Una petición ambigua, un agente y tú. Es el reto de «Desarrollar con agentes»: decides qué se construye, lo encargas y demuestras que está bien, sin la guía delante.

**Se hace en el ordenador, no en la app.** Aquí el agente sí escribe código, porque es lo que se aprende en el módulo. Lo que se mide es lo que haces tú antes y después.

## Para qué sirve

El director de la empresa de soporte mira el informe de tickets y pide:

> Quiero ver si este mes vamos mejor o peor que el anterior.

Con una respuesta equivocada contrataría a alguien que no hace falta, o no lo contrataría cuando sí. Hay algo que la petición da por hecho y que los datos no dicen. Si no lo ves tú, el agente lo rellenará con algo que parezca razonable.

La empresa es un supuesto.

## Qué vas a aprender

- Si sabes convertir una petición vaga en decisiones sin que una guía te diga cuáles.
- Si detectas lo que los datos no pueden contestar.
- Si tu revisión encuentra problemas antes que los tests.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con `tickets-cli` resuelta, sus tests en verde y el ejercicio de tickets estancados terminado.
- Un agente de código. Comprueba antes si tu plan tiene coste o límites.
- Entre 1 y 2 horas seguidas. Si a las 2 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-0-2
cd tickets-cli
mvn test
```

**Las reglas del reto.** Sin lecciones y sin mirar la especificación ni los tests de los tickets estancados. El agente solo entra en el objetivo que lo dice, y en una sesión limpia: pégale el texto de ese objetivo y tu especificación, no esta página. No le pidas opinión sobre la especificación, los tests ni la revisión: eso es lo que se comprueba.

**Qué haces a mano.** Cada objetivo dice quién lo escribe y con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.
- **Con un agente:** se lo encargas, y tú decides qué se pide y revisas lo que entrega.

## Objetivos

### Los compruebas tú

- [ ] **Especificación con ejemplos.** Una página en `retos/comparar-meses/SPEC.md`: qué es «mejor», qué meses se comparan, cada decisión con un ejemplo con números y qué queda fuera.
  - **A mano, con la guía de la academia:** mira primero la sección «El formato» de la [guía del Curso 0](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/proyecto) y piensa qué se puede saber con esas columnas.
- [ ] **Lo que no se puede contestar.** La especificación dice qué pregunta del director no tiene respuesta con estos datos, qué se le ofrece a cambio y qué dato haría falta.
  - **A mano, con la guía de la academia:** la sección «Para qué sirve» de esta página. Escríbelo como se lo dirías a él.
- [ ] **Tests antes que código.** Al menos cuatro, escritos por ti, que fallan por el motivo correcto. Incluyen un mes sin tickets y el cambio de año. Guárdalos en un commit: `git commit -am "test: compare ticket months"`, después de un `git add` si el fichero es nuevo.
  - **A mano, con la documentación oficial:** [tests parametrizados de JUnit](https://docs.junit.org/current/writing-tests/parameterized-classes-and-tests.html) y [`YearMonth`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/YearMonth.html).
- [ ] **Construido sin tocar los tests.** Pasan los tuyos y los que ya había, y ninguno ha cambiado: `git diff COMMIT -- src/test` sale vacío, con `COMMIT` cambiado por el de tus tests (`git log --oneline`).
  - **Con un agente:** escribe él todo el código, con tu especificación y sin permiso para cambiar los tests.
- [ ] **Revisión por escrito.** En `retos/comparar-meses/REVISION.md`. Antes de ejecutar nada, escribe qué hace cada cambio y un caso que los tests no cubren. Después, pruébalo y añade el resultado.
  - **A mano, con la documentación oficial:** [`git diff`](https://git-scm.com/docs/git-diff), leído entero. Si no encuentras ningún fallo, di qué buscaste.
- [ ] **Publicado y explicado.** La rama está en GitHub y el README de `tickets-cli` cuenta la petición, lo que no se podía contestar y qué decidiste.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Comprueba tu especificación al terminar

<details>
<summary>Ábrelo solo cuando hayas publicado la rama: contiene la respuesta</summary>

Si te faltaba el primer punto, desmarca «Lo que no se puede contestar». Si te faltaba el segundo o el tercero, desmarca «Especificación con ejemplos».

- El fichero guarda cuándo se **creó** cada ticket, no cuándo se **cerró**. No se puede saber cuántos se resolvieron en un mes ni cuánto se tardó.
- Que entren más tickets no significa ir peor: puede haber más clientes.
- El mes en curso está a medias: compararlo con uno entero siempre parece una mejora.

</details>

## Qué no comprueba

Preparar las instrucciones del repositorio, dividir un encargo grande ni decidir cuándo no delegar. Las usarás en los módulos siguientes.

## Para tu portfolio

Añade al README de `tickets-cli` un apartado corto con la petición original, lo que los datos no podían contestar, lo que entregaste y un fallo que evitó tu especificación o encontró tu revisión. Usa datos inventados.

Desde la raíz del repositorio:

```bash
git add -A
git commit -m "feat: compare ticket months"
git push -u origin reto-0-2
```

Cierra el reto en la app con el enlace a la rama. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
