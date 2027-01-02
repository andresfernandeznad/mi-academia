# Un taller que presta bicis

La base de datos de un taller vecinal que presta bicis sin que una misma bici acabe en dos manos. Es el reto de «Bases de datos»: otro problema, sin nombres de tablas, sin tests preparados y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes decidir un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

Una asociación presta 40 bicis a 300 socios y lo apunta en una hoja compartida. Los sábados hay cuatro personas en el mostrador: la misma bici se promete dos veces, hay quien tiene cinco bicis en casa y nadie sabe cuáles no han vuelto. La asociación quiere que el sistema impida lo que no puede pasar y conteste a tres preguntas.

La asociación es un supuesto.

## Qué vas a aprender

- Si sabes convertir unas normas en tablas y restricciones sin que nadie te dé los nombres.
- Si sabes demostrar que una regla aguanta a varias personas a la vez.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con el proyecto de bases de datos terminado, y Docker en marcha.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-1-2
mkdir -p database/retos/bicis
docker compose up -d --wait
docker compose exec postgres createdb -U helpdesk bicis
docker compose exec postgres psql -U helpdesk bicis
```

Si `main` no tiene el proyecto de bases de datos, parte de la rama `modulo-1-2`. Trabaja en `database/retos/bicis`. Para ejecutar uno de tus ficheros: `docker compose exec postgres psql -U helpdesk -f retos/bicis/esquema.sql bicis`. Para empezar de cero, cambia `createdb` por `dropdb` y vuelve a crearla.

**Las reglas del reto.** Sin lecciones, sin mirar tu SQL de los avisos y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Esquema con sus normas.** `esquema.sql` crea las tablas, y `rechazos.sql` tiene al menos cinco órdenes que incumplen una norma cada una. PostgreSQL rechaza las cinco.
  - **A mano, con la guía de la academia:** la sección «Las normas» de esta página.
  - **A mano, con la documentación oficial:** [restricciones](https://www.postgresql.org/docs/18/ddl-constraints.html) y [tipos de datos](https://www.postgresql.org/docs/18/datatype.html).
- [ ] **Datos para probar.** `datos.sql` crea 40 bicis, 300 socios y 100.000 préstamos ya devueltos, más unos pocos abiertos. Cumplen tus propias restricciones.
  - **A mano, con la guía de la academia:** la sección «Crear muchas filas» de esta página.
  - **A mano, con la documentación oficial:** [`generate_series`](https://www.postgresql.org/docs/18/functions-srf.html) y [`INSERT`](https://www.postgresql.org/docs/18/sql-insert.html).
- [ ] **Tres preguntas bien contestadas.** Están en `preguntas.sql`. Antes de ejecutarlas has calculado a mano el resultado con diez filas inventadas, y coincide.
  - **A mano, con la guía de la academia:** la sección «Las preguntas» de esta página.
  - **A mano, con la documentación oficial:** [tablas y JOIN](https://www.postgresql.org/docs/18/queries-table-expressions.html), [funciones de agregación](https://www.postgresql.org/docs/18/functions-aggregate.html), [ventanas](https://www.postgresql.org/docs/18/tutorial-window.html) y [cálculos con fechas](https://www.postgresql.org/docs/18/functions-datetime.html).
- [ ] **El historial de una bici, sin leerlo todo.** Los diez últimos préstamos de una bici se obtienen sin recorrer la tabla ni ordenar. En `NOTAS.md` están los bloques leídos antes y después.
  - **A mano, con la documentación oficial:** [EXPLAIN](https://www.postgresql.org/docs/18/using-explain.html) e [índices](https://www.postgresql.org/docs/18/indexes.html).
- [ ] **Las normas aguantan un sábado.** Con veinte préstamos a la vez, una bici nunca está en dos manos y un socio nunca pasa de dos. Has visto fallar antes una versión sin protección.
  - **A mano, con la guía de la academia:** la sección «Veinte a la vez» de esta página.
  - **A mano, con la documentación oficial:** [aislamiento](https://www.postgresql.org/docs/18/transaction-iso.html) y [bloqueos](https://www.postgresql.org/docs/18/explicit-locking.html).
- [ ] **Publicado y explicado.** La rama está en GitHub y el README del reto cuenta cómo proteges cada norma y qué alternativa descartaste.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Las normas

1. De cada socio se sabe el nombre y el correo, que no se repite.
2. Cada bici tiene un número pintado, único, y es de paseo o de carga. No hay más tipos.
3. Un préstamo es de una bici a un socio, desde un momento. Al volver se apunta cuándo. No puede volver antes de salir.
4. Una bici está, como mucho, en un préstamo sin devolver.
5. Un socio tiene, como mucho, **dos** préstamos sin devolver.
6. El historial no se pierde: no se borra una bici ni un socio con préstamos.

## Las preguntas

1. ¿Qué bicis llevan más de siete días fuera, quién las tiene y desde cuándo?
2. ¿Cuántos préstamos tiene cada socio en los últimos 30 días? También los que no tienen ninguno.
3. ¿Cuál fue el último préstamo de cada bici? Una fila por bici, también las que nunca han salido.

## Crear muchas filas

No es lo que se evalúa, así que va dado. Esto crea mil lecturas de cinco sensores, una cada diez minutos hacia atrás:

```sql
INSERT INTO readings (sensor_id, taken_at)
SELECT n % 5 + 1, now() - n * interval '10 minutes'
FROM generate_series(1, 1000) AS n;
```

## Veinte a la vez

No es lo que se evalúa, así que va dado. `pgbench` viene con PostgreSQL y ejecuta un fichero desde muchas conexiones a la vez. En él, `:client_id` vale de 0 a 19, distinto en cada conexión:

```bash
docker compose exec postgres pgbench -U helpdesk -n -c 20 -t 1 -f retos/bicis/prestar.sql bicis
```

- Para la norma 4, veinte socios piden la misma bici. Para la 5, un socio pide veinte bicis distintas, libres.
- `:client_id + 1` da un número del 1 al 20. Si tus identificadores no son esos, prepara unos que lo sean.
- Cuando PostgreSQL rechaza una orden, `pgbench` avisa de que esa conexión se ha cancelado. Aquí es lo esperado.
- Con `SERIALIZABLE` no cancela la conexión: cuenta las transacciones fallidas en `number of failed transactions`. Con `--max-tries=50`, las repite.
- Un fichero SQL no tiene `if`. Para insertar solo si se cumple una condición, la fila sale de una consulta con `WHERE`. Este ejemplo, con las plazas de una sala, **no está protegido**:

```sql
WITH taken AS (SELECT count(*) AS n FROM seats WHERE room_id = 1)
INSERT INTO seats (room_id, person_id)
SELECT 1, 7 FROM taken WHERE n < 30;
```

Después de cada prueba, cuenta los préstamos abiertos. Repítela cinco veces: un fallo de concurrencia no aparece siempre.

## Qué no comprueba

Las migraciones ni el reparto de trabajo con `SKIP LOCKED`. Las migraciones las usarás en todos los módulos siguientes.

## Para tu portfolio

Escribe un `README.md` en `database/retos/bicis` con el problema en dos frases, el esquema, cómo demuestras cada norma y **qué hiciste sin ayuda y qué tuviste que buscar**. Usa solo nombres inventados.

Desde la raíz del repositorio:

```bash
git add database/retos/bicis
git commit -m "feat: add the bike lending challenge"
git push -u origin reto-1-2
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
