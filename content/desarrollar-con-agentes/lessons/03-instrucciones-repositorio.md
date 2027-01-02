---
id: instrucciones-repositorio
title: "AGENTS.md: instrucciones del repositorio"
minutes: 8
sources:
  - https://agents.md/
  - https://code.claude.com/docs/en/memory
---
## Por qué importa

Cada sesión empieza sin recordar que en este proyecto las fechas llegan en UTC y que `mvn test` necesita el JDK 25. Si lo repites en cada encargo, un día se te olvidará.

## Idea central

Un fichero de instrucciones en la raíz se carga al empezar. **AGENTS.md** es el formato abierto que leen muchas herramientas, entre ellas Codex, Cursor y el agente de Copilot. Claude Code usa **CLAUDE.md** y lee `AGENTS.md` solo si no hay ningún `CLAUDE.md` en esa carpeta **ni en las superiores**. Si lo hay, crea al lado un `CLAUDE.md` con una línea, `@AGENTS.md`, y compruébalo con `/memory`. Es Markdown normal, sin campos obligatorios.

```markdown
# Comandos
- Tests: `mvn test`
- Una sola clase: `mvn test -Dtest=PriorityTest`

# Reglas
- Una línea inválida nunca detiene la importación.
- No añadas dependencias sin preguntar.

# Trampas
- `Report.render` tiene un formato exacto: mira `ReportTest`.
```

Qué incluir: los comandos para comprobar el trabajo, las decisiones que no se ven en el código, las trampas y lo que hayas corregido **dos veces**. Escribe reglas verificables: «ejecuta `mvn test` antes de terminar», no «prueba bien los cambios».

Qué dejar fuera: lo que se deduce leyendo el código. La documentación de Claude Code recomienda **menos de 200 líneas**, porque un fichero largo se sigue peor.

En un monorepo puede haber un `AGENTS.md` por carpeta. Según el formato, manda **el más cercano** al fichero que se edita, y lo que pides en el chat está por encima de todos.

El fichero es código: se versiona, se revisa y se poda.

## Error típico

Creer que una regla escrita aquí está garantizada. Es **contexto, no configuración**: el modelo suele cumplirla, pero nada le obliga. Lo que no admite excepciones se impone con permisos, hooks o CI.

Si pides a una IA que genere el fichero, suele describir la arquitectura y la lista de carpetas, justo lo que cualquier agente averigua solo. Úsalo como borrador y borra la mayor parte.

## Fuentes

- [AGENTS.md: formato abierto](https://agents.md/)
- [Claude Code: How Claude remembers your project](https://code.claude.com/docs/en/memory)
