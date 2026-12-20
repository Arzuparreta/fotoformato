# AGENTS.md

Guía de coordinación para cualquier agente que trabaje en **FotoFormato** (`https://fotoformato.com`), tanto en desarrollo de producto/UX como en posicionamiento SEO y analítica.

## 1. Contexto y filosofía de trabajo

- **Qué es FotoFormato:** Herramienta web gratuita que convierte, comprime y recorta una foto en **un solo paso** dentro del navegador, sin subir imágenes a ningún servidor ni pedir registro. Coste marginal de servidor ~0 € porque todo corre en cliente.
- **Origen del proyecto:** El fundador es desarrollador experimentado en open source, pero este es su primer proyecto orientado a negocio/ingresos y **no quiere encargarse manualmente de jerga SEO**. Los agentes son responsables de leer los datos reales en vivo, mantener actualizada la estrategia y traducirla en indicaciones claras y accionables de UX y SEO.
- **Dirección maleable, sin contratos rígidos:** No imponer rigideces artificiales sobre arquitectura o UI; el producto evoluciona con los datos reales.
- **La única restricción real:** Mantener **coherencia continua entre el desarrollo de UX/producto y el trabajo de posicionamiento SEO**, respaldando siempre las decisiones con **datos verificables** (nunca inventar volúmenes de búsqueda ni suponer rankings).
- **Comunicación:** Hablar de tú a tú a nivel técnico, pero explicar decisiones de SEO, métricas o monetización en lenguaje claro, directo, sin humo y con números realistas.

## 2. Mapa de documentación y datos vivos (fuentes de verdad)

> **Alcance público vs local (`.gitignore`):** `docs/data/*` (excepto `docs/data/README.md`), `docs/seo-strategy.md`, `docs/seo-research.md` y `docs/decisions.md` permanecen **en local ignorados por git** y no se publican en el repositorio. En un entorno con esos archivos locales presentes, los agentes deben leerlos y actualizarlos igual que siempre para mantener la coherencia UX ↔ SEO y los datos vivos al día.

Antes de proponer o ejecutar cambios importantes, consulta el tablero vivo y los documentos correspondientes:

| Archivo | Qué contiene | Cuándo leerlo / actualizarlo |
| --- | --- | --- |
| `docs/data/action-board.md` *(local, ignorado en git)* | **Tablero automático de decisiones UX ↔ SEO** generado desde Umami, nginx, demanda, competidores, Search Console y las decisiones con evaluación vencida. | **Leer siempre al empezar**; regenerar con `npm run seo:sync` o `npm run seo:report`. |
| `docs/decisions.md` *(local, ignorado en git)* | **Registro de decisiones:** evidencia, hipótesis, métrica de éxito, fecha de evaluación y resultado de cada decisión de estrategia, SEO, UX o motor. | Leer antes de proponer algo que pueda estar ya decidido. **Toda decisión nueva se registra aquí.** |
| `docs/review-protocol.md` | Procedimiento de la revisión automática cada 14 días (datos → evaluación de decisiones → registro → PR si cambian archivos versionados). | Al ejecutar una revisión o cambiar las fuentes de datos. |
| `docs/data/demand-latest.json` *(local, ignorado en git)* | Autocompletado de Google en 6 mercados, clasificado en cubierto / planificado / sin decisión / fuera de alcance, con cambios desde la captura anterior. | Refrescar con `npm run demand:snapshot -- --write`. Prueba de existencia, no volumen. |
| `docs/data/gsc-latest.json` *(local, ignorado en git)* | Search Console: totales, consultas, páginas, consulta × página, países, sitemaps e indexación por URL. | Refrescar con `npm run gsc:snapshot -- --write` (token OAuth del MCP `google-search-console`). |
| `docs/data/lighthouse-latest.json` *(local, ignorado en git)* | Lighthouse móvil (laboratorio) de cada ruta indexable: puntuaciones, LCP, TBT, CLS y auditorías fallidas. | Refrescar con `npm run perf:audit -- --write`. |
| `docs/data/bing-latest.json` *(local, ignorado en git)* | Bing Webmaster Tools: impresiones, clics, consultas, páginas, rastreo, sitemaps y cuota de envío. | Refrescar con `npm run bing:snapshot -- --write` (lo hace `seo:sync`) y usarlo para decidir si toca `bing:sitemap -- --if-stale` o `bing:urls` (regla en §3). |
| `docs/data/bing-keywords-latest.json` *(local, ignorado en git)* | **Volúmenes reales de Bing** (impresiones semanales por consulta exacta y mercado). Solo Bing, no Google. | Añadir consultas con `npm run bing:keywords -- "consulta" … --country es --language es-ES --write`. |
| `docs/data/telemetry-latest.json` *(local, ignorado en git)* | Instantánea agregada (sin IPs ni PII) del embudo en Umami, Web Vitals, países y rastreadores (`Googlebot`, `Bingbot`, 404s) en nginx. | Refrescar con `npm run telemetry:snapshot -- --write` (`FOTOFORMATO_VPS` o `~/.config/fotoformato/vps-host`). |
| `docs/data/competitors-latest.json` *(local, ignorado en git)* | Benchmark en vivo (títulos, idiomas, palabras, schema, monetización) de 16 competidores líderes. | Refrescar con `npm run seo:audit -- --competitors --write`. |
| `docs/seo-strategy.md` *(local, ignorado en git)* | Estrategia viva de producto, SEO, monetización y reglas de decisión UX ↔ SEO. | Cuando cambie la dirección del producto, el enfoque de monetización o las reglas UX ↔ SEO. |
| `docs/seo-research.md` *(local, ignorado en git)* | **Registro vivo con fecha y datos verificables:** indexación, competencia real, backlog priorizado (UX vs SEO) e histórico de revisiones. | En cada revisión de datos o al lanzar/cambiar páginas o capacidades clave. |
| `docs/telemetry.md` | Arquitectura de analítica (Umami first-party sin cookies + nginx), eventos, embudo y umbrales. | Cuando cambien eventos en `src/telemetry.js` o la infraestructura de medición. |
| `docs/design-system.md` | Identidad **Revelado** (marca, paleta, logotipo), tokens de diseño (`src/styles/tokens.css`), primitivos (`src/styles/primitives.css`) e invariantes visuales. | Antes de diseñar o modificar componentes, layouts o nuevas verticales de producto. |
| `README.md` | Descripción técnica de capacidades actuales, formatos, arquitectura y ejecución local. | Cuando cambie de forma relevante el motor, los formatos o cómo se ejecuta/testea el repo. |

## 3. Cómo acceder a los datos reales (Protocolo para agentes)

Cualquier agente puede consultar los datos en vivo sin abrir paneles manuales:

```sh
# Refrescar todo: Umami + nginx bots + autocompletado + competidores + Search Console + Bing + Lighthouse + regenerar docs/data/action-board.md
npm run seo:sync

# Solo Search Console (API con el token del MCP google-search-console)
npm run gsc:snapshot -- --write

# Reenviar sitemap.xml a Search Console si la copia de Google está desfasada (token de escritura aparte)
npm run gsc:sitemap -- --if-stale

# Bing Webmaster Tools: reenviar el sitemap y las URLs nuevas solo si los datos muestran deriva (ver regla abajo)
npm run bing:sitemap -- --if-stale
npm run bing:urls
npm run bing:keywords -- "foto 3x4" "foto para pdf" --country br --language pt-BR --write

# Solo Lighthouse móvil sobre producción (o --local contra vite preview de dist/)
npm run perf:audit -- --write

# Solo demanda (autocompletado de Google por mercado)
npm run demand:snapshot -- --write

# Solo telemetría en vivo del VPS (últimos 30 días o --days 7)
npm run telemetry:snapshot -- --write

# Solo auditoría SEO local de dist/ (obligatoria antes de abrir PR que toque rutas/HTML)
npm run build && npm run seo:audit

# Verificar también producción en vivo
npm run seo:audit -- --live

# Regenerar el tablero si se añadieron CSVs de Search Console en docs/data/gsc/
npm run seo:report
```

- **Google Search Console:** `npm run gsc:snapshot -- --write` escribe `docs/data/gsc-latest.json` usando el token OAuth del MCP `google-search-console` (propiedad `sc-domain:fotoformato.com`). Para consultas puntuales (p. ej. página × país), usar el MCP directamente. Sin token: CSVs en `docs/data/gsc/`. El MCP es de solo lectura a propósito; la única escritura automatizada es `npm run gsc:sitemap` con su propio token (`docs/data/README.md`). Pedir la indexación de URLs concretas no tiene API: se lista para el fundador.
- **Envío a Bing (solo cuando los datos lo pidan):** IndexNow ya avisa a Bing de las URLs indexables en cada despliegue (`deploy.yml`). Las dos acciones de escritura (`npm run bing:sitemap -- --if-stale` y `npm run bing:urls`) no se ejecutan por rutina ni desde `seo:sync`: se deciden leyendo `docs/data/bing-latest.json`.
  1. **Sitemap desfasado:** si `sitemaps[0].urlCount` no coincide con el número de rutas indexables de `site/pages.js` (todas menos las que tienen `noindex`), o el sitemap lleva más de 7 días sin leerse (`sitemaps[0].lastCrawled`), ejecutar `npm run bing:sitemap -- --if-stale`.
  2. **URLs nuevas sin indexar:** si hay rutas publicadas después de `bing-latest.json.capturedAt` que no aparecen en `pages`, o `crawl.crawledPages` sigue en 0 dos revisiones después de publicarlas, ejecutar `npm run bing:urls` una sola vez. Envía todas las rutas indexables hasta la cuota de `quota.daily`; no acepta una lista parcial.
  3. **Cuota:** `bing:urls` consume la cuota diaria/mensual de Bing (100/día y 2.300/mes en esta cuenta); IndexNow no. No ejecutarlo dos veces el mismo día ni pegar las URLs a mano en la interfaz sin comprobar la cuota, porque la interfaz y la API comparten la misma cola.
  4. **Si tras dos revisiones sigue sin indexar:** no se reintenta a ciegas. Se anota en `docs/seo-research.md` y se lista para que el fundador lo revise en Bing Webmaster Tools → *URL Submission*.
- **Visitar producción sin ensuciar la analítica:** abrir primero `https://fotoformato.com/?notrack` en ese navegador (también con `preview_*` o Playwright). Las visitas a previews y `localhost` ya no cuentan (`data-domains`).
- **La métrica de SEO en Umami son las visitas desde buscadores** (`totals.organic_pageviews`, `organicByPage`), no el total de pageviews.
- **Volúmenes de búsqueda:** `npm run bing:keywords` da impresiones semanales reales en Bing por consulta exacta y mercado (clave en `~/.config/fotoformato/bing-api-key`). Son volúmenes de Bing, no de Google: sirven para comparar intenciones y mercados entre sí. Para volúmenes de Google, **DataForSEO MCP** (o **Ahrefs MCP**) si está configurado, o Keyword Planner.

## 4. Cómo se orquestan UX y SEO (sin fricción)

### Si trabajas en UX, UI o refactor del código
Tienes libertad para mejorar o reescribir el editor, pero sigue estas reglas:
1. **Lee `docs/data/action-board.md`, `docs/decisions.md`, `docs/seo-research.md` y `docs/design-system.md` antes de empezar:** ahí están las prioridades respaldadas por demanda real (orden vigente, D-2026-12-06-07: 1. presets de documento + lámina imprimible (hecho, D-2026-12-06-09), 2. exportar a PDF (hecho, D-2026-12-06-10), 3. redimensionar px/% + relleno para WhatsApp (hecho, D-2026-12-06-11), 4. lotes (hecho, D-2026-12-06-12), 5. `/pt/` (hecho, D-2026-12-06-13); ampliar idiomas solo con volúmenes validados), cualquier caída real de conversión y los primitivos visuales «Revelado» que debes reutilizar.
2. **Mantén las URLs públicas coherentes:** si renombras o eliminas una ruta publicada, añade redirección `301` y actualiza `site/pages.js`, `sitemap.xml` y `docs/seo-research.md`.
3. **Conserva los invariantes SEO validados por `npm run seo:audit`:** `<title>` ≤ 60 caracteres con `online gratis` (`online grátis` en `/pt/`), `<html lang>` e `hreflang` correctos, `<h1>` único, sin `<h2>` ocultos dentro del editor, Open Graph, JSON-LD (`WebApplication` + `BreadcrumbList` + `FAQPage`), atajos contextuales y **guía propia debajo del editor** (`site/content.js`): la herramienta ocupa la primera pantalla; debajo, un texto corto (≥ 120 palabras) con solo información que no es evidente para esa búsqueda (datos medidos, requisitos, dudas reales; nunca pasos obvios tipo «elige la foto y pulsa el botón») y FAQs visibles idénticas a `FAQPage`, y menos de un 35 % de texto compartido con cualquier otra guía. Las cifras de las guías salen de mediciones reales del motor (`benchmark` en `site/content.js` y `docs/seo-research.md` §1).
4. **Precarga real por página:** cada ruta dedicada debe abrir el editor ya configurado para esa tarea.
5. **No rompas la privacidad ni el embudo mínimo:** nunca subir fotos a servidor ni enviar nombres de archivo, metadatos o bytes exactos en telemetría; conservar `file_selected`, `export_ok`, `download_click`, `file_fail` y `export_fail`.
6. **Registra la decisión:** si tu cambio altera el comportamiento del motor, la UX de forma visible, una regla o el orden del backlog, añade una entrada en `docs/decisions.md` con evidencia, hipótesis, métrica de éxito y fecha de evaluación.

### Si trabajas en SEO, keywords o analítica
1. **Empieza siempre con datos vivos:** ejecuta `npm run seo:sync` (o lee `docs/data/`) antes de proponer cambios. Nunca inventes volúmenes ni suposiciones.
2. **Aplica las reglas de decisión de `docs/seo-strategy.md` (sección 4):** respeta los umbrales de ruido (`≥ 100` impresiones en GSC, `≥ 30` pageviews en Umami).
3. **Alinea el backlog SEO con la UX real:** no abras páginas para intenciones que la UX todavía no resuelve bien; anótalas primero como prerequisito de UX en `docs/seo-research.md`.
4. **Cero spam / cero páginas clónicas / cero reseñas falsas:** prioriza huecos reales donde el editor aporte ventaja clara y nunca añadas `AggregateRating` sin reseñas reales.
5. **Mantén al día `docs/seo-research.md`, `docs/decisions.md` y `docs/data/action-board.md`** con fecha y evidencia verificable. Las revisiones periódicas siguen `docs/review-protocol.md`.
6. **El autocompletado prueba que una búsqueda existe, no su volumen.** Google Trends tampoco da volúmenes (interés relativo 0–100). Para abrir verticales o idiomas, validar volúmenes con Keyword Planner, DataForSEO o las impresiones reales de Bing Webmaster Tools; nunca con «volúmenes estimados» a partir de Trends.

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

- **Sitio en vivo:** `https://fotoformato.com` desplegado en VPS propio con `nginx` (destino SSH local en `~/.config/fotoformato/vps-host` o `FOTOFORMATO_VPS`). Los despliegues siguen releases atómicos en `/var/www/fotoformato/releases/<release>` apuntados por el symlink `/var/www/fotoformato/current`.
- **CI y despliegue (GitHub Actions):** las PRs son el árbol de trabajo y **nunca despliegan**. `.github/workflows/ci.yml` ejecuta `build + seo:audit + Playwright (Chromium)` en cada PR (un push nuevo a la misma PR cancela la ejecución anterior). `.github/workflows/deploy.yml` solo se dispara con push a `main` (mergear una PR o push directo) o a mano (`workflow_dispatch`, solo despliega si se lanza sobre `main`): reutiliza el mismo job de `ci.yml`, despliega de forma atómica con el usuario dedicado `fotoformato` (`VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`) y ejecuta `scripts/verify-deploy.mjs` contra `https://fotoformato.com` (comprobando `release.json` exacto del commit, todas las rutas/SEO, bundles JS/CSS, tipos MIME, redirecciones, 404 y proxy de Umami). Si la verificación en vivo falla, hace rollback automático al release anterior y falla el check.
- **nginx (`/etc/nginx/sites-available/fotoformato`):** el `mime.types` de nginx 1.24 de Ubuntu no conoce `.webmanifest`; el bloque `location = /manifest.webmanifest` fija `application/manifest+json` (lo comprueba `verify-deploy.mjs`).
- **Google Search Console:** Registrado y activo (`sc-domain:fotoformato.com`; snapshot local en `docs/data/gsc-latest.json`).
- **IndexNow:** clave pública en `public/<clave>.txt`; `deploy.yml` ejecuta `scripts/indexnow.mjs` tras verificar producción (no bloqueante). Bing Webmaster Tools dado de alta: el reenvío del sitemap (`npm run bing:sitemap -- --if-stale`) y el envío de URLs nuevas (`npm run bing:urls`) solo se ejecutan cuando `docs/data/bing-latest.json` muestra deriva o URLs sin indexar (regla en §3); clave de API local en `~/.config/fotoformato/bing-api-key`.
- **Revisión automática:** tarea programada cada 14 días que ejecuta `docs/review-protocol.md`, actualiza en local `docs/data/*`, `docs/decisions.md`, `docs/seo-research.md` y `docs/seo-strategy.md` (ignorados en git) y solo abre PR si modifica algún archivo versionado (p. ej. `scripts/demand-snapshot.mjs`).
- **Analítica:** Umami self-hosted first-party (`fotoformato.com/m/script.js`, `data-domains="fotoformato.com"`, exclusión con `?notrack`), sin cookies + logs de nginx (`/var/log/nginx/fotoformato/access.log`) + GoAccess.

## 7. Arquitectura actual y comandos

*(Esta estructura puede cambiar conforme el fundador refactorice la codebase; actualizar esta sección si cambia significativamente).*

- `site/pages.js` y `site/page.html`: Generación de páginas estáticas, metadatos SEO, Open Graph, JSON-LD, enlaces internos y `dist/sitemap.xml`. Cada ruta necesita además un `index.html` mínimo en su carpeta de la raíz del repo (entrada de Vite).
- `site/content.js`: guías y FAQs de cada página (renderizadas bajo el editor y en `FAQPage`) y la tabla `benchmark` de mediciones reales del motor.
- `src/presets.js`: Presets de foto de perfil (GitHub, Instagram, LinkedIn, Discord, X, Facebook, TikTok, YouTube, WhatsApp, Telegram) y de documento (`documentPresets`: visa EE. UU., carnet 26 × 32 mm, 3 × 4 cm, 4 × 4 cm, tamaño infantil 2,5 × 3 cm y tamaño pasaporte 3,5 × 4,5 cm, con tamaño de impresión).
- `src/engine/pdf.js`: PDF de una página (A4 o Carta) que envuelve el JPG del motor sin recodificarlo; formato de salida `pdf` en `formats.js`.
- `src/i18n.js`: diccionario español → portugués de Brasil. `site/pages.js` lo aplica al HTML de las páginas con `lang: 'pt'` y `src/main.js` traduce en vivo el texto que escribe el editor. Las páginas `/pt/` enlazan a su versión en español (`alternate`) con `hreflang`. Todo texto nuevo de la interfaz necesita su traducción aquí.
- `src/engine/zip.js`: ZIP sin recompresión para descargar varias fotos a la vez (hasta 30, `prepareBatch` en `src/main.js`).
- `src/engine/print-sheet.js`: lámina 10 × 15 cm a 300 ppp con copias a tamaño real de la foto de documento.
- `src/engine/`: Motor de decodificación/codificación en cliente (`image-engine.js`, `formats.js`, `encoding.js`, `geometry.js`, `heif.js`, workers).
- `src/styles/` y `src/style.css`: Sistema de diseño «Revelado» (`tokens.css`, `primitives.css`, `workspace.css`).
- `src/ui/` y `src/main.js`: Interfaz del editor y flujo de descarga.
- `src/telemetry.js`: Eventos de Umami y Web Vitals.
- `scripts/seo-audit.mjs`, `scripts/telemetry-snapshot.mjs`, `scripts/demand-snapshot.mjs`, `scripts/gsc-snapshot.mjs`, `scripts/gsc-sitemap.mjs`, `scripts/gsc-authorize.mjs`, `scripts/bing-webmaster.mjs`, `scripts/lighthouse-audit.mjs`, `scripts/seo-report.mjs`: auditoría SEO (incluidas guías, FAQs y duplicados), telemetría en vivo, demanda del autocompletado, Search Console (lectura y reenvío del sitemap), Bing Webmaster Tools (datos, sitemap y volúmenes), Lighthouse móvil y tablero UX ↔ SEO.
- `scripts/indexnow.mjs`: aviso de URLs a Bing/IndexNow tras cada despliegue.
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
npm run demand:snapshot         # Autocompletado de Google por mercado (-- --write)
npm run gsc:snapshot            # Search Console: rendimiento, países, indexación por URL (-- --write)
npm run gsc:sitemap             # Reenvía sitemap.xml a Search Console (-- --if-stale / --dry-run)
npm run gsc:authorize           # Consentimiento OAuth de Google: -- --write (token del sitemap) / -- --readonly (token del MCP)
npm run bing:snapshot           # Bing Webmaster Tools: tráfico, consultas, rastreo, sitemaps (-- --write)
npm run bing:sitemap            # Reenvía sitemap.xml a Bing (-- --if-stale / --dry-run)
npm run bing:keywords           # Volúmenes reales de Bing: -- "consulta" … --country es --language es-ES --write
npm run perf:audit              # Lighthouse móvil de las rutas indexables (-- --write / --local / --routes)
npm run seo:sync                # Ejecuta telemetría + demanda + competidores + Search Console + Bing + Lighthouse + tablero
npm run indexnow                # Avisa a Bing/IndexNow de las URLs indexables (-- --dry-run)
npm run deploy:verify           # Verifica producción en vivo (páginas, SEO, assets, redirects, 404, Umami)
npm run worktree:clean          # Limpia worktrees locales ya mergeados (-- --dry-run)
```

Tras cambios en rutas, páginas públicas, motor o UI, verificar con `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium`.
