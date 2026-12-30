# Sincronización con Supabase: puesta en marcha

La app funciona sin esto: el progreso vive en IndexedDB. Supabase solo añade una copia en la nube
para compartirlo entre dispositivos. Todo es del plan gratuito.

## 1. Proyecto de Supabase

1. Crea un proyecto en <https://supabase.com/dashboard> (región europea, p. ej. Frankfurt).
2. **SQL Editor** → pega y ejecuta [`supabase/migrations/20261030000000_review_cards.sql`](../supabase/migrations/20261030000000_review_cards.sql).
   Crea la tabla `review_cards` con Row Level Security: cada usuario solo ve sus filas.
3. Ejecuta también [`supabase/migrations/20261031000000_study_days.sql`](../supabase/migrations/20261031000000_study_days.sql): la tabla `study_days`, con las mismas reglas.

## 2. App OAuth de GitHub

1. <https://github.com/settings/developers> → **New OAuth App**.
   - Homepage URL: `https://andresfernandeznad.github.io/mi-academia/`
   - Authorization callback URL: `https://<ref-del-proyecto>.supabase.co/auth/v1/callback`
2. Genera un **client secret**. Guárdalo solo en Supabase, nunca en el repositorio.

## 3. Autenticación en Supabase

1. **Authentication → Sign In / Providers → GitHub**: actívalo y pega Client ID y Client secret.
2. **Authentication → URL Configuration**:
   - Site URL: `https://andresfernandeznad.github.io/mi-academia/`
   - Redirect URLs: la misma y `http://localhost:4200/` para desarrollo.

## 4. Conectar la app

1. **Project Settings → API Keys**: copia la *Project URL* y la clave pública (*anon* o *publishable*).
   **Nunca** la `service_role` / *secret*: esa salta RLS.
2. Ponlas en [`app/src/app/sync/supabase.config.ts`](../app/src/app/sync/supabase.config.ts).
   La clave pública puede ir en el frontend: lo que protege los datos es RLS.
3. Secretos del repositorio para el [keepalive](#keepalive-evitar-la-pausa):

   ```bash
   gh secret set SUPABASE_URL
   gh secret set SUPABASE_ANON_KEY
   ```

## Keepalive: evitar la pausa

Supabase [pausa los proyectos gratuitos](https://supabase.com/docs/guides/platform/free-project-pausing) con poca actividad durante 7 días. Pide «unas pocas» peticiones a la base de datos al día y no garantiza una cifra exacta. [`keepalive.yml`](../.github/workflows/keepalive.yml) hace una lectura tres veces al día.

- **Si falla, la ejecución sale en rojo** (también si faltan los secretos). GitHub avisa a quien modificó el `cron` por última vez.
- **Límite de 60 días de GitHub:** en un repositorio público, GitHub [desactiva los workflows programados](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows) tras 60 días sin actividad. El último paso del workflow se vuelve a activar a sí mismo para reiniciar la cuenta. Es una práctica extendida, pero GitHub no la documenta. Si aun así se desactiva: `gh workflow enable keepalive.yml`.

### Si el proyecto no responde

El síntoma es `Could not resolve host` en el keepalive: el proyecto está pausado o borrado. La app sigue funcionando con IndexedDB, pero no sincroniza.

1. Si está pausado, ábrelo en el [dashboard](https://supabase.com/dashboard/projects) y pulsa **Resume project**. Supabase lo permite hasta 1 año después de la pausa y conserva los datos.
2. El plan gratuito admite [dos proyectos activos](https://supabase.com/docs/guides/platform/billing-faq#how-many-free-projects-can-i-have). Si ya hay dos, pausa otro antes.
3. Si está borrado, no se puede recuperar: crea otro con los pasos 1 a 4 de esta guía y actualiza la configuración de la app y los secretos. No borres los datos del navegador: al entrar, la app sube el progreso guardado en ese dispositivo.
4. Comprueba que responde: `gh workflow run keepalive.yml`.

## Cómo sincroniza

- IndexedDB es la fuente de verdad offline; Supabase, la copia compartida.
- Cada tarjeta lleva `updatedAt`; en un conflicto gana la versión más reciente.
- Sincroniza al entrar, 2 s después de cada respuesta, al recuperar la conexión y al volver a la app.
- Login con flujo PKCE: el token nunca aparece en la URL.
