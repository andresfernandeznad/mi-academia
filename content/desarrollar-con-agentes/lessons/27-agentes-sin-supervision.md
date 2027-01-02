---
id: agentes-sin-supervision
title: "Agentes que trabajan solos: en la nube y en CI"
minutes: 8
sources:
  - https://code.claude.com/docs/en/headless
  - https://docs.github.com/en/actions/reference/security/secure-use
---
## Por qué importa

Asignas una incidencia desde el móvil y a la vuelta hay un PR esperando. Funciona, y cada vez más equipos trabajan así. También significa que nadie miraba mientras lo hacía.

## Idea central

Hay tres formas de quitarte de en medio:

| Dónde | Para qué | Quién lo ve |
| --- | --- | --- |
| **En la nube** | una tarea cerrada, hasta un PR | tú, al revisar |
| **En CI** | algo repetido: resumir un fallo, una primera revisión | quien abre el PR |
| **En un script tuyo** | una pregunta sobre 50 ficheros | tú |

Lo que cambia es que **no puede preguntarte**. Ante una duda, elige. Por eso se le da solo lo que cumple las tres:

- el criterio de «terminado» lo decide un comando, no una opinión;
- el entorno se prepara solo, con un script, porque su máquina empieza vacía;
- equivocarse cuesta un PR cerrado, no un dato perdido.

Un script tuyo, en Claude Code:

```bash
claude -p "Resume en 5 líneas por qué falla este build" \
  --allowedTools "Read,Grep" --max-turns 10 \
  --output-format json < build.log > resumen.json
```

Cada opción pone un límite: qué puede usar sin preguntar, cuántas vueltas y una salida que otro programa pueda leer. Con `-p` no aparece el diálogo para confiar en la carpeta, y se ejecutan sus hooks: no lo lances en un repositorio que no conoces.

**En CI el riesgo es otro.** El texto de un PR lo escribe cualquiera, y el agente lo lee. Si en el mismo trabajo hay una clave con permiso para escribir, una frase escondida puede usarla. La regla: **quien lee texto ajeno no tiene secretos ni permiso de escritura**. La clave del propio modelo es la excepción, porque sin ella no funciona: que sirva solo para eso y con límite de gasto.

```yaml
permissions:
  contents: read
```

Y si hace falta publicar algo, lo hace otro paso, sin agente, que comprueba lo que va a publicar. GitHub no entrega los secretos a los PR que llegan de un *fork* con `pull_request`; `pull_request_target` sí, y por eso es peligroso usarlo para ejecutar código del PR.

**Cuesta dinero o cuota aunque nadie mire.** Pon un límite de vueltas y de gasto, evita que se dispare en cada push y mira el consumo la primera semana. Para clasificar o resumir basta un modelo pequeño; guarda el grande para lo que de verdad se le resiste. Si nadie lee sus comentarios, apágalo.

## Error típico

Mandar a la nube lo que no tienes claro, «a ver qué hace». Vuelve un PR grande y razonable que resuelve otro problema, y revisarlo cuesta más que pensarlo.

Otro: dejar que su revisión **apruebe**. Puede comentar; la decisión de fusionar es de una persona y de las comprobaciones obligatorias.

## Fuentes

- [Claude Code: sin interfaz](https://code.claude.com/docs/en/headless)
- [GitHub: uso seguro de Actions](https://docs.github.com/en/actions/reference/security/secure-use)
