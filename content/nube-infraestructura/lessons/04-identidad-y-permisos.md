---
id: identidad-y-permisos
title: "Quién puede hacer qué"
minutes: 9
sources:
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
---
## Por qué importa

El programa de recetas lleva una clave que puede hacerlo todo en la cuenta. Un fallo en una biblioteca deja leer las variables del proceso. En veinte minutos alguien ha encendido cuarenta máquinas para minar criptomonedas, y las paga la escuela de cocina.

## Idea central

En la nube **todo es una llamada a una API**, también borrar la base de datos. Cada llamada la hace una **identidad**, y una **política** dice si puede.

```json
{
  "Effect": "Allow",
  "Action": ["s3:GetObject", "s3:PutObject"],
  "Resource": "arn:aws:s3:::recetas-fotos/*"
}
```

Se lee: **permite** estas **acciones** sobre estas **cosas**. Tres reglas lo deciden todo:

1. Lo que nadie permite está prohibido.
2. Un `Allow` lo abre.
3. Un `Deny` explícito gana siempre.

**Un detalle que hace perder tardes:** el bucket (`…:recetas-fotos`) y lo que hay dentro (`…:recetas-fotos/*`) son cosas distintas. Listar se permite sobre el primero; leer un fichero, sobre el segundo.

**Usuarios y roles.** Un usuario tiene claves que duran años y se copian. Un **rol** no tiene claves: alguien autorizado lo *asume* y recibe unas que caducan en horas. Los programas usan roles. Cada rol lleva dos políticas: **quién puede asumirlo** (la de confianza) y **qué puede hacer** quien lo asume. Se revisan las dos.

**Cómo se llega al permiso justo:** empieza sin nada, ejecuta, lee el error y añade solo eso. El mensaje lo pone fácil:

```text
AccessDenied: arn:…:role/recetas-app is not authorized to perform: s3:PutObject
on resource: arn:aws:s3:::recetas-fotos/12.jpg
```

Quién, qué acción y sobre qué. Si los tres son los que esperabas, falta el `Allow`. Si el «quién» no es tu rol, el programa está usando otra identidad, y añadir permisos no servirá. Para saber quién eres en una terminal: `aws sts get-caller-identity`. Algunos servicios, como S3, contestan solo «Access Denied»: entonces empieza por esa pregunta.

**Señales de alarma al revisar:** `"*"` en la acción o en el recurso, `AdministratorAccess` en algo que no es una persona, y `iam:PassRole` o `iam:*`, que dejan darse más permisos a uno mismo.

## Error típico

Poner `s3:*` «mientras desarrollamos». Nadie vuelve a quitarlo, porque quitar algo puede romper y dejarlo no molesta.

Una IA escribe políticas con comodines para que funcionen a la primera. Pídele la lista de llamadas que hace el programa y una línea para cada una.

## Fuentes

- [AWS: políticas y permisos](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html)
- [AWS: buenas prácticas de IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
