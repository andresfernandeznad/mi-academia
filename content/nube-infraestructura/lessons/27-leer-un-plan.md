---
id: leer-un-plan
title: "Leer un plan antes de decir que sí"
minutes: 8
sources:
  - https://opentofu.org/docs/cli/commands/plan/
  - https://opentofu.org/docs/language/resources/behavior/
---
## Por qué importa

Un cambio de una línea: el nombre de la base de datos, que tenía una errata. El plan decía «1 to add, 1 to destroy». Alguien leyó «un cambio» y aceptó. La base nueva se llamaba bien y estaba vacía.

## Idea central

Cada recurso lleva una marca delante. Aprende a reaccionar a cada una:

| Marca | Significa | Tu reacción |
| --- | --- | --- |
| `+` | Crear | ¿Es lo que esperaba? |
| `~` | Cambiar sin destruir | Leer qué atributo |
| `-` | **Destruir** | ¿Por qué? ¿Tiene datos? |
| `-/+` | **Destruir y volver a crear** | Parar. Leer hasta entenderlo |
| `+/-` | Crear el nuevo y luego destruir el viejo | Lo mismo |
| `<=` | Consultar | Nada |

La línea que explica el motivo está marcada:

```text
# aws_db_instance.recipes must be replaced
-/+ resource "aws_db_instance" "recipes" {
      ~ identifier = "recepis" -> "recipes"
      ~ db_name    = "cook" -> "recipes" # forces replacement
```

**`forces replacement`** nombra al culpable. Hay atributos que la nube no sabe cambiar en marcha, y la única manera es empezar de cero. En otros recursos sí se puede, y la documentación de cada uno lo dice.

**Cómo se lee uno largo,** en este orden:

1. La última línea: `Plan: 2 to add, 3 to change, 1 to destroy`. Si destruye algo y no lo esperabas, ya no hace falta seguir.
2. Cada `destroy` y cada `replaced`. ¿Guarda datos? ¿Alguien depende de su dirección?
3. Permisos y reglas de red: ¿algún asterisco nuevo, algún `0.0.0.0/0`?
4. Lo que **no** has tocado y aparece. Es deriva, o una actualización del proveedor.

**`(known after apply)`** es un valor que aún no se sabe. Si aparece en algo que se usa en muchos sitios, arrastra cambios detrás.

**Aplica el plan que leíste.** Entre leer y aplicar pueden cambiar cosas:

```text
tofu plan -out=cambio.plan
tofu apply cambio.plan
```

**Redes de seguridad.** En lo que guarda datos:

```hcl
lifecycle { prevent_destroy = true }
```

El plan falla si algo intenta destruirlo. No cubre todo: si borras el bloque entero del fichero, se va también la protección. Por eso la base de datos lleva **además** la suya, en la propia nube.

**Un plan limpio no promete que `apply` vaya a salir bien.** Puede faltar permiso, estar cogido el nombre o no quedar cupo. Si se corta a medias, lo creado queda apuntado: se corrige y se vuelve a ejecutar.

## Error típico

Mirar solo el número. «1 to change» puede abrir la base de datos al mundo.

A una IA pídele que resuma el plan por riesgo, pero lee tú cada `destroy`. Quien pulsa `yes` eres tú.

## Fuentes

- [OpenTofu: plan](https://opentofu.org/docs/cli/commands/plan/)
- [OpenTofu: cómo cambia un recurso](https://opentofu.org/docs/language/resources/behavior/)
