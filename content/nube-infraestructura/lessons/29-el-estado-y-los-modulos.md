---
id: el-estado-y-los-modulos
title: "El estado y los módulos"
minutes: 8
sources:
  - https://opentofu.org/docs/language/state/
  - https://opentofu.org/docs/language/settings/backends/s3/
---
## Por qué importa

Dos personas ejecutan `apply` el mismo día desde sus portátiles. Cada una tiene su fichero de estado. La segunda crea otra vez la red entera: su copia no sabe que ya existe.

## Idea central

El **estado** es la memoria de la herramienta: qué objeto real corresponde a cada línea. Sin él no sabe qué es suyo. De ahí sus tres reglas:

1. **Compartido.** En un almacén, no en un portátil.
2. **Con cerrojo.** Dos a la vez no pueden escribir.
3. **Secreto.** Guarda contraseñas y datos en claro. Nunca en Git.

```hcl
terraform {
  backend "s3" {
    bucket       = "recetas-estado"
    key          = "produccion/web.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

El bucket se crea aparte y antes, con versiones activadas: si el estado se estropea, se vuelve al de ayer.

**Un estado por entorno y por pieza grande.** Si todo va junto, un error en pruebas puede tocar producción, y cada plan tarda diez minutos. Lo habitual es separar la red, las bases de datos y los programas, en carpetas con su propio `key`.

**Si alguien se quedó a medias,** el cerrojo sigue puesto. Antes de `tofu force-unlock`, asegúrate de que nadie está aplicando de verdad.

**Un módulo es una función.** Una carpeta con variables de entrada, recursos y salidas:

```hcl
module "database" {
  source     = "./modules/database"
  name       = "recipes"
  subnet_ids = module.network.private_subnet_ids
  allowed_sg = aws_security_group.app.id
}
```

Merece la pena cuando se usa dos veces, o cuando recoge una decisión que no quieres que se repita mal: «nuestras bases de datos van cifradas, con copias y cerradas». No la merece envolver un solo recurso para pasarle los mismos quince valores.

**Una salida es lo único que otros ven.** Las marcadas `sensitive` no salen en pantalla. En el estado siguen en claro.

**Varias iguales.** `for_each` con nombres, y no `count` con números: al quitar la segunda de tres, `count` corre la numeración, y la tercera se destruye y se vuelve a crear.

**Git guarda** los `.tf` y `.terraform.lock.hcl`, que fija los proveedores. **No guarda** `.terraform/`, `*.tfstate` ni ficheros de variables con secretos.

## Error típico

Subir `terraform.tfstate` a Git «para compartirlo». Es una lista de contraseñas con historia.

Una IA crea un módulo para cada cosa, con cuarenta variables. Pregunta qué decisión recoge cada uno.

## Fuentes

- [OpenTofu: el estado](https://opentofu.org/docs/language/state/)
- [OpenTofu: guardarlo en S3](https://opentofu.org/docs/language/settings/backends/s3/)
