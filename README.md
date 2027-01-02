# Mi Academia

Plataforma personal de aprendizaje: una PWA para estudiar en el móvil y practicar en el ordenador. Sigue un roadmap para pasar de full stack Java + Angular a full stack del futuro con IA, con salida a product engineer o a forward deployed engineer.

**En producción:** <https://andresfernandeznad.github.io/mi-academia/>

## Qué hace

- **Roadmap** con 7 fases y 25 módulos. Tienen lecciones *Java esencial* (29), *Desarrollar con agentes* (27), *HTTP y APIs a fondo* (31), *Bases de datos* (25), *Spring Boot y persistencia* (27), *Concurrencia y JVM* (22), *Seguridad web* (15), *Angular moderno* (15), *Tests de verdad* (23), *Observabilidad y despliegue* (30) y *Nube e infraestructura* (31).
- **Lector de lecciones** pensado para el móvil, con modo claro, noche o según el sistema.
- **Preguntas al final de cada lección**, con corrección inmediata: test, encuentra el fallo y decisión de diseño.
- **Repaso espaciado diario** con el sistema Leitner: las preguntas vuelven según cómo te fueron.
- **Funciona sin conexión.** El progreso se guarda en el dispositivo (IndexedDB) y se sincroniza entre dispositivos al entrar con GitHub (Supabase).
- **Aviso de versión nueva** cuando se publica un cambio.
- **Proyecto práctico por módulo:** el del Curso 0 es una CLI de tickets con tests que hay que poner en verde, en tu copia de [`helpdesk-ia-base`](https://github.com/andresfernandeznad/helpdesk-ia-base) ([`proyectos/curso-0-tickets-cli`](proyectos/curso-0-tickets-cli/README.md)).

Coste: 0 €. GitHub Pages, plan gratuito de Supabase y ninguna API de IA en ejecución. El contenido se escribe en sesiones de Claude y se versiona en `content/`.

## Arrancar en local

Requisitos: **Node ≥ 24.15** (`.nvmrc` fija la 24.22.2).

```bash
cd app
npm ci
npm start
```

Abre <http://localhost:4200>. `npm start` y `npm run build` compilan antes el contenido de `content/`: si una lección no cumple el formato, el arranque falla y te dice qué fichero y por qué.

| Comando (en `app/`) | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo (sin service worker) |
| `npm run build` | Build de producción en `dist/` |
| `npm run test:all` | Tests del pipeline de contenido (node:test) y de la app (Vitest) |
| `npm run content` | Solo valida y compila `content/` |
| `npm run typecheck:scripts` | Comprueba tipos de los scripts de Node |

## Estructura

```text
app/                       PWA en Angular 22 (zoneless, standalone, signals)
  scripts/                 Pipeline de contenido: valida content/ y lo compila a JSON
  src/app/
    content/               Modelo y carga del contenido compilado
    features/              Páginas: roadmap, módulo, lección, repaso, cuenta
    quiz/                  Preguntas y corrección
    review/                Repaso Leitner y persistencia (IndexedDB)
    sync/                  Login con GitHub y sincronización con Supabase
    theme/ update/         Modo noche y aviso de versión nueva
content/                   Roadmap, módulos, lecciones (Markdown) y preguntas (JSON)
proyectos/                 Guías de los proyectos de práctica (el código está en helpdesk-ia-base)
supabase/migrations/       Esquema y políticas RLS
.github/workflows/         deploy.yml (Pages) y keepalive.yml (Supabase)
docs/                      Diseño, arquitectura, contenido, roadmap y Supabase
```

## Documentación

| Documento | Para qué |
| --- | --- |
| [docs/COMO-ESTUDIAR.md](docs/COMO-ESTUDIAR.md) | Cómo estudiar y preparar el ordenador |
| [docs/DISENO.md](docs/DISENO.md) | El diseño aprobado: objetivo, temario completo y principios |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Cómo está construida la app y por qué |
| [docs/CONTENIDO.md](docs/CONTENIDO.md) | Cómo escribir lecciones, preguntas y módulos nuevos |
| [docs/PLAN.md](docs/PLAN.md) | Lo que falta para completar la app, en orden |
| [docs/SECTOR.md](docs/SECTOR.md) | Qué pide el sector, con fuentes, y en qué módulo se aprende |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Estado y deuda técnica |
| [docs/SUPABASE.md](docs/SUPABASE.md) | Puesta en marcha de la sincronización |
| [CLAUDE.md](CLAUDE.md) | Reglas para trabajar en el repo con Claude Code |

## Despliegue

Cada push a `main` ejecuta [`deploy.yml`](.github/workflows/deploy.yml): instala dependencias, pasa todos los tests, compila con el `base-href` del repositorio y publica en GitHub Pages. Si falla un test, no se publica.

## Licencia

- **Código:** [MIT](LICENSE).
- **Lecciones, preguntas, guías y documentos** (`content/`, `proyectos/` y `docs/`): [CC BY 4.0](LICENSE-CONTENT). Puedes reutilizarlos si citas Mi Academia y enlazas este repositorio.
