---
id: vigilar
title: "Dependencias, secretos y registro"
minutes: 9
sources:
  - https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/
  - https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  - https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository
outside:
  open: "Una terminal en la carpeta «backend» de tu proyecto y la página de tu repositorio en GitHub."
  how: "Ejecuta «mvn dependency:tree» y busca algo que no sabías que usabas. En GitHub, activa los avisos de Dependabot desde la configuración de seguridad."
  learn: "A saber qué código de otras personas ejecutas y a enterarte cuando tenga un fallo."
---
## Por qué importa

Has escrito 4.000 líneas con cuidado y te apoyas en 300.000 de otras personas. El viernes se publica un fallo grave en una de esas bibliotecas; el sábado ya hay programas buscándolo. ¿Cuánto tardas en saber si la usas?

## Idea central

La seguridad no se termina al publicar. Hay tres cosas que vigilar.

**1. Lo que traes de fuera.**

```bash
mvn dependency:tree     # qué usas de verdad, también lo que arrastra otra
```

- Activa los avisos de **Dependabot** en GitHub: gratis, y te dicen qué versión lo arregla.
- Actualiza **a menudo y poco**. Ir tres años por detrás convierte un parche urgente en un proyecto.
- No todo aviso te afecta. Pregunta: ¿uso esa parte?, ¿llega ahí algo de fuera? Apunta la respuesta y sigue.
- Antes de añadir una, mira si existe de verdad, quién la mantiene y si te ahorra más que veinte líneas.

**2. Los secretos.** Ya sabes que no van en Git. GitHub puede buscarlos y frenar el *push*. Si uno se escapa, **se cambia**: borrar el commit no basta. Da a cada uno lo mínimo: la aplicación no necesita un usuario de base de datos que pueda borrar tablas.

**3. Lo que pasa.** Sin registro, tras un susto solo puedes suponer.

| Apunta | No apuntes nunca |
| --- | --- |
| Entradas y fallos, con la cuenta | La contraseña, ni la que estaba mal |
| Permisos denegados | La cookie de sesión ni un token |
| Altas, bajas y cambios de rol, con quién los hizo | Peticiones enteras |
| Borrados y exportaciones | Teléfonos, direcciones y notas |

¿Por qué ni la mal escrita? Porque suele ser la buena con una letra cambiada, o la de otro sitio.

Un registro que nadie mira es un archivo. Elige **dos o tres avisos** que merezcan despertar a alguien, como muchos fallos de entrada seguidos. Y guárdalo en otro sitio: quien entra en el servidor borra sus huellas.

Lo que escribe la gente puede llevar saltos de línea y fingir una entrada que no existe. El registro estructurado, en JSON, lo evita.

**Cuando pase algo,** en este orden: corta el acceso, **conserva** los registros, cambia los secretos, averigua qué se ha visto y avisa a quien toque. Tenerlo escrito antes vale más que cualquier herramienta.

## Error típico

Registrar «para depurar» el cuerpo de cada petición. Un mes después, el log tiene más datos personales que la base de datos, y lo puede leer más gente.

Una IA puede inventarse una dependencia o proponer una abandonada. Hay quien registra esos nombres inventados con código malicioso dentro. Compruébalas en Maven Central o npm **antes** de instalarlas.

## Fuentes

- [OWASP A03: cadena de suministro](https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/)
- [OWASP: registro](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [GitHub: proteger un repositorio](https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository)
