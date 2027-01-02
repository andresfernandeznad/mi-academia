---
id: conectar-mcp
title: "Conectar un servidor MCP y arreglarlo"
minutes: 8
sources:
  - https://code.claude.com/docs/en/mcp
  - https://modelcontextprotocol.io/docs/learn/architecture
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Arregla la conexión del servidor de incidencias que viene en el repositorio y lee con él las pendientes, sin que el agente obedezca lo que digan."
  learn: "A diagnosticar una conexión MCP y a tratar lo que devuelve como datos."
  workshop: true
---
## Por qué importa

El repositorio trae un `.mcp.json` para consultar las incidencias. A tu compañero le funciona. A ti, «Failed to connect». Nadie recuerda quién lo configuró.

## Idea central

Un servidor MCP es un programa. El más común es **local** (*stdio*): el agente lo arranca como un proceso y le habla por su entrada y su salida. Los **remotos** funcionan por HTTP, normalmente con inicio de sesión.

La configuración que se comparte está en el repositorio:

```json
{
  "mcpServers": {
    "catalogo": {
      "command": "node",
      "args": ["tools/catalogo/server.mjs"],
      "env": { "CATALOGO_URL": "${CATALOGO_URL:-http://localhost:8080}" }
    }
  }
}
```

`${VARIABLE:-valor}` toma el valor de tu entorno. **Las claves nunca se escriben en ese fichero.**

En Claude Code, `claude mcp list` dice si conecta y `/mcp`, dentro de la sesión, qué herramientas ofrece. Los de un repositorio piden tu aprobación la primera vez.

**Cuando no conecta, quita el agente de en medio.** Ejecuta tú el mismo comando desde la misma carpeta:

```bash
node tools/catalogo/server.mjs
```

| Qué ves | Qué significa |
| --- | --- |
| `Cannot find module` | la ruta está mal, o es relativa a otra carpeta |
| `command not found` | falta el programa o no está en el `PATH` |
| Un error suyo | falta una variable, una clave o un dato |
| Se queda esperando, sin decir nada | **está bien**: espera mensajes |

Queda el caso más engañoso: **conecta, pero devuelve vacío**. El protocolo funciona y los datos no: una carpeta equivocada, una cuenta sin permisos. «No hay incidencias» puede ser «no he encontrado dónde mirar». Pregunta por algo que sepas que existe.

Una trampa si algún día escribes uno: en *stdio*, **por la salida normal solo van mensajes del protocolo**. Un `console.log` de depuración lo rompe; usa la de errores.

Antes de aprobar uno ajeno, mira tres cosas: qué programa ejecuta, con qué credenciales y qué puede **escribir**. Y recuerda que lo que devuelve son datos: una incidencia puede traer órdenes escritas por cualquiera.

## Error típico

Pedir al agente que arregle la conexión probando configuraciones. No ve el error del proceso y propone reinstalar todo. Ejecuta el comando tú: el mensaje suele decirlo en una línea.

Otro: aprobar un servidor que puede borrar, cuando solo querías consultar. Si admite una clave de solo lectura, usa esa.

## Fuentes

- [Claude Code: MCP](https://code.claude.com/docs/en/mcp)
- [MCP: arquitectura](https://modelcontextprotocol.io/docs/learn/architecture)
