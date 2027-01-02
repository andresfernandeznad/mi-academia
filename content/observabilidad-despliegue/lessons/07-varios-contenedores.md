---
id: varios-contenedores
title: "Varios contenedores a la vez"
minutes: 9
sources:
  - https://docs.docker.com/compose/how-tos/startup-order/
  - https://docs.docker.com/compose/how-tos/networking/
  - https://docs.docker.com/reference/compose-file/services/
---
## Por qué importa

Para trabajar en las entradas del cine hacen falta la API, PostgreSQL y el programa de asientos. La guía de bienvenida tiene catorce pasos y siempre falla el noveno. Con un fichero, es una orden.

## Idea central

`compose.yaml` describe los contenedores que van juntos. Esto es un trozo:

```yaml
services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - tickets:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U postgres"]
      interval: 2s
  seats:
    build: seats
    depends_on:
      db:
        condition: service_healthy
volumes:
  tickets:
```

**Se encuentran por su nombre.** Compose crea una red y cada servicio se llama en ella como en el fichero: `seats` llega a la base de datos en `db:5432`. Es el puerto **de dentro**. Lo que pongas en `ports` solo sirve para entrar desde tu ordenador, y un servicio que no usas desde fuera no lo necesita.

**`ports: "5432:5432"` abre la puerta a toda la red,** también a la del bar. Con `"127.0.0.1:5432:5432"`, solo entras tú.

**Arrancado no es listo.** `depends_on` a secas solo espera a que el otro contenedor esté en marcha. PostgreSQL tarda unos segundos en aceptar conexiones. `condition: service_healthy` espera a que su `healthcheck` diga que sí.

**El `healthcheck` se ejecuta dentro del contenedor,** con las herramientas que haya ahí. Muchas imágenes no traen `curl` ni `wget`. Si tienen `bash`, se puede preguntar sin nada más:

```text
exec 3<>/dev/tcp/127.0.0.1/8080 && printf 'GET /health HTTP/1.0\r\n\r\n' >&3 && head -1 <&3 | grep -q 200
```

**Los datos, en un volumen.** `docker compose down` borra los contenedores y deja los volúmenes; `down -v` los borra también. Mira en la documentación de cada imagen dónde guarda sus datos: en PostgreSQL 18 es `/var/lib/postgresql`, y antes era `/var/lib/postgresql/data`. Esa imagen se niega a arrancar si te equivocas de carpeta; la mayoría no dicen nada y pierden los datos.

**Qué hacer si uno se cae:** `restart: unless-stopped`. Actúa cuando el proceso **termina**. Si sigue en marcha pero sale como `unhealthy`, Compose no lo toca: lo dice y nada más. **Cuánto puede usar:** `mem_limit`. Sin límite, uno que pierde memoria tumba a los demás.

`docker compose up -d --build --wait` construye, arranca y no termina hasta que todos están sanos.

## Error típico

Arreglar los problemas de arranque con un `sleep 10`. En tu ordenador basta y en uno más lento, no. Además, el programa tiene que aguantar que la base de datos se vaya un rato: eso pasará también en producción, donde nadie controla el orden.

Una IA mezcla a menudo los dos lados del puerto: con `"5433:5432"`, desde otro contenedor sigue siendo `db:5432`.

## Fuentes

- [Docker Compose: el orden de arranque](https://docs.docker.com/compose/how-tos/startup-order/)
- [Docker Compose: la red](https://docs.docker.com/compose/how-tos/networking/)
- [Docker Compose: servicios](https://docs.docker.com/reference/compose-file/services/)
