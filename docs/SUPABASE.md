# Sincronización con Supabase: puesta en marcha

La app funciona sin esto: el progreso vive en IndexedDB. Supabase solo añade una copia en la nube
para compartirlo entre dispositivos. Todo es del plan gratuito.

## Proyecto actual: compartido con studyplanner

Desde el 30 de diciembre de 2026, Mi Academia usa el proyecto de Supabase de `studyplanner`. El proyecto original ya no existe y el plan gratuito solo admite dos activos.

- Las tablas `review_cards` y `study_days` conviven con las de studyplanner. RLS separa las filas por usuario.
- Las dos apps comparten cuentas. Si el email verificado de GitHub coincide con el de studyplanner, Supabase [une las identidades](https://supabase.com/docs/guides/auth/auth-identity-linking).
- **No cambies la Site URL:** es la de studyplanner. La de Mi Academia va en *Redirect URLs*.
- Si pausas o borras studyplanner, Mi Academia deja de sincronizar.

Los pasos siguientes sirven para montar un proyecto desde cero.

## 1. Proyecto de Supabase

1. Crea un proyecto en <https://supabase.com/dashboard> (región europea, p. ej. Frankfurt).
2. **SQL Editor** → pega y ejecuta [`supabase/migrations/20261030000000_review_cards.sql`](../supabase/migrations/20261030000000_review_cards.sql).
   Crea la tabla `review_cards` con Row Level Security: cada usuario solo ve sus filas.
3. Ejecuta también [`supabase/migrations/20261031000000_study_days.sql`](../supabase/migrations/20261031000000_study_days.sql): la tabla `study_days`, con las mismas reglas.
4. Y [`supabase/migrations/20270102000000_delete_own_progress.sql`](../supabase/migrations/20270102000000_delete_own_progress.sql): deja que cada cuenta borre sus filas, y solo las suyas. Sin ella, «Borrar mi progreso» avisa de que no se pudo.

## 2. App OAuth de GitHub

1. <https://github.com/settings/developers> → **New OAuth App**.
   - Homepage URL: `https://andresfernandeznad.github.io/mi-academia/`
   - Redirect URI (antes, *Authorization callback URL*): `https://<ref-del-proyecto>.supabase.co/auth/v1/callback`. Es la dirección de Supabase, no la de Mi Academia.
   - El **Client ID** lo genera GitHub (empieza por `Ov23li`); no es el nombre de la app.
2. Genera un **client secret**. Guárdalo solo en Supabase, nunca en el repositorio.

## 3. Autenticación en Supabase

1. **Authentication → Sign In / Providers → GitHub**: actívalo y pega Client ID y Client secret.
2. **Authentication → URL Configuration**:
   - Site URL: `https://andresfernandeznad.github.io/mi-academia/` (solo si el proyecto no es compartido)
   - Redirect URLs: `https://andresfernandeznad.github.io/mi-academia/` y `http://localhost:4200/` para desarrollo.

## 4. Conectar la app

1. **Project Settings → API Keys**: copia la *Project URL* y la clave pública (*anon* o *publishable*).
   **Nunca** la `service_role` / *secret*: esa salta RLS.
2. Ponlas en [`app/src/app/sync/supabase.config.ts`](../app/src/app/sync/supabase.config.ts).
   La clave pública puede ir en el frontend: lo que protege los datos es RLS.
3. Pon los mismos dos valores en [`keepalive.yml`](../.github/workflows/keepalive.yml). Son públicos, así que no hacen falta secretos.

## Keepalive: evitar la pausa

Supabase [pausa los proyectos gratuitos](https://supabase.com/docs/guides/platform/free-project-pausing) con poca actividad durante 7 días. Pide «unas pocas» peticiones a la base de datos al día y no garantiza una cifra exacta. [`keepalive.yml`](../.github/workflows/keepalive.yml) hace una lectura tres veces al día.

- **Si falla, la ejecución sale en rojo**. GitHub avisa a quien modificó el `cron` por última vez.
- **Límite de 60 días de GitHub:** en un repositorio público, GitHub [desactiva los workflows programados](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows) tras 60 días sin actividad. El último paso del workflow se vuelve a activar a sí mismo para reiniciar la cuenta. Es una práctica extendida, pero GitHub no la documenta. Si aun así se desactiva: `gh workflow enable keepalive.yml`.

### Si el proyecto no responde

El síntoma es `Could not resolve host` en el keepalive: el proyecto está pausado o borrado. La app sigue funcionando con IndexedDB, pero no sincroniza.

1. Si está pausado, ábrelo en el [dashboard](https://supabase.com/dashboard/projects) y pulsa **Resume project**. Supabase lo permite hasta 1 año después de la pausa y conserva los datos.
2. El plan gratuito admite [dos proyectos activos](https://supabase.com/docs/guides/platform/billing-faq#how-many-free-projects-can-i-have). Si ya hay dos, pausa otro antes.
3. Si está borrado, no se puede recuperar: crea otro con los pasos 1 a 4 de esta guía y actualiza la configuración de la app y `keepalive.yml`. No borres los datos del navegador: al entrar, pulsa «Sí, unir a mi cuenta» para que la app suba el progreso guardado en ese dispositivo.
4. Comprueba que responde: `gh workflow run keepalive.yml`.

## Cómo sincroniza

- IndexedDB es la fuente de verdad offline; Supabase, la copia compartida.
- Cada tarjeta lleva `updatedAt`; en un conflicto gana la versión más reciente.
- Sincroniza al entrar, 2 s después de cada respuesta, al recuperar la conexión y al volver a la app.
- Login con flujo PKCE: el token nunca aparece en la URL.
