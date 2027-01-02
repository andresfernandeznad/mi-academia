---
id: revisar-cambios
title: "Revisar un cambio que no has escrito"
minutes: 9
sources:
  - https://google.github.io/eng-practices/review/reviewer/looking-for.html
  - https://docs.github.com/en/copilot/tutorials/review-ai-generated-code
  - https://code.claude.com/docs/en/best-practices
---
## Por qué importa

El código de una IA suele estar bien presentado: buenos nombres, comentarios, formato impecable. Esas señales te ayudaban a detectar un trabajo descuidado. Aquí no dicen nada sobre si es correcto, y lo que fusiones llevará tu nombre.

## Idea central

Lee en este orden, de lo que invalida todo el cambio a los detalles:

1. **Alcance.** Mira la lista de ficheros. ¿Hay alguno que no esperabas?
2. **Tests.** ¿Se ha borrado, desactivado o aflojado alguno? ¿Fallarían si el código estuviera mal?
3. **Diseño.** ¿Está en el sitio correcto? ¿Duplica algo que ya existía?
4. **Lógica.** Recorre un caso normal, un límite y un error. Compáralo con la especificación, no con el resumen del agente.
5. **Riesgos.** Permisos, datos personales, SQL, migraciones, dependencias nuevas.
6. **Lo que falta.** Un diff no enseña el caso que nadie ha tratado.

Al terminar, explica el cambio **con tus palabras**. Si no puedes, no está revisado: pregunta, pide que lo simplifique o divídelo.

Un **segundo agente** ayuda si empieza en una sesión limpia, sin haber visto cómo se escribió. Dale la especificación y pídele solo fallos que afecten al resultado. Quien busca problemas siempre encuentra alguno, así que no apliques todas sus sugerencias sin pensar. Es un filtro previo, no quien aprueba.

Si el cambio es de otra persona, empieza por **leer el encargo** y pregunta antes de suponer.

El esfuerzo va con el riesgo: un texto de la interfaz se mira por encima; un cambio en los permisos se lee línea a línea.

## Error típico

Aprobar porque los tests pasan y el diff «tiene buena pinta». Cuanto más grande es, más fácil resulta. Si no puedes revisarlo bien, el fallo está en el tamaño.

Lo que las IA dejan pasar con más frecuencia no es la sintaxis: es el `catch` que registra el error y sigue, la función que ya existía con otro nombre y la comprobación de permisos que falta en el endpoint nuevo.

## Fuentes

- [Google Engineering Practices: What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html)
- [GitHub Docs: Review AI-generated code](https://docs.github.com/en/copilot/tutorials/review-ai-generated-code)
- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
