---
id: datos-personales
title: "Datos personales: qué guardar y cuánto tiempo"
minutes: 9
sources:
  - https://www.aepd.es/derechos-y-deberes/cumple-tus-deberes/principios
  - https://www.aepd.es/guias/guia-privacidad-desde-diseno.pdf
  - https://www.aepd.es/guias/guia-brechas-seguridad.pdf
---
## Por qué importa

La agenda guarda desde hace nueve años el teléfono, la dirección y notas como «no está por las mañanas, vive sola». Nadie las usa. Si mañana hay una filtración, todo eso sale a la luz y hay que explicar por qué seguía ahí. Lo que no guardas no te lo pueden robar.

## Idea central

**Dato personal** es cualquier información sobre una persona identificada o que se pueda identificar. El nombre, claro, pero también un teléfono, una dirección, una IP o una nota libre. En Europa manda el **RGPD**. No eres el abogado, pero varias de sus reglas se deciden en el código:

| Principio | Qué significa al programar |
| --- | --- |
| Finalidad | Cada dato tiene un para qué. «Por si acaso» no lo es |
| Minimización | No pidas la fecha de nacimiento para arreglar un router |
| Plazo de conservación | Cada dato tiene **fecha de caducidad**, y algo la aplica |
| Seguridad | Quién lo ve, cómo viaja y dónde se copia |

El plazo lo decide el negocio con quien lleve lo legal, porque algunas leyes **obligan** a guardar, como las facturas. Tu parte es hacer la pregunta y que se cumpla solo, no cuando alguien se acuerde.

**Borrar o anonimizar.** Para contar averías por pueblo no necesitas el teléfono. Puedes vaciar lo personal y conservar lo demás. Anónimo de verdad es que **nadie** pueda volver a la persona: cambiar el nombre por un código, con una tabla que los une, es *seudonimizar*, y siguen siendo datos personales.

**El problema son las copias.** Piensa dónde más está ese teléfono:

- en otras tablas, colas y cachés;
- en textos libres, que nadie mira;
- en el log, porque alguien registró la petición entera;
- en la hoja de cálculo que se exportó en marzo;
- en los entornos de prueba, llenos con una copia de producción;
- en las copias de seguridad. Ahí no se suele borrar fila a fila: se dejan caducar y, si restauras una, vuelves a aplicar los borrados.

**Las personas pueden pedir** sus datos, corregirlos o que los borres. Borrar tiene excepciones, como lo que otra ley te obliga a conservar. Si no sabes en qué tablas está alguien, no puedes cumplir.

**Si hay una filtración** con riesgo para las personas, quien es responsable tiene, como norma general, **72 horas** para avisar a la autoridad: en España, la AEPD. Cuentan desde que se tiene constancia de la brecha, no desde que se entiende del todo. Tu parte es avisar dentro de la empresa en cuanto lo sospeches y no borrar las pruebas.

## Error típico

El borrado lógico: `deleted = true` y nada más. En pantalla desaparece y en la base de datos sigue todo. Sirve para deshacer un error durante unos días, no para cumplir un plazo.

Si pides a una IA «borra los datos antiguos», hará un `UPDATE` de la tabla que le has enseñado. De las copias no sabe nada. Dale la lista o pídele que busque un valor concreto en **todas** las tablas.

Y no pegues datos reales en una IA para que te ayude: eso también es una copia.

## Fuentes

- [AEPD: principios](https://www.aepd.es/derechos-y-deberes/cumple-tus-deberes/principios)
- [AEPD: guía de privacidad desde el diseño](https://www.aepd.es/guias/guia-privacidad-desde-diseno.pdf)
- [AEPD: guía de brechas](https://www.aepd.es/guias/guia-brechas-seguridad.pdf)
