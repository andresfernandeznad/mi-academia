---
id: cambiar-sin-destruir
title: "Ordenar sin destruir"
minutes: 9
sources:
  - https://opentofu.org/docs/language/modules/develop/refactoring/
  - https://opentofu.org/docs/language/import/
  - https://opentofu.org/docs/language/resources/syntax/
---
## Por qué importa

Un fichero de mil líneas donde la base de datos se llama `db2` y la red `x`. Lo ordenas: nombres buenos, módulos. El plan: «14 to add, 14 to destroy». Para la herramienta, un nombre nuevo es otra cosa. No sabe que es la misma.

## Idea central

La herramienta une tres cosas: la **dirección** en el fichero (`aws_db_instance.db2`), la entrada en el **estado** y el objeto **real** (`recipes-prod`). Cambiar el nombre en el fichero rompe el hilo. Se le explica:

```hcl
moved {
  from = aws_db_instance.db2
  to   = module.database.aws_db_instance.recipes
}
```

El plan pasa a decir `has moved to`, y **0 to destroy**. Ese cero es la prueba de que has ordenado bien. Si la dirección nueva está en un módulo, también vale. Los bloques se quedan en el repositorio mientras haya algún entorno que aún no haya pasado por el cambio.

**Adoptar lo que se creó a clics:**

```hcl
import {
  to = aws_s3_bucket.exports
  id = "recetas-exportaciones"
}

resource "aws_s3_bucket" "exports" {
  bucket = "recetas-exportaciones"
}
```

El plan dirá `1 to import`. Si además dice `1 to change`, tu descripción no coincide con lo que hay: **corrige el fichero, no la realidad**, hasta que solo importe. Qué se pone en `id` lo dice la página de cada recurso.

**Dejar de cuidar algo sin borrarlo** se hace con un bloque `removed` y `destroy = false`. Quitar el bloque `resource` sin más lo destruye.

**El orden que funciona:**

1. Parte de un plan vacío. Si ya había diferencias, no sabrás cuáles son tuyas.
2. Mueve. Plan: solo movimientos.
3. Aplica y haz commit.
4. Y **entonces** mejora algo: cerrar un puerto, bajar un tamaño. En otro cambio.

Mezclar mover y mejorar hace un plan que nadie puede revisar.

**Lo que no se puede cambiar en marcha.** Cifrar una base que no lo estaba, o reducir su disco, obliga a hacer otra y pasar los datos: una copia, una base nueva a partir de ella, cambiar la dirección y quitar la vieja cuando ya nadie la use. Es una migración, con su plan y su hora. No un `apply`.

## Error típico

Editar el estado a mano, o con `state rm`, porque el plan no cuadra. Quita de la memoria algo que existe: el siguiente plan querrá crearlo otra vez.

Una IA que reordena ficheros casi nunca añade los `moved`. Mira el número de `destroy` antes que el código.

## Fuentes

- [OpenTofu: mover recursos](https://opentofu.org/docs/language/modules/develop/refactoring/)
- [OpenTofu: importar](https://opentofu.org/docs/language/import/)
- [OpenTofu: quitar sin destruir](https://opentofu.org/docs/language/resources/syntax/)
