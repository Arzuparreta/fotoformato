# AGENTS.md

Guía de coordinación para cualquier agente que trabaje en **FotoFormato** (`https://fotoformato.com`), tanto en desarrollo de producto/UX como en posicionamiento SEO y analítica.

## 1. Contexto y filosofía de trabajo

- **Qué es FotoFormato:** Herramienta web gratuita que convierte, comprime y recorta una foto en **un solo paso** dentro del navegador, sin subir imágenes a ningún servidor ni pedir registro. Coste marginal de servidor ~0 € porque todo corre en cliente.
- **Origen del proyecto:** El fundador es desarrollador experimentado en open source, pero este es su primer proyecto orientado a negocio/ingresos y **no quiere encargarse manualmente de jerga SEO**. Los agentes son responsables de leer los datos reales en vivo, mantener actualizada la estrategia y traducirla en indicaciones claras y accionables de UX y SEO.
- **Dirección maleable, sin contratos rígidos:** No imponer rigideces artificiales sobre arquitectura o UI; el producto evoluciona con los datos reales.
- **La única restricción real:** Mantener **coherencia continua entre el desarrollo de UX/producto y el trabajo de posicionamiento SEO**, respaldando siempre las decisiones con **datos verificables** (nunca inventar volúmenes de búsqueda ni suponer rankings).
- **Comunicación:** Hablar de tú a tú a nivel técnico, pero explicar decisiones de SEO, métricas o monetización en lenguaje claro, directo, sin humo y con números realistas.

## 2. Mapa de documentación y datos vivos (fuentes de verdad)

Antes de proponer o ejecutar cambios importantes, consulta el tablero vivo y los documentos correspondientes:

| Archivo | Qué contiene | Cuándo leerlo / actualizarlo |
| --- | --- | --- |
| `docs/data/action-board.md` | **Tablero automático de decisiones UX ↔ SEO** generado desde Umami, nginx, competidores y Search Console. | **Leer siempre al empezar**; regenerar con `npm run seo:sync` o `npm run seo:report`. |
| `docs/data/telemetry-latest.json` | Instantánea agregada (sin IPs ni PII) del embudo en Umami, Web Vitals, países y rastreadores (`Googlebot`, `Bingbot`, 404s) en nginx. | Refrescar con `npm run telemetry:snapshot -- --write`. |
| `docs/data/competitors-latest.json` | Benchmark en vivo (títulos, idiomas, palabras, schema, monetización) de 16 competidores líderes. | Refrescar con `npm run seo:audit -- --competitors --write`. |
| `docs/seo-strategy.md` | Estrategia viva de producto, SEO, monetización y reglas de decisión UX ↔ SEO. | Cuando cambie la dirección del producto, el enfoque de monetización o las reglas UX ↔ SEO. |
| `docs/seo-research.md` | **Registro vivo con fecha y datos verificables:** indexación, competencia real, backlog priorizado (UX vs SEO) e histórico de revisiones. | En cada revisión de datos o al lanzar/cambiar páginas o capacidades clave. |
| `docs/telemetry.md` | Arquitectura de analítica (Umami first-party sin cookies + nginx), eventos, embudo y umbrales. | Cuando cambien eventos en `src/telemetry.js` o la infraestructura de medición. |
| `docs/design-system.md` | Identidad **Revelado** (marca, paleta, logotipo), tokens de diseño (`src/styles/tokens.css`), primitivos (`src/styles/primitives.css`) e invariantes visuales. | Antes de diseñar o modificar componentes, layouts o nuevas verticales de producto. |
| `README.md` | Descripción técnica de capacidades actuales, formatos, arquitectura y ejecución local. | Cuando cambie de forma relevante el motor, los formatos o cómo se ejecuta/testea el repo. |

## 3. Cómo acceder a los datos reales (Protocolo para agentes)

Cualquier agente puede consultar los datos en vivo sin abrir paneles manuales:

```sh
# Refrescar todo: Umami + nginx bots + competidores + regenerar docs/data/action-board.md
npm run seo:sync

# Solo telemetría en vivo del VPS (últimos 30 días o --days 7)
npm run telemetry:snapshot -- --write

# Solo auditoría SEO local de dist/ (obligatoria antes de abrir PR que toque rutas/HTML)
npm run build && npm run seo:audit

# Verificar también producción en vivo
npm run seo:audit -- --live

# Regenerar el tablero si se añadieron CSVs de Search Console en docs/data/gsc/
npm run seo:report
```

- **Google Search Console:** si está configurado un servidor MCP de Search Console (p. ej. `mcp-gsc`), consultarlo directamente; si no, leer los CSVs que haya en `docs/data/gsc/` (ver `docs/data/README.md`).
- **Volúmenes de búsqueda / competencia profunda:** si está configurado **DataForSEO MCP** (o **Ahrefs MCP**), usarlo para validar volúmenes reales antes de abrir nuevas verticales o idiomas.

## 4. Cómo se orquestan UX y SEO (sin fricción)

### Si trabajas en UX, UI o refactor del código
Tienes libertad para mejorar o reescribir el editor, pero sigue estas reglas:
1. **Lee `docs/data/action-board.md`, `docs/seo-research.md` y `docs/design-system.md` antes de empezar:** ahí están las prioridades de UX respaldadas por demanda real (p. ej. procesamiento por lotes/batch, redimensionar/recortar, modo «sin recortar con relleno» para WhatsApp, foto carnet/DNI), cualquier caída real de conversión en Umami y los primitivos visuales «Revelado» que debes reutilizar.
2. **Mantén las URLs públicas coherentes:** si renombras o eliminas una ruta publicada, añade redirección `301` y actualiza `site/pages.js`, `sitemap.xml` y `docs/seo-research.md`.
3. **Conserva los invariantes SEO validados por `npm run seo:audit`:** `<title>` ≤ 60 caracteres con `online gratis`, `<h1>` único, sin `<h2>` ocultos dentro del editor, Open Graph, JSON-LD (`WebApplication` + `BreadcrumbList` + `FAQPage`), atajos contextuales y FAQs debajo del editor.
4. **Precarga real por página:** cada ruta dedicada debe abrir el editor ya configurado para esa tarea.
5. **No rompas la privacidad ni el embudo mínimo:** nunca subir fotos a servidor ni enviar nombres de archivo, metadatos o bytes exactos en telemetría; conservar `file_selected`, `export_ok`, `download_click`, `file_fail` y `export_fail`.

### Si trabajas en SEO, keywords o analítica
1. **Empieza siempre con datos vivos:** ejecuta `npm run seo:sync` (o lee `docs/data/`) antes de proponer cambios. Nunca inventes volúmenes ni suposiciones.
2. **Aplica las reglas de decisión de `docs/seo-strategy.md` (sección 4):** respeta los umbrales de ruido (`≥ 100` impresiones en GSC, `≥ 30` pageviews en Umami).
3. **Alinea el backlog SEO con la UX real:** no abras páginas para intenciones que la UX todavía no resuelve bien; anótalas primero como prerequisito de UX en `docs/seo-research.md`.
4. **Cero spam / cero páginas clónicas / cero reseñas falsas:** prioriza huecos reales donde el editor aporte ventaja clara y nunca añadas `AggregateRating` sin reseñas reales.
5. **Mantén al día `docs/seo-research.md` y `docs/data/action-board.md`** con fecha y evidencia verificable.

## 5. Flujo de trabajo con worktrees y PRs (trabajo en paralelo)

La codebase se desarrolla principalmente con agentes y **las Pull Requests son el «working tree» del proyecto**: varios agentes pueden trabajar en paralelo y abrir PRs en paralelo sin pisarse entre sí.

1. **Siempre en un worktree aparte desde el último `main`:**
   - Antes de iniciar cualquier tarea, actualiza referencias (`git fetch origin --prune`) y trabaja en un **git worktree dedicado** creado desde `origin/main` (ya sea el worktree que cree el orquestador/T3 Code o creando uno con `git worktree add`).
   - **No hagas ediciones directamente en el checkout principal de `main`** salvo que el fundador lo pida expresamente.
   - Usa una rama descriptiva por tarea (`ux/...`, `feat/...`, `fix/...`, `seo/...`, `docs/...`).
2. **Entrega vía Pull Request:**
   - Verifica `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium` dentro de tu worktree, haz push de tu rama y abre una **PR contra `main`** (`gh pr create`) describiendo claramente qué cambia y cómo se verificó.
   - Si la tarea también implica despliegue o afecta a rutas/SEO, indícalo claramente en la PR.
3. **Limpieza automática de worktrees locales (obligatoria):**
   - Para evitar que se acumulen worktrees viejos y `node_modules` en disco, **todo agente debe ejecutar `npm run worktree:clean` al empezar su tarea** (y opcionalmente al cerrarla si acaba de mergear una PR).
   - El script `scripts/cleanup-worktrees.mjs` es seguro para trabajo en paralelo: **nunca** borra el checkout principal (`main`), ni el worktree actual del agente, ni worktrees bloqueados (`locked`), ni worktrees con cambios sin commitear o archivos sin trackear, ni ramas con PR abierta o sin mergear.
   - Para previsualizar sin borrar nada: `npm run worktree:clean -- --dry-run`.

## 6. Estado actual de producción

- **Sitio en vivo:** `https://fotoformato.com` desplegado en VPS propio (`84.247.161.82`) con `nginx`. Los despliegues siguen releases atómicos en `/var/www/fotoformato/releases/<release>` apuntados por el symlink `/var/www/fotoformato/current`.
- **CI y despliegue (GitHub Actions):** las PRs son el árbol de trabajo y **nunca despliegan**. `.github/workflows/ci.yml` ejecuta `build + seo:audit + Playwright (Chromium)` en cada PR (un push nuevo a la misma PR cancela la ejecución anterior). `.github/workflows/deploy.yml` solo se dispara con push a `main` (mergear una PR o push directo) o a mano (`workflow_dispatch`, solo despliega si se lanza sobre `main`): reutiliza el mismo job de `ci.yml`, despliega de forma atómica con el usuario dedicado `fotoformato` (`VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`) y ejecuta `scripts/verify-deploy.mjs` contra `https://fotoformato.com` (comprobando `release.json` exacto del commit, todas las rutas/SEO, bundles JS/CSS, tipos MIME, redirecciones, 404 y proxy de Umami). Si la verificación en vivo falla, hace rollback automático al release anterior y falla el check.
- **nginx (`/etc/nginx/sites-available/fotoformato`):** el `mime.types` de nginx 1.24 de Ubuntu no conoce `.webmanifest`; el bloque `location = /manifest.webmanifest` fija `application/manifest+json` (lo comprueba `verify-deploy.mjs`).
- **Google Search Console:** Registrado y activo para `https://fotoformato.com/` (`sitemap.xml` enviado en verde).
- **Analítica:** Umami self-hosted first-party (`fotoformato.com/m/script.js`), sin cookies + logs de nginx (`/var/log/nginx/fotoformato/access.log`) + GoAccess.

## 7. Arquitectura actual y comandos

*(Esta estructura puede cambiar conforme el fundador refactorice la codebase; actualizar esta sección si cambia significativamente).*

- `site/pages.js` y `site/page.html`: Generación de páginas estáticas, metadatos SEO, Open Graph, JSON-LD, FAQs, enlaces internos y `dist/sitemap.xml`.
- `src/presets.js`: Presets de foto de perfil (GitHub, Instagram, LinkedIn, Discord, X, Facebook, TikTok, YouTube, WhatsApp, Telegram).
- `src/engine/`: Motor de decodificación/codificación en cliente (`image-engine.js`, `formats.js`, `encoding.js`, `geometry.js`, `heif.js`, workers).
- `src/styles/` y `src/style.css`: Sistema de diseño «Revelado» (`tokens.css`, `primitives.css`, `workspace.css`).
- `src/ui/` y `src/main.js`: Interfaz del editor y flujo de descarga.
- `src/telemetry.js`: Eventos de Umami y Web Vitals.
- `scripts/seo-audit.mjs`, `scripts/telemetry-snapshot.mjs`, `scripts/seo-report.mjs`: Sistema de auditoría SEO, telemetría en vivo y tablero UX ↔ SEO.
- `.github/workflows/ci.yml`: checks de cada PR (reutilizable). `scripts/verify-deploy.mjs` y `.github/workflows/deploy.yml`: despliegue a la VPS solo en push a `main`, con verificación estricta en vivo y rollback automático.
- `scripts/cleanup-worktrees.mjs`: Limpieza segura de worktrees locales ya mergeados.
- `tests/photo-tools.spec.js`: Suite E2E con Playwright.

Requiere Node.js `^20.19.0` o `>=22.12.0`:

```sh
npm run dev                     # Servidor local (puerto 5174)
npm run build                   # Build estático y sitemap.xml en dist/
npm run preview                 # Previsualización de dist/
npm test                        # Suite Playwright completa
npm test -- --project=chromium  # Suite rápida en Chromium
npm run seo:audit               # Auditoría SEO de dist/ (-- --live / -- --competitors --write)
npm run telemetry:snapshot      # Telemetría en vivo de Umami + bots nginx (-- --write)
npm run seo:report              # Regenera docs/data/action-board.md
npm run seo:sync                # Ejecuta snapshot + competidores + tablero de golpe
npm run deploy:verify           # Verifica producción en vivo (páginas, SEO, assets, redirects, 404, Umami)
npm run worktree:clean          # Limpia worktrees locales ya mergeados (-- --dry-run)
```

Tras cambios en rutas, páginas públicas, motor o UI, verificar con `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium`.
