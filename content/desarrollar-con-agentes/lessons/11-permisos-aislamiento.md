---
id: permisos-aislamiento
title: "Permisos y aislamiento"
minutes: 9
sources:
  - https://code.claude.com/docs/en/permissions
  - https://code.claude.com/docs/en/sandboxing
  - https://code.claude.com/docs/en/best-practices
---
## Por qué importa

Un agente en tu terminal actúa con **tu usuario**. Si tú puedes borrar la base de datos de pruebas o publicar en `main`, él también. La pregunta no es si se equivocará, sino hasta dónde puede llegar cuando lo haga.

## Idea central

Hay tres barreras distintas, y se complementan:

| Barrera | Qué hace | Qué no hace |
| --- | --- | --- |
| **Permisos** | Deciden si una acción se ejecuta, se pregunta o se bloquea | No ven lo que hace por dentro un script permitido |
| **Sandbox** | Limita desde el sistema operativo dónde escribe y a qué se conecta un comando | No cubre todas las herramientas |
| **Contenedor o máquina virtual** | Separa el proceso entero de tu equipo | No protege lo que metas dentro, como un token |

En Claude Code las reglas se evalúan en este orden: **denegar, preguntar, permitir**. Gana la primera que coincide, aunque otra sea más específica. Y comparan el **texto** del comando: denegar `curl` no impide que un script de Python abra la misma web. Su propia documentación avisa de que el sandbox de Bash tampoco es una frontera de seguridad frente a un repositorio malicioso. Además, viene desactivado y en Windows solo funciona dentro de WSL2.

Por eso la mejor protección es **no darle lo que no necesita**:

- credenciales de desarrollo, nunca de producción;
- un token limitado a un repositorio;
- `main` protegida en el servidor;
- lo irreversible (desplegar, borrar, enviar correos) siempre con tu aprobación.

**Lo que lee sale de tu ordenador.** El código y los datos que abre el agente llegan a quien da el servicio. En un trabajo, pregunta antes qué herramientas están permitidas, con qué cuenta y qué no se puede enviar: datos de clientes, claves o código de terceros. Una cuenta personal no tiene las mismas condiciones que la de la empresa. Si nadie lo ha decidido, pregúntalo por escrito y trabaja mientras con datos inventados.

## Error típico

Aprobar cada comando a mano y creer que eso es control. A la décima pregunta ya no lees. Es mejor permitir lo rutinario y seguro, como los tests, y que solo pregunte por lo que importa.

El extremo contrario es saltarse todos los permisos en tu equipo «porque va más rápido». Eso solo tiene sentido en un contenedor desechable. Y si un permiso le estorba, una IA puede proponer **ampliarlo**: léelo como un cambio de seguridad, no como un trámite.

## Fuentes

- [Claude Code: Permissions](https://code.claude.com/docs/en/permissions)
- [Claude Code: Bash sandboxing](https://code.claude.com/docs/en/sandboxing)
- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
