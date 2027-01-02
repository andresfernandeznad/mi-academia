---
id: diagnosticar-una-lentitud
title: "Diagnosticar una lentitud"
minutes: 10
sources:
  - https://sre.google/sre-book/effective-troubleshooting/
  - https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing
---
## Por qué importa

«Va lento» es el aviso más frecuente y el que más tiempo hace perder, porque invita a adivinar: «será la base de datos», «pondré una caché». Hay un método, y casi siempre llega antes.

## Idea central

**1. Convierte la queja en un dato.** ¿Qué acción? ¿Desde cuándo? ¿A todo el mundo? ¿Cuánto es «lento»? Mira el p95 de esa ruta y la hora en que cambió. ¿Qué pasó a esa hora: un despliegue, más gente, otro programa?

**2. ¿Trabaja o espera?** Es la pregunta que parte el problema en dos.

| CPU | Qué suele ser | Dónde mirar |
| --- | --- | --- |
| Alta | Calcula de más, o la memoria está casi llena y el recolector no para | Perfil, tiempo de recolección |
| Baja, y aun así lento | **Espera** algo: una consulta, otro servicio, un turno | Trazas, pool de conexiones, volcado de hilos |

La segunda es mucho más común en una aplicación web.

**3. Abre una traza lenta** y busca el hueco (lección 21). Abre también una **rápida** de la misma ruta: la diferencia es la pista.

**4. Mira las colas.** Un programa tiene un número fijo de turnos: hilos, conexiones. Cuando se ocupan todos, los demás esperan, aunque lo que pidan sea rapidísimo. Se reconoce porque **de golpe va lento todo**, también lo que no tiene relación con lo averiado.

Las cuentas son sencillas: *ocupados = llegadas por segundo × segundos que dura cada uno*. Con un pool de 10 conexiones y 50 ms en cada una, caben 200 peticiones por segundo. Si algo hace que cada una se retenga 2 segundos, caben 5. El pool no es pequeño: **alguien lo retiene demasiado**. Busca qué se hace mientras se tiene la conexión.

**5. Una hipótesis cada vez, y una prueba que la pueda tumbar.** «Si es la llamada a asientos, al contestar esta rápido el p95 baja». Provócalo en tu ordenador con carga, cambia una cosa y vuelve a medir **con la misma carga**.

**6. Guarda el antes y el después.** Con las mismas condiciones y en la misma tabla. «Ahora va mejor» no es un resultado.

**Los sospechosos habituales:** la misma consulta repetida por cada fila; una consulta sin índice o que trae cien mil filas; una llamada a otro programa sin plazo; hacer esa llamada con algo ocupado; y una caché que esconde el problema hasta el lunes, cuando está vacía.

## Error típico

Subir el pool de 10 a 200. Mejora un rato, y la base de datos, que tiene pocas CPU, se ahoga con doscientas consultas a la vez. Has movido la cola a un sitio peor.

Una IA propone soluciones en cuanto lee «lento»: caché, hilos virtuales, réplicas. Pregúntale qué medida confirmaría cada una. Si no hay ninguna, es una apuesta.

## Fuentes

- [Google SRE: encontrar la causa](https://sre.google/sre-book/effective-troubleshooting/)
- [HikariCP: el tamaño del pool](https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing)
