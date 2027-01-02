# El almacén que nadie mantiene

Una API de pedidos de recambios que no arranca, cinco incidencias sin causa, cuatro cambios pendientes y un programa pequeño que se quedó en Spring Boot 3. Es el taller de «Spring Boot y persistencia»: en el proyecto construyes sobre tu código; aquí entras en el de otros.

**Se hace en el ordenador, no en la app.** Es independiente del proyecto de avisos: otra carpeta, `taller-spring/`, otra rama y otra base de datos.

## Para qué sirve

Un distribuidor de recambios vende a talleres. Su API toma los pedidos, descuenta las existencias y avisa a la nave para que prepare las cajas. Quien la escribió se fue hace un año. Desde entonces se apuntan las quejas en una lista, y hay mañanas en que el mostrador atiende con papel.

Quieren dejar de perder ventas cuando la aplicación se cuelga, fiarse de las existencias y poder pedir cambios sin miedo.

La empresa es un supuesto y los datos son inventados. Los fallos son los que se encuentran en aplicaciones Spring de cualquier empresa.

## Qué vas a aprender

- Arrancar una aplicación ajena leyendo lo que dice Spring, no probando suerte.
- Pasar de una queja a un test que la reproduce y de ahí a la causa.
- Encontrar qué deja sin conexiones a todos los demás.
- Cambiar una columna en uso sin romper la versión anterior.
- Avisar a otro sistema solo de lo que de verdad ha ocurrido.
- Subir una aplicación de Spring Boot 3 a 4 sin que cambie lo que responde.
- Revisar un cambio de un compañero que pasa los tests y no debería entrar.

## Qué necesitas

- Haber terminado el [proyecto del módulo](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/proyecto) o tener soltura con entidades, transacciones y Testcontainers.
- Tu repositorio `helpdesk-ia`, [JDK 25](https://adoptium.net/temurin/releases/?version=25), [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior y [Docker](https://docs.docker.com/get-started/get-docker/).
- Un editor con depurador: IntelliJ IDEA Community o VS Code con las extensiones de Java. Los dos son gratis.
- Entre 20 y 25 horas, en varios días. Cada incidencia cabe en una tarde.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Trae el punto de partida a `main` y crea tu rama,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- taller-spring .github/workflows/taller-spring.yml
git add -A
git commit -m "chore: add Spring workshop starting point"
git push
git switch -c taller-spring
```

Si Git dice que `base` ya existe, sigue con la línea siguiente. Si dice que no hay nada que guardar, tu repositorio ya traía el taller: sigue.

**2. Arranca la base de datos y la nave de mentira.** La nave se queda en su terminal:

```bash
cd taller-spring
docker compose up -d --wait
java lab/Warehouse.java
```

**3. Intenta arrancar la aplicación** en otra terminal, también en `taller-spring`. Va a fallar: por ahí empieza el trabajo.

```bash
mvn spring-boot:run
```

**4. Cuando arranque,** carga los datos de ejemplo, 5.000 pedidos, y pruébala. La carga tarda menos de un minuto:

```bash
docker compose exec postgres psql -1 -f datos/ejemplo.sql
curl "http://localhost:8080/orders?size=2"
curl http://localhost:8080/orders/8
```

**5. Sube tu trabajo** con `git push -u origin taller-spring`. GitHub ejecuta tests que no están en tu copia y la app te enseña qué objetivos pasan. No los busques: contienen la pista de cada fallo.

Los tests que trae pasan todos, con `mvn test`, aunque la aplicación no arranque. Cuando acabes, tendrías que poder explicar por qué.

**Qué haces a mano.** Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces.
- **A mano, con la guía de la academia:** escribes tú, con la lección o la sección indicada.
- **Con un agente:** lo encargas y después lo compruebas.

Si usas un agente como tutor, no le pegues una incidencia para que encuentre la causa: es justo lo que se aprende aquí.

## Objetivos

### Los comprueban los tests

- [ ] **Que arranque.** Los tres motivos por los que no arranca, resueltos sin tocar las migraciones V1 a V6, sin perder ningún dato de las tablas y sin apagar ninguna comprobación. Lo comprueba `StartsTest`.
  - **A mano, con la guía de la academia:** las lecciones [No arranca](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/cuando-no-arranca) y [Ajustes propios](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/ajustes-propios).
- [ ] **El listado que tarda.** Incidencia 1. Lo comprueba `OrderListTest`.
  - **A mano, con la guía de la academia:** las lecciones [Entrar en una aplicación ajena](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/seguir-una-peticion) y [Un padre y sus hijos](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/padre-e-hijos).
- [ ] **El fichero del camión.** Incidencia 2. Lo comprueba `StockImportTest`.
  - **A mano, con la guía de la academia:** la lección [Las trampas de `@Transactional`](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/trampas-transactional).
- [ ] **El presupuesto que baja solo.** Incidencia 3. Lo comprueba `QuoteTest`.
  - **A mano, con la guía de la academia:** la lección [El ciclo de vida de una entidad](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/ciclo-de-vida).
- [ ] **La línea que vuelve.** Incidencia 4. Lo comprueba `RemoveLineTest`.
  - **A mano, con la guía de la academia:** la lección [Un padre y sus hijos](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/padre-e-hijos).
- [ ] **A las nueve se cuelga.** Incidencia 5, sin aumentar las conexiones. Lo comprueba `BusyMorningTest`.
  - **A mano, con la guía de la academia:** la lección [Se queda colgada](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/conexiones-agotadas).
- [ ] **La nave solo prepara lo confirmado.** Cambio 1. Lo comprueba `WarehouseNoticeTest`.
  - **A mano, con la guía de la academia:** la lección [Avisar cuando ya es verdad](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/despues-del-commit).
- [ ] **Buscar por lo que haga falta.** Cambio 2. Lo comprueba `SearchTest`.
  - **A mano, con la guía de la academia:** la lección [Filtros que elige el usuario](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/filtros-dinamicos).
  - **A mano, con la documentación oficial:** [Specifications](https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html).
- [ ] **El proveedor deja de ser un texto.** Cambio 3, solo la primera fase. Lo comprueba `SupplierTableTest`.
  - **A mano, con la guía de la academia:** las lecciones [Cambiar una columna en uso](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/cambiar-un-campo-en-uso) y [Cuando UNIQUE dice que no](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/errores-de-unicidad).
- [ ] **Los pedidos que nadie confirma.** Cambio 4. Lo comprueba `ExpiryTest`.
  - **A mano, con la guía de la academia:** las lecciones [El trabajo de cada noche](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/tareas-programadas) y [Cambiar miles de filas](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/cambios-masivos).
- [ ] **Sube de versión sin que nadie lo note.** El programa de `reparto/`, de Spring Boot 3.5 a 4.2, con el mismo JSON. Lo comprueba `UpgradeTest`.
  - **A mano, con la guía de la academia:** la lección [El Spring que hay en las empresas](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/spring-que-encontraras).
  - **A mano, con la documentación oficial:** la [guía de migración a Spring Boot 4](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide). Busca en ella cada error.

### Los compruebas tú

- [ ] **Sigue una petición.** Con el depurador, `POST /orders/{id}/confirm` desde el controlador hasta el SQL. En `DIAGNOSTICO.md`, el recorrido y las respuestas a «El mapa», antes de abrir la solución.
  - **A mano, con la guía de la academia:** la lección [Entrar en una aplicación ajena](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/seguir-una-peticion).
- [ ] **Un diagnóstico por incidencia.** En `DIAGNOSTICO.md`, para cada una de las cinco: cómo la has reproducido, qué lo demuestra, la causa y el arreglo que has descartado.
  - **A mano, con la guía de la academia:** la sección «Las incidencias» de esta guía.
- [ ] **Un test tuyo para cada incidencia,** contra PostgreSQL con Testcontainers. Los has visto fallar antes del arreglo y vuelven a fallar si lo deshaces.
  - **A mano, con la guía de la academia:** las lecciones [Probar con PostgreSQL de verdad](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/probar-con-postgres) y, para una nave que tarda, [Probar un cliente](https://andresfernandeznad.github.io/mi-academia/m/http-apis/probar-un-cliente). Cómo contar consultas está en «Las incidencias».
- [ ] **Revisa un cambio de otra persona.** `revision/cambio.diff` pasa los tests. Escribe tus comentarios antes de abrir la lista de «La revisión».
  - **A mano, con la guía de la academia:** la lección [Revisar un cambio que no has escrito](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/revisar-cambios).
- [ ] **Lee entidades heredadas.** Las cuatro preguntas de `revision/heredado.md`, contestadas antes de abrir la lista de «Las entidades de otro».
  - **A mano, con la guía de la academia:** la lección [Las entidades que encontrarás](https://andresfernandeznad.github.io/mi-academia/m/spring-boot-persistencia/mapeo-heredado).
- [ ] **Explica el cambio.** Un pull request de `taller-spring` a `main` con lo que pide «Para tu portfolio».
  - **A mano, con la guía de la academia:** la lección [Entregar un pull request fácil de revisar](https://andresfernandeznad.github.io/mi-academia/m/desarrollar-con-agentes/entregar-pull-request).

## El orden

Que arranque, el mapa y las incidencias. La 5 deja preparado el cambio 1: hazlos seguidos. Los otros cambios son independientes entre sí. El programa de reparto no depende de nada: sirve para un día en que no quieras seguir con lo demás. La revisión, al final.

## El mapa

1. ¿Qué clases recorre la petición, en orden? ¿Cuál de ellas no has escrito tú ni está en el repositorio?
2. ¿Qué tablas toca confirmar un pedido, y en qué momento sale cada `UPDATE`?
3. ¿Dónde empieza y dónde acaba la transacción?
4. ¿Por qué pasaban los tests con la aplicación sin arrancar?
5. ¿Qué ocurre si dos personas confirman a la vez dos pedidos con la misma pieza?

<details>
<summary>Ábrelo solo cuando hayas contestado las cinco</summary>

1. `OrderController`, el proxy de `OrderService`, `OrderService`, las entidades y los repositorios. El proxy lo genera Spring al arrancar: en la pila de llamadas lleva `$$SpringCGLIB$$` en el nombre.
2. `orders` y `parts`; `order_lines` solo se lee. Los `UPDATE` no salen al cambiar los objetos, sino al confirmar la transacción. Por eso el SQL aparece después de la última línea del método.
3. En `OrderService.confirm`, que tiene `@Transactional`: la abre el proxy antes de entrar y la cierra al salir.
4. Ninguno arranca Spring. Prueban clases sueltas, creadas con `new`.
5. Las dos leen la misma versión de la pieza. La segunda en guardar recibe un 409, porque `Part` tiene `@Version`. Sin ella, se perdería uno de los dos descuentos.

</details>

## Las incidencias

Llegan como las escribe la gente. No dicen la causa, y a veces se equivocan al suponerla.

1. **«La lista de pendientes tarda una eternidad, y si pido 100 por página, peor.** Será que hay que cambiar el servidor.» `GET /orders?size=100`
2. **«Importé el fichero del camión, dio error en una línea y se quedó a medias.** Lo corregí, lo volví a importar y ahora sobran piezas.» `POST /stock/import`, con texto y una línea por pieza: `P-0001;40`
3. **«Cada vez que consulto el presupuesto de Talleres Ruiz sale más barato.** Hoy ya va por la mitad.» `GET /orders/{id}/quote`
4. **«Quito una línea del pedido, me dice que bien y al volver a entrar está otra vez.** Y encima el total no cuadra.» `DELETE /orders/{id}/lines/{lineId}`
5. **«A las nueve, cuando confirman todos a la vez, se cuelga todo.** Hasta mirar una pieza. Hemos pedido que suban las conexiones a 100.» Se reproduce con la nave lenta, `java lab/Warehouse.java 5000`, y veinte confirmaciones a la vez:

```bash
for id in $(seq 8 8 160); do curl -s -o /dev/null -X POST "http://localhost:8080/orders/$id/confirm" & done
time curl -s -o /dev/null http://localhost:8080/parts
```

Para cada una: reprodúcela, escribe el test que falla, encuentra la causa y arréglala. Cómo tiene que quedar:

- **El listado** responde lo mismo que antes, con un número de consultas que no crece con los pedidos: cinco como mucho. Buscar las líneas de un pedido no recorre la tabla entera.
- **El fichero** entra entero o no entra. Con una línea mala, la respuesta sigue siendo un 422 con el número de línea.
- **El presupuesto** dice siempre lo mismo y no cambia el pedido.
- **Quitar una línea** la borra de la base. La pieza sigue en el catálogo.
- **Mientras la nave tarda,** quien solo consulta recibe respuesta en menos de un segundo. El grupo se queda en 10 conexiones.

**Para contar consultas desde un test,** arráncalo con `spring.jpa.properties.hibernate.generate_statistics=true` y mira este número antes y después de la petición:

```java
entityManagerFactory.unwrap(SessionFactory.class).getStatistics().getPrepareStatementCount()
```

En la incidencia 5, algunas confirmaciones reciben un 409: son pedidos que comparten piezas, la pregunta 5 de «El mapa». No es esta avería. Y acortar el plazo de la nave tampoco la arregla: con más gente vuelve a pasar.

El arreglo de una incidencia puede sacar a la luz otro fallo que estaba tapado. Cuando pase, no lo vuelvas a tapar.

## Los cambios

**1. La nave solo prepara lo confirmado.** Han preparado cajas de pedidos que al final no salieron.

- La nave recibe un aviso cuando el pedido ya está confirmado en la base de datos, y solo entonces. Uno por pedido.
- Si la nave falla, el pedido sigue confirmado y la respuesta es un 200. `warehouse_notified_at` se queda vacío.
- Si la nave lo acepta, `warehouse_notified_at` lleva la hora.
- Si no contesta, nadie espera más de 5 segundos en total.
- Escribe en `DIAGNOSTICO.md` en qué momento se podría perder un aviso y cómo se sabría.

**2. Buscar por lo que haga falta.** `GET /orders` admite, sueltos o juntos:

| Parámetro | Qué hace |
| --- | --- |
| `status` | Como hasta ahora; si no viene, `PENDING` |
| `customer` | Parte del nombre, sin distinguir mayúsculas. `%` y `_` son letras como las demás |
| `from`, `to` | Días de Madrid, `2026-03-30`, los dos incluidos |
| `sort` | `createdAt` o `total`; con `-` delante, de mayor a menor. Si no viene, `-createdAt` |

Cualquier otro valor de `sort`, o una fecha que no lo es, recibe un 400. Dos pedidos empatados no cambian de sitio entre una página y la siguiente.

**3. El proveedor deja de ser un texto.** Hoy `parts.supplier_name` tiene el mismo proveedor escrito de tres maneras. Haz la **primera fase**, la que convive con la versión anterior:

- Una tabla `suppliers`, con `id` y `name`, sin repetidos por mayúsculas ni espacios. Tampoco si varias personas dan de alta a la vez piezas de un proveedor nuevo: entran todas las piezas y queda un solo proveedor.
- `parts.supplier_id`, con clave foránea y relleno en todas las piezas que ya existen.
- `supplier_name` se queda y se sigue escribiendo: la versión anterior aún la usa, y sus altas no conocen la columna nueva.
- `POST /parts` recibe lo mismo que antes, `supplier`, y busca o crea el proveedor. Las respuestas de piezas llevan `supplier`, como hasta ahora, y `supplierId`.
- Escribe en `DIAGNOSTICO.md` qué despliegues faltan hasta borrar `supplier_name` y qué tiene que ser verdad antes de cada uno.

**4. Los pedidos que nadie confirma.** Un pedido pendiente de hace más de 30 días caduca:

- pasa a `EXPIRED` y queda **un** mensaje en `messages`, con `kind` `EXPIRED`;
- el trabajo está en `ExpireOrders.run()`, que devuelve cuántos ha caducado;
- se ejecuta cada noche a las 3:00 de Madrid, también en verano;
- hay dos copias de la aplicación en marcha, y las dos lo ejecutan a la vez. Nadie recibe dos mensajes.
- Escribe en `DIAGNOSTICO.md` qué pasa si alguien confirma un pedido justo mientras caduca, y cómo lo evitarías.

## El programa que se quedó atrás

`reparto/` dice qué días pasa la furgoneta por cada zona. Es otro proyecto, con su `pom.xml`, y no usa base de datos. Su Spring Boot ya no recibe parches gratuitos. El programa de los talleres lee su JSON y nadie puede cambiarlo: los nombres, los formatos y los campos que no aparecen tienen que quedar igual.

```bash
cd reparto
mvn test
```

Hazlo en commits separados:

1. **Fija lo que responde hoy.** Los tests que trae no miran todo el JSON. Escribe los que faltan, con la versión de ahora, y con un servidor de festivos de mentira o un doble.
2. **Sube a la última 3.5** y quita los avisos de que algo va a desaparecer.
3. **Sube a la 4.2.1.** Un error cada vez, buscándolo en la guía de migración.
4. **Apunta en `DIAGNOSTICO.md`** qué no compilaba, qué no arrancaba y qué habría cambiado sin que nadie avisara.

No modernices nada más: `RestTemplate` y los `@Autowired` en campos siguen funcionando, y van en otro cambio.

<details>
<summary>Ábrelo solo cuando UpgradeTest pase</summary>

- **No compilaba:** el serializador, que es de Jackson 2, y `RestTemplateBuilder`, que ha cambiado de paquete y pide su *starter*.
- **No arrancaba:** `spring.jackson.serialization.write-dates-as-timestamps`, que en Jackson 3 está en otro grupo.
- **Cambiaba en silencio:** depende del camino. Si añades `spring-boot-jackson2` y no dices que se use, compila y arranca, pero `surcharge` pasa de `"0.00"` a `0` y aparece `"notice": null`. Por cualquier camino con Jackson 3, la fecha del cuerpo de un error acaba en `Z` en vez de `+00:00`.

</details>

## La revisión

Un compañero pide que revises `revision/cambio.diff`. Está escrito con prisa y los tests pasan. Para cada problema: qué línea, qué pasará en producción y qué propones.

<details>
<summary>Ábrelo solo cuando hayas escrito tus comentarios</summary>

1. **`cascade = CascadeType.ALL` de la línea a la pieza.** Borrar una línea intentará borrar la pieza del catálogo. La cascada va del padre a los hijos, nunca al revés.
2. **`FetchType.EAGER` para quitar el `LazyInitializationException`.** Esconde el aviso y añade consultas en todos los sitios que cargan líneas. El arreglo está en la consulta del parte.
3. **`REQUIRES_NEW` en el mensaje.** Se guarda aunque la anulación se deshaga: el cliente recibe «anulado» de un pedido que sigue en marcha. Además, pide otra conexión sin soltar la primera.
4. **`catch (Exception e)` que solo lo apunta.** Si el pedido no estaba confirmado, las existencias ya se han devuelto y se guardan igual. La respuesta es un 200. Y el registro no lleva la excepción.

Otras cosas que valen la pena decir: las existencias se devuelven antes de comprobar el estado, el test no pasa por el servicio, que es donde están los fallos, nadie avisa a la nave, que ya tiene la caja preparada, y son dos cambios en uno.

</details>

## Las entidades de otro

`revision/heredado.md` tiene una entidad de otra aplicación de la empresa y cuatro encargos. Se contestan leyendo.

<details>
<summary>Ábrelo solo cuando hayas contestado los cuatro</summary>

1. Una sola tabla, `garages`: `id bigint generated … as identity primary key`, `touched_at timestamptz`, `name text`, `closed boolean not null`, `rating smallint`, `hours text`, `street text` y `ship_town text`. `BaseRecord` y `Address` no son tablas. Solo `city` tiene otro nombre: la calle sigue siendo `street`.
2. `update garages set rating = 2, touched_at = now() where id in (7, 8, 9)`. Se guarda la posición, y `BLOCKED` es la tercera contando desde 0. La fecha la tienes que poner tú.
3. Tiene `closed = true`, y `@SQLRestriction` lo esconde en las consultas de JPA. `JdbcClient` no conoce esa anotación. Las consultas nativas tampoco la aplican: `inTown` sí devuelve el taller 12, así que dos pantallas de la misma aplicación pueden no coincidir.
4. Al final. En medio, los `GOOD` guardados con un 1 pasarían a ser `SILVER`. El orden en que se enseñen es cosa de la pantalla. Guardar el nombre en lugar de la posición es mejor, y es otra tarea: hay que migrar los datos. Y mira si la tabla tiene un `CHECK` que solo admite de 0 a 2.

</details>

## Para tu portfolio

Un pull request en tu repositorio con:

- una tabla con las cinco incidencias: qué decían, qué era y qué test lo demuestra;
- el antes y el después del listado, en consultas, y de la espera a las nueve, en segundos;
- por qué no subiste el número de conexiones;
- qué habría cambiado en el JSON de reparto si no lo hubieras fijado antes;
- los despliegues que faltan para retirar `supplier_name`.

**Para contarlo en dos minutos:** «Heredé una API de Spring que ni arrancaba, con cinco quejas sin causa. La más seria la colgaba entera cada mañana, y pedían ampliar las conexiones. Demostré quién las retenía, lo reproduje con un test y lo arreglé sin ampliar nada». Añade tú la causa.
