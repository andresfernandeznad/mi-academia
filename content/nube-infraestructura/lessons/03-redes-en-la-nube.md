---
id: redes-en-la-nube
title: "La red: quién puede llegar a quién"
minutes: 9
sources:
  - https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html
  - https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html
---
## Por qué importa

La API no llega a la base de datos. Alguien abre el cortafuegos «a todo, solo para probar». Funciona. Seis meses después sigue abierto, y en los logs hay doscientos mil intentos de contraseña al día.

## Idea central

En la nube te dan una red privada tuya (**VPC**) y la partes en trozos (**subredes**). Las piezas de siempre:

- **Subred pública:** tiene salida y entrada por internet. Ahí va solo el **balanceador**, que recibe a la gente y reparte entre las copias.
- **Subred privada:** sin entrada desde internet. Ahí van los programas y las bases de datos.
- **Salida (NAT):** deja que lo privado llame a fuera sin que nadie pueda entrar. Se paga por hora y por lo que pasa por él: suele ser una sorpresa en la factura.
- **Grupo de seguridad:** el cortafuegos de cada pieza. Dice quién puede entrar y a qué puerto.

**La regla que más vale.** Un grupo puede nombrar a otro grupo, en vez de direcciones:

```text
grupo «recetas-db»: entra por el 5432 quien esté en el grupo «recetas-app»
```

Da igual cuántas copias haya o qué dirección tengan. `0.0.0.0/0` significa «cualquiera del planeta». Solo tiene sentido en el 443 del balanceador.

**Para entrar tú** a mirar algo no se abre la base de datos: se usa un túnel por una sesión con permisos, que queda registrada.

**Cuando algo no conecta, el error ya dice mucho:**

| Ves | Suele ser |
| --- | --- |
| `UnknownHost`, `could not resolve` | El nombre está mal o el DNS no lo ve |
| `Connection refused`, al momento | Has llegado a la máquina y nadie escucha en ese puerto |
| `timed out`, tras un rato | Un cortafuegos se calla, o no hay camino |
| Error de certificado | Has llegado, y el nombre no es el esperado |
| `password authentication failed` | La red está bien. Deja de tocarla |

Ve de lo cercano a lo lejano: ¿el nombre da una dirección?, ¿desde **esa** máquina se abre el puerto?, ¿qué dice el grupo del destino?, ¿y el del origen? Prueba desde donde falla, no desde tu portátil: son caminos distintos.

## Error típico

Mezclar «no conecta» con «no me deja». Un tiempo agotado no se arregla cambiando la contraseña.

Una IA, ante un error de conexión, sugiere pronto abrir a `0.0.0.0/0`. Funciona siempre, y por eso es peligroso. Pregúntale qué origen concreto hace falta.

## Fuentes

- [AWS: cómo funciona una red privada](https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html)
- [AWS: grupos de seguridad](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html)
