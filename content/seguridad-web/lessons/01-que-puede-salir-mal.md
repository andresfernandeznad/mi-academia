---
id: que-puede-salir-mal
title: "Pensar en qué puede salir mal"
minutes: 8
sources:
  - https://top10.owasp.org/2025/
  - https://api-security.owasp.org/editions/2023/en/0x11-t10/
  - https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
---
## Por qué importa

La agenda de visitas solo se usaba en la oficina. Ahora los técnicos la abren desde el móvil, así que está en internet. El mismo día empiezan a llegar peticiones que no ha hecho ninguna persona del equipo: programas que prueban direcciones y contraseñas, sin saber ni quién eres.

## Idea central

**Lo que llega de fuera no es de fiar.** Una pantalla que esconde un botón no protege nada: cualquiera puede enviar la petición con `curl`. Todo lo que importa se comprueba en el servidor, cada vez.

Dos palabras que se confunden siempre:

- **Autenticación:** quién eres. Entrar con una contraseña.
- **Autorización:** qué puedes hacer. Ver esta visita, y no aquella.

La mayoría de los fallos graves son de la segunda: la persona ha entrado bien y pide algo que no le toca.

Antes de programar, dedica quince minutos a cuatro preguntas:

| Pregunta | En la agenda |
| --- | --- |
| ¿Qué tenemos que valga algo? | Direcciones y teléfonos de clientes, y quién estará fuera de casa y cuándo |
| ¿Quién puede querer llegar? | Alguien que busca datos al azar, un exempleado, un técnico curioso |
| ¿Por dónde entraría? | La pantalla de entrada, una dirección adivinada, una copia de seguridad |
| ¿Qué hacemos con cada caso? | Evitarlo, notarlo pronto o aceptarlo por escrito |

Eso es un **modelo de amenazas**. No hace falta más que una tabla y revisarla cuando cambia algo.

Para no depender de tu imaginación hay dos listas de OWASP, una organización sin ánimo de lucro:

- **OWASP Top 10 (2025):** los riesgos más habituales en aplicaciones web.
- **API Security Top 10 (2023):** lo mismo para APIs.

Juntas, y dicho con nuestras palabras:

| Riesgo | Web | API | Dónde se ve |
| --- | --- | --- | --- |
| Acceder a lo que no te toca, o que otra web actúe por ti | 1 | 1, 3 y 5 | Lecciones 5, 6 y 7 |
| Configuración insegura | 2 | 8 | 4, 5, 8 y 9 |
| Lo que traes de fuera y su integridad | 3 y 8 | 10 | 10 y 15 |
| Criptografía mal usada | 4 | | 2 y 13 |
| Inyección | 5 | | 9 y 10 |
| Que tu servidor llame donde no debe | 1 | 7 | 10 |
| Diseño inseguro | 6 | 6 | Esta |
| Entrada y sesión | 7 | 2 | 2, 3, 11, 12 y 13 |
| No enterarse | 9 | | 15 |
| Fallar mal: ante un error, dejar pasar o contar de más | 10 | | 5 |
| Peticiones sin límite | | 4 | 10, 11 y el módulo 1.1 |
| APIs antiguas que nadie recuerda | | 9 | 5: lo no previsto, cerrado |

Dos de la lista de APIs necesitan una frase. **Abusar de un proceso normal** (la 6): un programa pide las cien citas de la semana, una a una y sin saltarse nada. **Fiarse de otra API** (la 10): lo que responde el servicio de mapas también viene de fuera, así que se comprueba.

Son una lista de repaso, no un examen: cumplirlas no te hace seguro.

Tres principios resuelven muchas dudas: **mínimo permiso** (cada uno, lo que necesita), **cerrado por defecto** (lo que nadie ha decidido está prohibido) y **varias capas** (si falla una, queda otra).

## Error típico

Creer que nadie se va a fijar en ti porque eres pequeño. Los programas que recorren internet no eligen: prueban todo.

Una IA hace lo que le pides. Si pides «una pantalla para ver visitas», la tendrás, y probablemente cualquiera podrá ver las de todos: no es un fallo para ella, porque no lo habías dicho. Las reglas de quién puede qué van **en el encargo**.

## Fuentes

- [OWASP Top 10:2025](https://top10.owasp.org/2025/)
- [OWASP API Security Top 10](https://api-security.owasp.org/editions/2023/en/0x11-t10/)
- [OWASP: modelo de amenazas](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
