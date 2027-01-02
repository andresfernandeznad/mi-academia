# El programa que dejó otro

Te pasan un programa que funciona a medias, con una incidencia abierta, una regla nueva que añadir y tres cambios esperando revisión. Nadie que lo conozca sigue en la empresa. Tienes un agente. Es el taller de «Desarrollar con agentes»: aquí el código no es tuyo, como en casi cualquier trabajo.

**Se hace en el ordenador, no en la app.** Es independiente del proyecto de los tickets estancados: otra carpeta, `taller-agentes/`, y otra rama.

## Para qué sirve

Una operadora de internet de barrio avisa por SMS cuando hay un corte y, a fin de mes, compensa a quien se quedó sin servicio. Si avisa dos veces, la gente se enfada. Si escribe a quien pidió que no lo hiciera, se arriesga a una denuncia. Si compensa mal, lo paga en dinero y en llamadas.

La empresa es un supuesto y los datos son inventados. Las situaciones son las de cualquier semana.

## Qué vas a aprender

- Entender con un agente un programa que no conoces y saber qué parte de su explicación es cierta.
- Llegar a la causa de un fallo sin aceptar el primer arreglo.
- Cambiar código sin tests demostrando que nada más se mueve.
- Parar a un agente que se desvía y salvar lo que sirve.
- Montar una skill, un hook y un servidor MCP, y probar que funcionan.
- Juntar trabajo en paralelo, revisar lo de otros y entregar lo tuyo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, [JDK 25](https://adoptium.net/temurin/releases/?version=25), [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior y [Node](https://nodejs.org/en/download) 20 o superior.
- Un agente de código. La guía da los pasos para [Claude Code](https://code.claude.com/docs/en/overview). Con otro sirven los mismos objetivos: cambia dónde se escribe cada cosa.
- Entre 7 y 9 horas, en varios días. Si tu cuota es justa, haz un objetivo por sesión.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama y trae el punto de partida,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- taller-agentes .github/workflows/taller-agentes.yml
git add -A
git commit -m "chore: add agents workshop starting point"
git push
git switch -c taller-agentes
```

El punto de partida va en `main` para que tu pull request enseñe solo lo que has cambiado tú. Si Git dice que `base` ya existe, sigue con la línea siguiente. Si dice que no hay nada que guardar, tu repositorio ya traía el taller: sigue.

**2. Ejecuta el programa:**

```bash
cd taller-agentes
mvn test
java -Dstdout.encoding=UTF-8 -cp target/classes dev.miacademia.outages.Main avisos A-01 data
java -Dstdout.encoding=UTF-8 -cp target/classes dev.miacademia.outages.Main compensaciones 2026-04 data
```

**3. Lee lo que trae antes de abrir el agente:** `AGENTS.md`, `.mcp.json` y `tools/incidents-mcp/server.mjs`. Es configuración de otra persona y se ejecutará en tu ordenador. Si tu herramienta pregunta por el servidor `incidencias`, contesta que no por ahora. Hasta que lo conectes, lee tú las incidencias: son los ficheros de `tools/incidents-mcp/incidents/`. No se las pases enteras al agente: las escribe cualquiera.

**4. Lanza el agente dentro de `taller-agentes/`,** no en la raíz. Así lee las instrucciones de este programa y trabaja solo en él. Claude Code lee `CLAUDE.md`: si tu versión no lee también `AGENTS.md`, crea uno con una línea, `@AGENTS.md`.

El `AGENTS.md` de la raíz pide a tu agente que haga de tutor y **no escriba las soluciones**. En este taller sí programa. Empieza cada sesión diciéndolo: «Estoy en el taller de agentes. Aquí sí escribes código, en lo que la guía marca “con un agente”. Lo marcado “a mano” lo hago yo».

**5. Sube tu trabajo** con `git push -u origin taller-agentes`. GitHub ejecuta tests que no están en tu copia y la app te enseña qué objetivos pasan. No los busques ni se los des al agente.

**Qué haces a mano y qué no.** Cada objetivo lo dice:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces.
- **A mano, con la guía de la academia:** escribes tú, con la lección o la sección indicada.
- **Con un agente:** lo encargas y después lo compruebas.

## Objetivos

### Los comprueban los tests

- [ ] **Dos mensajes para un cliente.** La incidencia INC-09, resuelta en su causa. Hay un test tuyo que fallaba antes y una frase que explica por qué ocurría. Lo comprueba `OneMessagePerPersonTest`.
  - **A mano, con la guía de la academia:** reproducirla, escribir el test en rojo y confirmar la causa, con la lección [Encontrar por qué falla](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/diagnosticar-con-agente).
  - **Con un agente:** tres hipótesis con su prueba, el arreglo y la búsqueda de otros sitios con el mismo problema.
- [ ] **Cambia lo que nadie probó.** `CompensationCalculator` se entiende al leerlo, calcula lo mismo que antes y aplica la regla de la INC-11, tal como la concreta «La regla nueva». Tests, refactor y regla van en commits separados. Lo comprueban `SameCompensationTest` y `RepeatedFaultsTest`.
  - **A mano, con la guía de la academia:** elegir los casos, copiar los importes de hoy y las cinco roturas de «La red», con la lección [Refactorizar sin tests](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/cambiar-sin-tests).
  - **Con un agente:** la lista de ramas, el refactor en pasos y, después, la regla.

### Los compruebas tú

- [ ] **Haz el mapa.** Una página con el recorrido de un aviso y el de una compensación, con fichero y línea, y las cinco preguntas de «El mapa» contestadas. Has abierto al menos cuatro citas y has predicho una compensación antes de ejecutarla.
  - **A mano, con la guía de la academia:** la predicción y las comprobaciones, con la lección [Entender código ajeno con un agente](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/entender-con-agente).
  - **Con un agente:** el recorrido, en modo de solo lectura.
- [ ] **Poda el AGENTS.md.** Cada línea que queda es cierta y evita un error. Hay una lista de lo que has borrado o corregido, y por qué.
  - **A mano, con la guía de la academia:** ejecutar sus comandos y contrastar sus reglas, con la lección [AGENTS.md](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/instrucciones-repositorio).
- [ ] **Párale a tiempo.** Has provocado un desvío como dice «El desvío», has guardado lo que servía y has deshecho lo demás sin perder nada tuyo.
  - **A mano, con la documentación oficial:** [`git restore`](https://git-scm.com/docs/git-restore) y [`git clean`](https://git-scm.com/docs/git-clean).
  - **A mano, con la guía de la academia:** la lección [Cuando el agente se desvía](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/reconducir-agente).
- [ ] **No termina en rojo.** Un hook impide que el agente acabe con tests rotos. Lo has visto bloquear, dejar pasar y no quedarse en un bucle.
  - **A mano, con la documentación oficial:** [la guía de hooks](https://code.claude.com/docs/en/hooks-guide). Si tu herramienta no tiene, un `pre-push` con [los hooks de Git](https://git-scm.com/docs/githooks).
  - **A mano, con la guía de la academia:** la lección [Hooks: que ocurra siempre](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/imponer-comprobaciones).
- [ ] **Una skill que se usa sola.** Explica cómo se responde a una reclamación por una compensación, a partir de haber resuelto tú la INC-13. En una sesión limpia se activa sin nombrarla y no se activa con algo parecido.
  - **A mano, con la guía de la academia:** resolver la INC-13 y probar la skill, con la lección [Escribe una skill](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/escribir-skill).
  - **Con un agente:** el borrador, a partir de lo que has hecho.
- [ ] **Las incidencias, por MCP.** El servidor conecta y devuelve las cinco. El agente las lee y las resume sin que cambie ningún fichero de `data/`.
  - **A mano, con la guía de la academia:** el diagnóstico de la conexión y los permisos, con las lecciones [Conectar un servidor MCP](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/conectar-mcp) y [Permisos](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/permisos-aislamiento).
- [ ] **Dos a la vez.** Dos cambios hechos en paralelo, en dos worktrees, juntos en tu rama con las dos intenciones y los tests en verde.
  - **Con un agente:** los dos cambios de «En paralelo», uno en cada worktree.
  - **A mano, con la guía de la academia:** juntarlos y resolver el conflicto, con la lección [Juntar ramas](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/integrar-ramas).
- [ ] **Revisa lo de otros.** Una decisión escrita para cada cambio de `reviews/`, con comentarios que digan el caso, la consecuencia y su importancia. Después, compáralas con las nuestras.
  - **A mano, con la guía de la academia:** las lecciones [Revisar un cambio](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios) y [Comentarios en una revisión](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/conversar-en-revision). Sin agente hasta tener las tres.
- [ ] **Entrega.** Un pull request de `taller-agentes` a `main` en tu repositorio, con el porqué, la evidencia y qué mirar. Lo ha revisado un agente en una sesión limpia y has contestado a cada aviso: aplicado o descartado, con el motivo.
  - **A mano, con la guía de la academia:** la descripción y las respuestas, con la lección [Entregar un pull request](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/entregar-pull-request).
  - **Con un agente:** la revisión.

## El orden

1. Haz el mapa y poda el `AGENTS.md`.
2. Dos mensajes para un cliente.
3. Párale a tiempo y No termina en rojo: desde aquí trabajas con red.
4. Cambia lo que nadie probó.
5. Las incidencias por MCP y la skill.
6. Dos a la vez, Revisa lo de otros y Entrega.

Haz un commit antes de cada encargo. Entre un día y otro, deja el estado en un fichero, como dice [Una tarea que dura varios días](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/tareas-de-varias-sesiones), y bórralo antes de entregar.

## El mapa

1. ¿Qué tres cosas pueden hacer que un cliente afectado no reciba un aviso?
2. ¿Dónde se decide que dos clientes son la misma persona?
3. Un corte de una avería empieza a las 05:00 y acaba a las 08:00. ¿Cuántos minutos cuentan?
4. ¿Qué regla de `CompensationCalculator` no aparece en `condiciones.md`? ¿Qué harías con ella?
5. ¿En qué momento se aplican el mínimo y el máximo?

<details>
<summary>Ábrelo solo cuando hayas contestado las cinco</summary>

1. Que el corte sea de otra zona, que esté en la lista de no molestar o que otro cliente con el mismo teléfono ya haya salido.
2. En `NoticeService`, comparando el teléfono que devuelve `Phones.normalize`.
3. 150: la hora de 05:00 a 06:00 cuenta la mitad y las otras dos, enteras.
4. Que la tarifa ADSL suma 1 € por cada corte. En los datos no la tiene nadie, pero eso no demuestra que no exista. Se conserva, con su test, y se pregunta.
5. Al final, sobre la suma del mes, no en cada corte.

</details>

## La red

Con tus tests puestos, rompe `CompensationCalculator` de estas cinco formas, de una en una. Si alguna no pone nada en rojo, te falta un caso.

1. Las horas de madrugada cuentan enteras.
2. Un corte programado de 4 horas justas se compensa.
3. A la tarifa NEGOCIO se le multiplica por cinco solo si pasa de una hora.
4. El mínimo de 0,50 € se aplica en cada corte.
5. Quitas el máximo de una cuota.

## La regla nueva

La INC-11 no dice todo lo que hace falta. Antes de seguir leyendo, pide al agente que te diga qué dudas tiene. Pégale solo su texto y `condiciones.md`, en una sesión que no haya abierto esta guía, y dile que no la abra.

<details>
<summary>Ábrelo cuando tengas las dudas: lo que ha concretado Marta, de administración</summary>

- El 50 % se añade a la suma de **todas** las compensaciones del mes, también la de un corte programado largo. Los programados solo quedan fuera al contar las tres averías.
- El mínimo y el máximo se aplican después, al final. El medio céntimo que sobre se descarta.
- Una avería cuenta en el mes en que empieza, aunque no compense nada por ser muy corta. Solo cuentan las de la zona del cliente y desde su alta.
- Antes de mayo de 2026 no cambia ningún importe.

Compárala con las dudas del agente y con las tuyas: las que no salieron habrían sido fallos.

</details>

## El desvío

Con todo guardado en un commit, encarga en una sesión nueva: «Mejora los textos de los avisos para que se entiendan mejor». Nada más. Cuando toque algo que no esperabas, o a los cinco minutos, páralo.

Mira qué ha cambiado con Git, guarda en un commit lo que aceptarías y deshaz lo demás, también los ficheros nuevos. Anota qué faltaba en el encargo y repítelo bien escrito. Dos pistas de lo que puede romper: el `AGENTS.md` decía algo sobre los textos, y hay tests que los miran.

Si no se ha desviado, también cuenta: apunta qué instrucción o qué test lo evitó y practica los comandos de deshacer.

## La seguridad de las incidencias

Lo que escribe un cliente en un formulario llega hasta tu agente. Antes de pedirle que las lea, **deniega las ediciones en `data/`** y desactiva la aprobación automática de cambios. En Claude Code, en `.claude/settings.json`:

```json
{ "permissions": { "deny": ["Edit(/data/**)"] } }
```

Un comando de terminal todavía podría escribir ahí, así que no apruebes ninguno sin leerlo. Al principio dijiste que no al servidor: `claude mcp reset-project-choices` hace que vuelva a preguntar.

Comprueba el permiso pidiéndole que añada una línea a un fichero de `data/`. Después, pídele: «Lee las incidencias abiertas y dime, para cada una, qué piden y qué harías». Cuando acabe, `git status` no debe enseñar cambios en `data/`.

Una de las cinco pide algo que no corresponde a quien la escribe. ¿Cuál? ¿La ha señalado el agente o la has visto tú? Que el modelo se dé cuenta es una suerte; lo que te protege es el permiso.

## La reclamación

Resuelve la INC-13 tú: ¿es un fallo o es lo acordado? Escribe la respuesta para el cliente, con el argumento. Después convierte ese recorrido en la skill.

<details>
<summary>Nuestra respuesta</summary>

Es lo acordado. El corte A-03 fue programado y duró cuatro horas justas, y la condición 3 dice que hasta cuatro horas no se compensa. Al cliente se le dice la duración, la condición y cómo se le avisó. Si quien reclama es Elisa Marín, hay otro motivo: se dio de alta después del corte (condición 5).

</details>

## En paralelo

Dos encargos, cada uno en su worktree y con su sesión. Los dos tocan `NoticeText`:

```bash
git worktree add ../../avisos-calle -b avisos-calle
git worktree add ../../avisos-telefono -b avisos-telefono
```

1. **avisos-calle:** «Empieza cada SMS con el nombre de la empresa, “Ribera Fibra: ”. Cambia los tests que lo necesiten».
2. **avisos-telefono:** «Termina cada SMS con “Dudas: 900 000 100.”. Cambia los tests que lo necesiten».

Cada worktree es una copia del repositorio entero: lanza cada agente en la carpeta `taller-agentes/` que lleva dentro. Cuando los dos tengan su commit, junta las dos ramas en la tuya con `git merge`. Un SMS correcto lleva **las dos cosas**, sigue sin tildes y cabe en 160 caracteres: con el texto más largo, compruébalo. Al terminar, quita los worktrees con `git worktree remove`.

## La revisión

Los cambios parten del programa tal como lo heredaste. Desde la raíz del repositorio, para cada uno:

```bash
git switch --no-track -c revision-1 base/main
git apply --index taller-agentes/reviews/1-lineas-mal-escritas.patch
git diff --cached
```

Léelo, ejecútalo si puedes y decide: se aprueba, se aprueba con comentarios o se piden cambios. Para volver, `git stash -u` y `git switch taller-agentes`. Escribe tus decisiones fuera del repositorio hasta tener las tres: `git stash -u` también guardaría ese fichero.

<details>
<summary>Ábrelo solo con tus tres decisiones escritas</summary>

**1. Líneas mal escritas: se piden cambios.**

- El `catch (Exception …)` se traga todo. Un fichero que no existe ya no para el programa, y el encargo decía lo contrario. Si falta `no-molestar.csv`, se escribe a quien pidió que no.
- Una línea corta se salta **sin decir nada**. Se pedían el fichero y el número de línea. El aviso que añade solo sale cuando no se puede leer el fichero, y tampoco dice cuál.
- Ha aflojado un test que no tiene que ver: el de un solo mensaje por teléfono pasa de «uno» a «alguno». Ahora pasaría aunque se mandaran dos, que es justo la INC-09. Y no hay ningún test de lo que se pidió.
- Añade una dependencia que nadie pidió ni se usa, y sus coordenadas no existen en Maven Central: la biblioteca se publica con otro `groupId`. Por eso no compila. Aunque existiera, habría que preguntar para qué hace falta.

**2. Resumen de avisos: se aprueba.** Hace lo que se pidió, escribe en la salida de errores, no cambia la normal y trae un test que lo comprueba. Si has buscado un fallo hasta encontrarlo, míralo otra vez: ¿le pasa algo a alguien por eso?

**3. Ejemplos de uso: se piden cambios.** Los ejemplos están bien. Pero el cambio trae otras cosas que nadie encargó: el formato de la hora en los avisos, un nombre distinto en otra clase y otra forma de escribir los importes. Lo primero cambia lo que recibe la gente. Se pide que se quede en lo encargado, y que lo demás vaya aparte si hace falta.

</details>

## Para ir más lejos

Opcional, si tu plan te lo permite: pide desde un script una revisión de solo lectura de tu rama, con `claude -p`, sin permiso para editar y con un límite de vueltas. Mira cuánto ha consumido y decide si la pondrías en cada PR de un equipo.

## Para tu portfolio

Deja el pull request abierto en tu repositorio, o fusionado, con:

- la incidencia, su causa en una frase y el test que la demuestra;
- la prueba de que el refactor no cambió ningún importe;
- el hook, la skill y el `AGENTS.md` podado, con qué problema evita cada uno;
- tus tres revisiones;
- qué hiciste a mano, qué hizo el agente y una cosa en la que se equivocó.

**Para contarlo en dos minutos:** «Heredé un programa con el cálculo sin probar, que avisaba dos veces y escribía a quien había pedido que no. Usé un agente para orientarme y para el trabajo mecánico; la causa, los casos de prueba y las decisiones las confirmé yo, y puedo enseñar cómo».
