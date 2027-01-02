---
id: tareas-de-varias-sesiones
title: "Una tarea que dura varios días"
minutes: 6
sources:
  - https://code.claude.com/docs/en/context-window
  - https://code.claude.com/docs/en/best-practices
---
## Por qué importa

El lunes decidiste con el agente no usar la caché, y por qué. El miércoles, en otra sesión, la propone como si fuera una gran idea. Lo que no se escribió no ha pasado.

## Idea central

Una tarea larga vive en tres sitios, y solo uno es fiable:

- **La conversación** se resume cuando se llena, y en el resumen se pierden detalles.
- **Tu memoria** aguanta hasta el viernes.
- **Un fichero en la rama** lo leen la próxima sesión, tu compañera y tú dentro de un mes.

Basta con una página. Pide al agente que la escriba y **corrígela tú**:

```markdown
# Estado: pagos con Bizum

Hecho: el modelo y la migración (a1f3c2). El proveedor de pruebas responde.
Siguiente: la pantalla de confirmación. Empieza por PagoController.
Decidido: sin reintento automático. El proveedor cobra dos veces si se repite.
Descartado: guardar el estado en la sesión. Se pierde al reiniciar.
Comprobar: mvn test -Dtest=PagoTest
Dudas: ¿qué pasa si se cancela a mitad? Preguntado a Marta.
```

Las dos líneas que más valen son **Decidido** y **Descartado**, con su motivo. El resto se puede sacar del código.

**¿Continuar la sesión o empezar otra?** Continúa si es el mismo paso y acabas de dejarlo (en Claude Code, `claude --continue`). Empieza otra, con ese fichero, si han pasado días, si cambias de paso o si la conversación está llena de intentos fallidos.

Termina cada día en un punto que funcione: tests en verde, commit y estado actualizado. Diez minutos hoy ahorran una hora mañana.

El mismo fichero sirve para **pasar la tarea a otra persona**. La prueba es sencilla: abre una sesión nueva, dale solo ese fichero y pregúntale cuál es el siguiente paso. Si acierta, también acertará ella.

Al acabar, pasa lo permanente a donde le toca, como `AGENTS.md` o el registro de decisiones, y **borra el fichero** antes de entregar. Un estado viejo confunde más que ayuda.

## Error típico

Un fichero de estado que cuenta todo lo que se hizo, en orden, como un diario. Nadie lo lee, y el agente gasta contexto en él. Escribe lo que hace falta para **seguir**.

Las IA anotan como «hecho» lo que han escrito, aunque no lo hayan probado. Exige que cada «hecho» lleve un commit o un comando que lo demuestre.

## Fuentes

- [Claude Code: la ventana de contexto](https://code.claude.com/docs/en/context-window)
- [Claude Code: buenas prácticas](https://code.claude.com/docs/en/best-practices)
