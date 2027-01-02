---
id: llevar-una-incidencia
title: "Llevar una incidencia"
minutes: 9
sources:
  - https://sre.google/sre-book/managing-incidents/
  - https://sre.google/sre-book/postmortem-culture/
---
## Por qué importa

Viernes, 20:15. No se venden entradas. Seis personas tocan producción a la vez, el jefe pregunta cada dos minutos y el cine no sabe si poner un cartel. Se arregla a las 21:40. Nadie sabe cuál de los seis cambios fue.

## Idea central

Una incidencia se lleva, no se sufre. El orden es este:

**1. Dilo.** Aunque no estés seguro. «Las compras fallan desde las 20:10. Lo estoy mirando». Una falsa alarma cuesta diez minutos.

**2. Una persona coordina.** No tiene que ser quien más sabe. Decide quién toca qué, y **solo esa persona autoriza los cambios**. Si estás solo, sigues teniendo los dos papeles: para un minuto antes de cada cambio.

**3. Corta la hemorragia.** Volver atrás, apagar la función nueva, quitar a quien está averiado. La causa se busca después. Antes de reiniciar nada, guarda las pruebas: trazas, hilos, logs de esa hora.

**4. Apunta mientras pasa.** Una lista con la hora y lo que se ve o se hace. De memoria, mañana será otra historia.

**5. Cuenta cómo va,** cada media hora y aunque no haya novedad. Para quien no es técnico: qué no funciona, a quién afecta, qué puede hacer mientras tanto y cuándo dirás algo más. Sin prometer una hora que no sabes.

**6. Se acaba cuando la métrica vuelve a su sitio,** no cuando alguien dice «creo que ya está».

**Y al día siguiente, el informe** (*postmortem*). Una página:

| Parte | Qué lleva |
| --- | --- |
| Resumen | Qué pasó, cuánto duró y a cuánta gente afectó, con números |
| Cronología | Las horas, desde que empezó, no desde que se vio |
| Causa | Y **con qué pruebas** se sabe |
| Por qué no se vio antes | Qué alerta o qué test faltaba |
| Acciones | Pocas, con nombre y fecha. Al menos una evita que vuelva y otra hace que se vea antes |

**Sin buscar culpables.** «Andrea borró la tabla» no arregla nada: la próxima vez será otra persona. La pregunta es por qué era posible borrarla con una orden. Si la gente teme la bronca, la próxima vez nadie avisará.

**Causa no es lo último que se tocó.** El despliegue encendió la mecha; la gasolina era que no había plazo en una llamada desde hacía un año. Pregunta «¿y eso por qué?» hasta llegar a algo que puedas cambiar.

## Error típico

Acciones como «tener más cuidado» o «revisar mejor». No cambian nada. «Un test con el programa de asientos sin contestar» sí.

Una IA ayuda mucho a ordenar la cronología y a redactar el aviso. Pero rellena los huecos con una causa verosímil. En un informe, cada afirmación lleva su prueba, o dice «no lo sabemos».

## Fuentes

- [Google SRE: gestionar incidencias](https://sre.google/sre-book/managing-incidents/)
- [Google SRE: informes sin culpables](https://sre.google/sre-book/postmortem-culture/)
