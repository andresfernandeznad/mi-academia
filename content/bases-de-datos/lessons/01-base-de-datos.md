---
id: base-de-datos
title: "Qué hace una base de datos por ti"
minutes: 10
sources:
  - https://www.postgresql.org/docs/18/tutorial-arch.html
  - https://www.postgresql.org/docs/18/tutorial-table.html
  - https://www.postgresql.org/docs/18/app-psql.html
outside:
  open: "Una terminal en tu ordenador, con Docker en marcha, en la carpeta de tu repositorio helpdesk-ia."
  how: "Sigue los pasos 1 a 3 de «Cómo empezar» en la guía del ejercicio. Cuando veas el cursor de psql, prueba las seis órdenes de la lección."
  learn: "A hablar con PostgreSQL directamente, sin una aplicación en medio."
  project: true
---
## Por qué importa

Tu API guarda los avisos en un `ConcurrentHashMap`. Reinicias el servidor y desaparecen todos. Si arrancas una segunda copia para repartir la carga, cada una tiene los suyos. Una base de datos resuelve las dos cosas, y alguna más.

## Idea central

PostgreSQL es **otro programa**, con sus propios procesos y ficheros. Tu aplicación es un cliente que abre una conexión, envía SQL y recibe filas. `psql`, en la terminal, es otro cliente igual de válido.

Los datos viven en **tablas**. Cada columna tiene un nombre y un tipo, y cada fila es un dato completo. Tú dices **qué** quieres y la base de datos decide **cómo** buscarlo:

```sql
CREATE TABLE technicians (id bigint PRIMARY KEY, name text, town text);
INSERT INTO technicians (id, name, town) VALUES (1, 'Nora', 'Robledal');
UPDATE technicians SET town = 'Alameda' WHERE id = 1;
SELECT name, town FROM technicians WHERE id = 1;
DELETE FROM technicians WHERE id = 1;
DROP TABLE technicians;
```

Un `UPDATE` o un `DELETE` sin `WHERE` afecta a **todas** las filas, y no pregunta.

A cambio de salir de la memoria de Java, te da cuatro cosas que tendrías que programar tú:

- **Durabilidad:** lo confirmado sigue ahí después de un corte de luz.
- **Reglas:** rechaza datos imposibles, vengan de donde vengan.
- **Concurrencia:** muchos clientes leen y escriben a la vez sin estropearse los datos.
- **Consultas:** responde a preguntas que nadie previó al guardar.

**Para arrancarlo sin instalarlo** se usa Docker. Una **imagen** es un programa empaquetado con todo lo que necesita; un **contenedor**, una copia en marcha. El fichero `compose.yaml` dice qué imagen usar, en qué puerto escucha y dónde se guardan los datos: en un **volumen**, que sobrevive aunque borres el contenedor. Con eso basta por ahora. Docker se estudia en el módulo de despliegue.

En `psql`, toda orden SQL termina en `;`. Las que empiezan por `\` son del propio `psql`: `\dt` lista las tablas, `\d technicians` describe una y `\q` sale.

## Error típico

Tratarla como un almacén tonto: pedir todas las filas con `SELECT *` y filtrarlas en Java con un `stream()`. Con 50 filas no se nota. Con 200.000, cada petición las trae todas por la red para quedarse con 20.

Una IA lo genera a menudo cuando le pides «filtra los avisos abiertos» y solo ve la clase Java. El filtro, el orden y el recuento van en la consulta.

## Fuentes

- [PostgreSQL: Architectural Fundamentals](https://www.postgresql.org/docs/18/tutorial-arch.html)
- [PostgreSQL: Creating a New Table](https://www.postgresql.org/docs/18/tutorial-table.html)
- [PostgreSQL: psql](https://www.postgresql.org/docs/18/app-psql.html)
