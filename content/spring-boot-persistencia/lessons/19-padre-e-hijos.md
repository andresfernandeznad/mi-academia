---
id: padre-e-hijos
title: "Un padre y sus hijos: guardar, quitar y listar"
minutes: 10
sources:
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc
  - https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Tuning.adoc
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivos «El listado que tarda» y «La línea que vuelve»."
  learn: "A manejar un padre con hijos sin consultas de más ni filas fantasma."
  workshop: true
---
## Por qué importa

Cada visita lleva una lista de tareas: «cambiar filtro», «medir presión». Las tareas no existen sin su visita. Parece lo más sencillo del modelo y junta tres errores muy comunes: tareas que no se borran, listas que se vuelven a insertar enteras y páginas que cargan la tabla completa.

## Idea central

```java
@Entity
@Table(name = "visits")
class Visit {

    @OneToMany(mappedBy = "visit", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<Task> tasks = new ArrayList<>();

    void add(String text) {
        tasks.add(new Task(this, text, tasks.size()));
    }

    void remove(UUID taskId) {
        tasks.removeIf(task -> task.getId().equals(taskId));
    }
}
```

**Dos opciones que se confunden:**

- **`cascade`**: lo que le haces al padre se lo haces a los hijos. Guardas la visita y se guardan sus tareas; la borras y se borran.
- **`orphanRemoval`**: un hijo que **sale de la lista** se borra de la tabla.

Sin la segunda, quitar una tarea de la lista no ejecuta **nada**. La columna que las une está en `Task`, y la tarea sigue diciendo que es de esa visita. En memoria ya no está, así que la respuesta es correcta; al volver a cargar, reaparece. No da error ni aviso.

Las dos son solo para hijos que **no existen sin su padre**. Nunca para el técnico de la visita.

**Un método para añadir, que una los dos lados.** `add` mete la tarea en la lista y le dice quién es su padre. Si quien lo usa tiene que acordarse de las dos cosas, un día se olvidará de una.

**No sustituyas la lista.** `this.tasks = newTasks` desconecta la que Hibernate vigila y, con `orphanRemoval`, da un error. Modifica la que hay: quita lo que sobra y añade lo que falta.

**Si varios objetos se comparan,** `equals` usa el `id`, no los campos. Con los campos, un cambio de texto haría que `tasks.contains(task)` dijera que no.

**Listar padres con hijos, por páginas.** Una visita con cuatro tareas son cuatro filas, y «las 20 primeras filas» no son 20 visitas. Por eso un `join fetch` de una lista y una página se llevan mal, y el resultado depende de la versión:

- **Hasta Hibernate 7.3, que incluye todo Spring Boot 3:** trae **todas** las visitas y recorta en Java. El resultado es correcto y solo avisa en el log: `firstResult/maxResults specified with collection fetch; applying in memory`.
- **Desde Hibernate 7.4, la de este módulo:** limita las visitas en una subconsulta y después une las tareas. Si ordenas por un campo de las tareas, sigue recortando en memoria.

Lo que funciona en cualquier versión son **dos consultas**: primero la página de padres, después los hijos de esos padres.

```java
List<Visit> page = visits.findByStatusOrderByStartsAt(PLANNED, Limit.of(20));
visits.fetchTasks(page);

@Query("select distinct v from Visit v left join fetch v.tasks where v in :page")
List<Visit> fetchTasks(Collection<Visit> page);
```

La segunda devuelve las mismas visitas, ya con las tareas puestas, si va **en la misma transacción**. Otra forma es pedirle a Hibernate que cargue las colecciones por grupos, con `@BatchSize(size = 50)` en la lista: aparece una consulta cada 50 visitas, en vez de una por visita.

Ese `in` busca por la clave foránea. PostgreSQL no crea un índice en ella por su cuenta: si no lo hay, cada página recorre la tabla de tareas.

**¿Y si son muchos con muchos?** Técnicos y cursos, con la fecha en que los hicieron. No uses `@ManyToMany`: la fecha no cabe. Haz una entidad `Attendance` con sus dos `@ManyToOne`.

## Error típico

Poner `cascade = ALL` en las dos direcciones «por si acaso». En el hijo, borrar una tarea borraría la visita, y con ella las demás tareas.

Cuando una lista va lenta, las IA proponen añadir `join fetch` a la consulta con `Pageable`, sin mirar la versión. En un proyecto con Spring Boot 3 va más rápido con 50 filas de prueba, y en producción llena la memoria. Busca `applying in memory` en el log. Para que sea un error y no un aviso: `spring.jpa.properties.hibernate.query.fail_on_pagination_over_collection_fetch=true`.

## Fuentes

- [Hibernate: Entities](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Entities.adoc)
- [Hibernate: Tuning](https://github.com/hibernate/hibernate-orm/blob/7.4/documentation/src/main/asciidoc/introduction/Tuning.adoc)
