---
id: sin-claves-guardadas
title: "Desplegar sin guardar claves"
minutes: 9
sources:
  - https://docs.github.com/en/actions/concepts/security/openid-connect
  - https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws
---
## Por qué importa

El pipeline de la web de cocina despliega con una clave guardada en GitHub desde hace tres años. La creó alguien que ya no está. Nadie sabe qué puede hacer, ni se atreve a cambiarla.

## Idea central

La clave mejor guardada es la que no existe. GitHub puede **demostrar quién es** cada vez que se ejecuta, y la nube le da a cambio unas credenciales de una hora.

1. El trabajo pide a GitHub un testigo firmado. Dentro dice: repositorio, rama, entorno.
2. Lo presenta a la nube y pide asumir un rol.
3. La nube comprueba la firma y **las condiciones** que has puesto.
4. Si encajan, entrega credenciales que caducan solas.

Se llama OIDC, y es el mismo mecanismo de «entrar con Google». En el workflow:

```yaml
permissions:
  id-token: write   # Poder pedir el testigo. No da permiso para escribir nada
  contents: read
```

**Todo depende de la condición.** El testigo de cualquier repositorio del mundo lleva la firma de GitHub. Lo que distingue el tuyo es el campo `sub`:

```json
"Condition": { "StringEquals": {
  "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
  "token.actions.githubusercontent.com:sub": "repo:fogones/recetas:ref:refs/heads/main"
}}
```

Al crear o cambiar el rol, AWS exige que mires el `sub`. Pero mirar no es acertar. Con `repo:*`, **cualquiera con una cuenta de GitHub podría desplegar en tu nube**. Con `repo:fogones/*`, cualquier repositorio de la empresa. Y una propuesta de cambio lleva otro `sub` (`…:pull_request`), así que la condición de la rama la deja fuera, que es lo que quieres. En los repositorios creados, renombrados o transferidos después del 15 de julio de 2026, el nombre lleva además dos números: `repo:fogones@123456/recetas@456789:ref:refs/heads/main`. Así, quien registre mañana un nombre que dejaste libre no hereda tus permisos.

**Los secretos que sí existen** (la contraseña de la base de datos, la clave de un proveedor) van en un **gestor de secretos**. El programa los pide al arrancar con su rol. Así hay un solo sitio donde cambiarlos y un registro de quién los ha leído. Algunos servicios crean su contraseña y la cambian solos, sin que tú la veas: úsalo cuando exista.

**Si una clave se escapa,** borrarla del repositorio no sirve: está en la historia y ya la han leído. Se **anula**, se crea otra, y se mira qué se hizo con ella.

## Error típico

Copiar la configuración de un tutorial con `StringLike` y un asterisco «para que funcione». Funciona para todos.

Una IA sigue proponiendo `AWS_ACCESS_KEY_ID` en los secretos de GitHub, porque hay diez años de ejemplos así. Pide la versión con OIDC y revisa el `sub` letra a letra.

## Fuentes

- [GitHub: qué es OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect)
- [GitHub: configurarlo en AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)
