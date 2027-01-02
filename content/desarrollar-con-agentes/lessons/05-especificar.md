---
id: especificar
title: "De una idea a una especificación"
minutes: 9
sources:
  - https://code.claude.com/docs/en/best-practices
  - https://learn.chatgpt.com/guides/best-practices
  - https://github.github.com/spec-kit/
---
## Por qué importa

«Que el informe avise de los tickets estancados». ¿Cuántos días son estancado? ¿Cuentan los cerrados? ¿El día 14 entra? El código responderá a todo eso, lo decidas tú o no.

## Idea central

Para un cambio pequeño basta un buen encargo. Cuando hay varias decisiones, escribe antes una **especificación** corta: define **qué** debe pasar, no cómo programarlo. Este ejemplo es de otra función; la de los estancados la decides tú en la práctica.

```markdown
# Posibles duplicados
Objetivo: que soporte vea qué avisos pueden ser la misma avería.

## Criterios
1. Posible duplicado: mismo cliente y mismo asunto, con MENOS de 24 horas entre los dos.
2. Con 24 horas justas, no se marca.
3. En el asunto no cuentan las mayúsculas ni los espacios de los extremos.
4. Solo se marca el segundo. Los dos se conservan.

## Fuera de alcance
- Unir o borrar avisos. Configurar el plazo.
```

Lo valioso son los **criterios comprobables**, los **casos límite** y lo que queda **fuera de alcance**. Cada criterio se convertirá en un test.

El flujo completo:

1. **Aclarar.** Pide al agente que te entreviste sobre lo que no has decidido.
2. **Especificar.** Guarda el resultado en un fichero y corrígelo tú.
3. **Planificar.** Que lea el código y proponga pasos **sin editar**. Muchas herramientas tienen un modo de plan.
4. **Construir** en una sesión limpia, con la especificación como referencia.
5. **Contrastar** el resultado con ella, criterio por criterio.

Herramientas como Spec Kit, de GitHub, convierten este proceso en una secuencia de documentos. La idea funciona igual con un solo fichero Markdown.

Corregir una frase del plan cuesta segundos. Corregir la misma decisión repartida en ocho ficheros, no.

## Error típico

Especificar de más. Un documento de diez páginas para un cambio de veinte líneas cuesta más de revisar que el propio cambio.

Si la especificación la redacta una IA, vigila los requisitos que **tú no pediste**: suelen aparecer opciones de configuración, reintentos o paneles. Suenan profesionales y son alcance añadido. Borra lo que no puedas justificar.

## Fuentes

- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [OpenAI Codex: Best practices](https://learn.chatgpt.com/guides/best-practices)
- [GitHub Spec Kit](https://github.github.com/spec-kit/)
