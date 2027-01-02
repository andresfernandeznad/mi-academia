---
id: la-infraestructura-en-ficheros
title: "La infraestructura, en ficheros"
minutes: 9
sources:
  - https://opentofu.org/docs/language/
  - https://opentofu.org/docs/intro/core-workflow/
---
## Por qué importa

La red y la base de datos de la cocina se crearon a clics en una tarde. Quien lo hizo cambió de empresa. Hay que montar un entorno igual para Portugal, y nadie sabe qué botones se pulsaron.

## Idea central

Se describe en ficheros lo que se quiere, y una herramienta lo crea. Es la misma idea de Kubernetes, para toda la nube. Las más usadas son **Terraform** y **OpenTofu**, su continuación libre: casi el mismo lenguaje y las mismas órdenes, con `terraform` o con `tofu` delante.

```hcl
variable "environment" {
  type        = string
  description = "Dónde va: pruebas o produccion"
}

resource "aws_s3_bucket" "photos" {
  bucket = "recetas-fotos-${var.environment}"
  tags   = { Project = "recetas", Environment = var.environment }
}

output "photos_bucket" {
  value = aws_s3_bucket.photos.bucket
}
```

- **Proveedor:** sabe hablar con una nube. Se fija su versión.
- **Recurso:** algo que esto crea y cuida. `aws_s3_bucket` es el tipo; `photos`, tu nombre para él.
- **`data`:** algo que ya existe y solo se consulta.
- **Variables** y **salidas:** lo que entra y lo que sale.

Al nombrar un recurso dentro de otro (`aws_s3_bucket.photos.arn`), la herramienta deduce el orden. No se escribe.

**El ciclo:**

```text
tofu init       baja los proveedores
tofu fmt        ordena el formato
tofu validate   ¿tiene sentido?
tofu plan       qué cambiaría. No toca nada
tofu apply      lo hace
```

**El plan es la clave.** Compara tres cosas: los ficheros, lo que recuerda que creó (el **estado**) y lo que hay de verdad. Te dice qué crearía, cambiaría y destruiría. Se lee entero, como un diff.

**Lo que se hace a clics después,** el siguiente plan querrá deshacerlo. Es una **deriva**: o se lleva al fichero o se pierde.

**Secretos.** Una contraseña escrita en un fichero acaba en Git, y además en el estado, que la guarda en claro. Mejor que la cree el propio servicio y tú solo apuntes a ella.

**Qué va aquí y qué no.** Redes, bases de datos, permisos, almacenes: sí. La versión de tu programa que cambia diez veces al día: mejor en el pipeline. Mezclarlos obliga a un plan de toda la nube para cambiar una línea de código.

## Error típico

`apply -auto-approve` desde el portátil de alguien. Nadie ha visto el plan y nadie más sabe que ha pasado.

Una IA inventa argumentos que el proveedor no tiene, o usa los de hace tres versiones. `validate` caza muchos, y el plan, casi todos los demás.

## Fuentes

- [OpenTofu: el lenguaje](https://opentofu.org/docs/language/)
- [OpenTofu: el ciclo de trabajo](https://opentofu.org/docs/intro/core-workflow/)
