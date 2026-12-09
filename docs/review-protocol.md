# Protocolo de revisión automática de datos y estrategia

Este es el procedimiento que ejecuta la **revisión programada cada 14 días** y que cualquier agente en el entorno local puede lanzar a mano. Su objetivo: que los datos locales de `docs/data/` estén al día, que cada decisión de `docs/decisions.md` se evalúe en su fecha y que la estrategia cambie solo cuando los datos lo justifiquen.

Una revisión **no implementa funcionalidades**. Refresca datos locales, evalúa, registra y propone. Los cambios de producto se abren como PRs separadas siguiendo `AGENTS.md`.

> **Archivos locales (`.gitignore`):** `docs/data/*` (excepto `docs/data/README.md`), `docs/decisions.md`, `docs/seo-research.md` y `docs/seo-strategy.md` viven solo en el checkout local y no se commitean al repositorio público.

## 0. Preparación

1. `git fetch origin --prune` y verificar `main` (abrir worktree + rama `data/review-AAAA-MM-DD` solo si hará falta modificar algún archivo versionado como `scripts/demand-snapshot.mjs`; la actualización de los docs de negocio e instantáneas queda en el entorno local).
2. `npm ci` y `npm run worktree:clean`.
3. Leer `docs/data/action-board.md`, `docs/decisions.md`, `docs/seo-strategy.md` y la última entrada de `docs/seo-research.md` §4 en local.

## 1. Refrescar datos

1. `npm run seo:sync` (Umami + nginx + autocompletado + competidores + Search Console + Lighthouse + tablero). Requiere acceso SSH a la VPS y el token OAuth del MCP `google-search-console` (`~/.config/mcp-gsc/token.json`); si falla un paso, anotar cuál y seguir con el resto (`npm run telemetry:snapshot -- --write`, `npm run demand:snapshot -- --write`, `npm run seo:audit -- --competitors --write`, `npm run gsc:snapshot -- --write`, `npm run perf:audit -- --write`).
2. **Search Console** lo captura `npm run gsc:snapshot -- --write` (API de Search Console con el token del MCP, últimos 28 días terminando 3 días antes de hoy, inspección de todas las URLs indexables y sitemaps). Si el token ha caducado, el script avisa sin escribir: el fundador ejecuta `npm run gsc:authorize -- --readonly` y se repite. **Solo si el script no puede usarse**, escribir el archivo a mano con el MCP `google-search-console`, propiedad `sc-domain:fotoformato.com`:
   - `get_performance_overview` → `totals`.
   - `get_search_analytics` con `dimensions=query` (`row_limit` 200) → `queries`.
   - `get_search_analytics` con `dimensions=page` → `pages`.
   - `get_search_analytics` con `dimensions=query,page` (`row_limit` 500) → `queryPages`.
   - `batch_url_inspection` de todas las URLs indexables de `site/pages.js` → `indexing` (`inspected`, `indexed`, URLs no indexadas con su `coverage_state`).
   - `get_sitemaps` → anotar estado y `indexed_urls` en `indexing.notes`.
   - Escribir `docs/data/gsc-latest.json` con este formato (CTR como fracción, 0,025 = 2,5 %):

     ```json
     {
       "capturedAt": "ISO-8601",
       "source": "Search Console MCP (google-search-console), property sc-domain:fotoformato.com",
       "startDate": "AAAA-MM-DD",
       "endDate": "AAAA-MM-DD",
       "totals": { "clicks": 0, "impressions": 0, "ctr": 0, "position": 0 },
       "queries": [{ "key": "consulta", "clicks": 0, "impressions": 0, "ctr": 0, "position": 0 }],
       "pages": [{ "key": "https://fotoformato.com/ruta/", "clicks": 0, "impressions": 0, "ctr": 0, "position": 0 }],
       "queryPages": [{ "query": "consulta", "page": "https://fotoformato.com/ruta/", "clicks": 0, "impressions": 0, "ctr": 0, "position": 0 }],
       "indexing": { "inspected": 0, "indexed": 0, "lastCrawled": "AAAA-MM-DD", "notes": "" }
     }
     ```
   - El script añade además `countries`, `devices`, `byDate`, `sitemaps` e `indexing.notIndexed` / `indexing.canonicalMismatches`.
   - Si ni el script ni el MCP funcionan, dejar el archivo anterior y anotarlo en el registro de la revisión.
3. `npm run seo:report` para regenerar `docs/data/action-board.md` con Search Console incluido.
4. `npm run build && npm run seo:audit -- --live` para comprobar que producción sirve lo que dice `site/pages.js`.

## 2. Evaluar decisiones vencidas

Para cada decisión listada en la sección 2 del tablero (`Evaluar` ≤ hoy y estado `pendiente` o `aplazada`):

1. Calcular la métrica de éxito de esa decisión con los datos recién capturados. Citar la fuente exacta (archivo y campo, o herramienta MCP).
2. Si la muestra no llega a los umbrales (≥ 100 impresiones en GSC, ≥ 30 visitas desde buscadores en Umami), estado `aplazada` y nueva fecha de evaluación (+14 o +28 días).
3. Si hay muestra: `confirmada`, `ajustada` (con la nueva regla) o `revertida` (enlazando la decisión que la sustituye). Escribir el **Resultado** con números.
4. Nunca borrar el texto original de una decisión.

## 3. Buscar señales nuevas

Revisar, en este orden, y convertir cada hallazgo en una decisión nueva en `docs/decisions.md` o en una línea del backlog de `docs/seo-research.md` §3:

1. **Indexación:** URLs no indexadas o que pierden la indexación (`indexing.notIndexed`), canónicas elegidas por Google distintas de la nuestra (`indexing.canonicalMismatches`), errores del sitemap o sitemap sin releer (`sitemaps`).
   - **Sitemaps:** ejecutar `npm run gsc:sitemap -- --if-stale` y `npm run bing:sitemap -- --if-stale` en cada revisión. Los scripts solo envían si hay deriva entre la copia y el sitemap en vivo o más de 7 días sin lectura, así que repetirlo no gasta cuota.
   - **URLs nuevas en Bing:** con `docs/data/bing-latest.json`, si hay rutas publicadas después de `capturedAt` que no aparecen en `pages`, o `crawl.crawledPages` sigue en 0 tras dos revisiones, ejecutar `npm run bing:urls` una vez. Envía todas las rutas indexables hasta `quota.daily` (100/día en esta cuenta) y consume cuota, a diferencia de IndexNow; no repetirlo el mismo día ni en la revisión siguiente si no ha habido rutas nuevas.
   - **Google:** las URLs que sigan sin indexar en dos revisiones seguidas se listan en la descripción de la PR para que el fundador pida su indexación a mano (no hay API para eso).
2. **Rendimiento de laboratorio:** rutas con Lighthouse móvil por debajo de los umbrales (`docs/data/lighthouse-latest.json`, tablero §10) o con auditorías SEO fallidas.
3. **Canibalización:** consultas con dos URLs nuestras con ≥ 10 impresiones (el tablero las lista).
4. **CTR bajo:** páginas con ≥ 100 impresiones, posición ≤ 15 y CTR < 2,5 % → proponer nuevo `<title>`/`meta description` comparando con `docs/data/competitors-latest.json`.
5. **Consultas en posiciones 5–20 con ≥ 100 impresiones:** decidir si merecen sección en la guía de su página o página propia.
6. **Demanda:** búsquedas `gap` y cambios del autocompletado (`docs/data/demand-latest.json` → `changes`). Clasificarlas en `scripts/demand-snapshot.mjs` (regla `RULES`) para que la siguiente captura ya las trate como cubiertas, planificadas o fuera de alcance.
7. **Embudo (solo con ≥ 30 visitas desde buscadores por página):** `download_click / pageview` < 25 % o `file_fail`/`export_fail` > 5 % → tarea de UX o motor, no de SEO.
8. **Rastreo:** Bingbot y bots de IA en nginx tras los despliegues (IndexNow, D-2026-12-06-06); rastreo, URLs en índice y errores de Bing (`docs/data/bing-latest.json` → `crawl`); 404 legítimos.
   - **Volúmenes:** antes de proponer páginas o idiomas nuevos, consultar sus búsquedas con `npm run bing:keywords -- … --write` en cada mercado y citar `bing-keywords-latest.json`. Es volumen de Bing: compara intenciones y mercados, no sustituye a Keyword Planner o DataForSEO para Google.
9. **Idiomas (D-2026-12-06-13):** impresiones de las páginas `/pt/` con el país `BRA` en GSC (`countries` da el total por país; el cruce página × país se consulta con el MCP); consultas en portugués que caen en páginas españolas o al revés (`hreflang` mal resuelto).
10. **Competencia:** cambios de títulos, idiomas o monetización en `competitors-latest.json` que afecten a la estrategia.

## 4. Registrar y entregar

1. Actualizar en local `docs/seo-research.md` §4 (con fuentes refrescadas, números clave, decisiones evaluadas, señales nuevas y propuestas), `docs/seo-strategy.md` y `docs/decisions.md` si procede, y dejar las instantáneas regeneradas en `docs/data/`.
2. Como `docs/data/*`, `docs/decisions.md`, `docs/seo-research.md` y `docs/seo-strategy.md` están ignorados por `.gitignore`, **solo abrir PR (`data: revisión AAAA-MM-DD`) si la revisión modifica archivos versionados** (p. ej. `scripts/demand-snapshot.mjs` para reclasificar reglas `RULES`).
3. Cuando exista esa PR con cambios versionados: commit sin líneas de atribución a asistentes de IA, push y verificar `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium`. En la descripción, incluir un resumen de 5–10 líneas en lenguaje claro para el fundador.

## 5. Lo que una revisión nunca hace

- Inventar volúmenes de búsqueda o posiciones. El autocompletado prueba existencia, no volumen.
- Cambiar títulos, descripciones o URLs por debajo de los umbrales de ruido.
- Desplegar a producción: eso solo ocurre al mergear en `main`.
- Visitar producción sin `?notrack`.
- Reenviar URLs o el sitemap a Bing sin haber comprobado antes la deriva real en `docs/data/bing-latest.json` (regla en `AGENTS.md` §3).
