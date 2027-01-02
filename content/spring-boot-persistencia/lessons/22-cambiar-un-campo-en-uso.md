---
id: cambiar-un-campo-en-uso
title: "Cambiar una columna sin parar el servicio"
minutes: 10
sources:
  - https://docs.spring.io/spring-boot/how-to/data-initialization.html
  - https://www.postgresql.org/docs/18/sql-altertable.html
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «El proveedor deja de ser un texto». Solo la primera fase; las demás las escribes en el diagnóstico."
  learn: "A cambiar el modelo de una aplicación en marcha sin parar ni perder la vuelta atrás."
  workshop: true
---
## Por qué importa

La duración de cada visita se guardó como texto: «1h 30», «90 min», «hora y media». Ahora hay que sumarla. Cambiar la columna es una migración de tres líneas. El problema es que, durante el despliegue, **la versión anterior de la aplicación sigue funcionando** y todavía lee el texto.

## Idea central

**Por qué conviven.** Al desplegar se arranca la copia nueva, se espera a que responda y se apaga la vieja. Durante ese rato hay dos versiones del código y **una sola base de datos**, ya migrada por la nueva. Y si algo va mal, se vuelve a la versión vieja, con el esquema nuevo.

De ahí sale la regla: **cada migración tiene que funcionar con el código de ahora y con el de antes.** Renombrar o borrar una columna en uso la incumple siempre.

**Ampliar primero, recortar al final.** Cambiar `duration` (texto) por `duration_minutes` (número), en cuatro despliegues:

| Despliegue | Migración | La aplicación |
| --- | --- | --- |
| 1. Ampliar | Añade `duration_minutes`, sin obligar, y rellena lo que hay | **Escribe en las dos.** Lee la antigua |
| 2. Cambiar | Rellena lo que quede y exige `NOT NULL` | Lee la nueva. Sigue escribiendo la antigua |
| 3. Soltar | Si `duration` era obligatoria, deja de serlo | Ya no menciona `duration` en ningún sitio |
| 4. Recortar | Borra `duration` | Sin cambios |

Dejar de usar la columna y borrarla no caben en el mismo despliegue: al aplicar la migración, la versión anterior sigue en marcha y todavía la escribe.

Entre uno y otro se espera a estar seguros: horas o semanas. Cada uno se puede deshacer volviendo al código anterior, porque lo que ese código necesita sigue ahí.

**La entidad en el primer despliegue:**

```java
@Column(name = "duration")
private String durationText;

@Column(name = "duration_minutes")
private Integer durationMinutes;

void setDuration(Duration value) {
    durationMinutes = Math.toIntExact(value.toMinutes());
    durationText = durationMinutes + " min";
}
```

Un solo método escribe las dos. Si fueran dos `set`, alguien llamaría solo a uno.

**El detalle que más se escapa:** mientras conviven, la versión vieja **crea filas sin la columna nueva**. El relleno de la migración 1 ya pasó y no las ve. Consecuencias:

- En el primer despliegue, la columna nueva tiene que admitir nulos, y el código, soportar que lo sea.
- El relleno se **repite** en el segundo, antes del `NOT NULL`, cuando ya no queda ninguna copia vieja.

**Rellenar es traducir, y los datos reales no están limpios.** Antes de escribir el `UPDATE`, mira qué hay:

```sql
SELECT duration, count(*) FROM visits GROUP BY duration ORDER BY count(*) DESC;
```

Cuenta después cuántas se han quedado sin traducir. Lo que no se entienda no se inventa: se deja nulo y se pregunta.

**El contrato es otra cosa.** Que la tabla cambie no obliga a cambiar el JSON. Si quien llama recibía `duration` como texto, lo sigue recibiendo, y el campo nuevo se **añade**. Quitar un campo del JSON necesita su propio plan, con otros plazos: depende de quien lo usa.

**Pruébalo con datos.** Una migración que pasa sobre una base vacía no ha demostrado nada. El test útil crea el esquema **hasta la versión anterior**, mete filas con los casos raros, aplica el resto y mira el resultado:

```java
var before = Flyway.configure().dataSource(db).target("6").load();
before.migrate();
// insert here the strange rows: "1h 30", "  90 MIN ", null
Flyway.configure().dataSource(db).load().migrate();
```

La tabla es grande y está en uso: los bloqueos y el relleno por lotes son los de [Migrar una tabla grande sin parar](https://andresfernandeznad.github.io/mi-academia/m/bases-de-datos/migrar-en-uso).

## Error típico

Hacerlo todo en un despliegue «porque son dos minutos»: la migración renombra, la entidad cambia el nombre y los tests pasan. Durante esos dos minutos, todas las peticiones que atiende la versión vieja fallan. Y no hay vuelta atrás: la versión anterior ya no arranca con ese esquema.

Las IA entregan justo eso, porque ven el repositorio y no el despliegue. Dilo en el encargo: «la versión anterior sigue en marcha mientras se despliega».

## Fuentes

- [Spring Boot: Database Initialization](https://docs.spring.io/spring-boot/how-to/data-initialization.html)
- [PostgreSQL: ALTER TABLE](https://www.postgresql.org/docs/18/sql-altertable.html)
