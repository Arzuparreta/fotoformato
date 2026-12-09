# Datos vivos de SEO y telemetría (`docs/data/`)

> **Solo en local (`.gitignore`):** este `README.md` está versionado como documentación del pipeline, mientras que las instantáneas generadas (`*.json`, `action-board.md` y `gsc/*.csv`) permanecen ignoradas por git en el entorno local para no publicar métricas operativas en el repositorio público.

Esta carpeta almacena instantáneas agregadas (sin IPs, sin nombres de archivo ni datos personales) que cualquier agente del entorno local puede leer o refrescar para tomar decisiones de UX y SEO basadas en rendimiento real.

## Archivos

| Archivo | Quién lo genera | Qué contiene |
| --- | --- | --- |
| `action-board.md` | `npm run seo:report` | **Tablero principal de decisiones UX ↔ SEO.** Traduce los datos reales en indicaciones concretas para agentes de SEO y de UX. |
| `telemetry-latest.json` | `npm run telemetry:snapshot -- --write` | Embudo real de Umami por página, motivos de fallo, presets, Core Web Vitals, países/dispositivos y rastreadores (Googlebot, Bingbot, IA) + 404s de nginx. |
| `competitors-latest.json` | `npm run seo:audit -- --competitors --write` | Foto en vivo de `<title>`, `<h1>`, idiomas (`hreflang`), palabras, schema y señales de monetización de los competidores de referencia. |
| `demand-latest.json` | `npm run demand:snapshot -- --write` | Autocompletado de Google en 6 mercados (es-ES, es-MX, es-CO, es-AR, pt-BR, en-US), cada sugerencia clasificada en `covered`, `planned`, `gap` u `off-topic`, recuento por elemento del backlog y cambios desde la captura anterior. Prueba de existencia, no volumen. |
| `gsc-latest.json` | `npm run gsc:snapshot -- --write` (API de Search Console con el token OAuth del MCP `google-search-console`) | Totales, consultas, páginas, consulta × página (canibalización), países, dispositivos, serie diaria, sitemaps e indexación por URL (URLs no indexadas y canónicas distintas). Fuente preferente de Search Console para `seo:report`. |
| `lighthouse-latest.json` | `npm run perf:audit -- --write` | Lighthouse móvil (laboratorio) de cada ruta indexable en producción: puntuaciones de rendimiento, accesibilidad, buenas prácticas y SEO; LCP, FCP, TBT, CLS, Speed Index, peso y auditorías fallidas. |
| `bing-latest.json` | `npm run bing:snapshot -- --write` | Bing Webmaster Tools, últimos 28 días: impresiones y clics por día, consultas y páginas (impresiones, clics, CTR, posición), rastreo (páginas rastreadas, en índice, errores), sitemaps y cuota de envío de URLs. |
| `bing-keywords-latest.json` | `npm run bing:keywords -- "consulta" … --country es --language es-ES --write` | **Volúmenes reales de Bing:** impresiones semanales de la consulta exacta por mercado (`GetKeywordStats`, ~25 semanas). Se acumulan entre ejecuciones. Solo Bing: compara intenciones y mercados entre sí, no da el volumen de Google; 0 = por debajo del umbral de Bing. |
| `gsc/*.csv` | Exportación manual desde Search Console | Alternativa a `gsc-latest.json` cuando no hay MCP. |

## Comandos rápidos

```sh
# 1. Refrescar todo de golpe (Umami + nginx + autocompletado + competidores + Search Console + Lighthouse + tablero)
npm run seo:sync

# 2. Solo auditoría SEO local de dist/ (útil antes de cada PR)
npm run build && npm run seo:audit

# 3. Comprobar también producción en vivo
npm run seo:audit -- --live

# 4. Solo telemetría en vivo del VPS (últimos 7 o 30 días)
npm run telemetry:snapshot -- --days 7 --write

# 5. Solo Search Console (28 días; --days 7, --no-inspect para no inspeccionar URLs)
npm run gsc:snapshot -- --write

# 6. Bing Webmaster Tools: datos del sitio, reenvío del sitemap, URLs nuevas y volúmenes por consulta
npm run bing:snapshot -- --write
npm run bing:sitemap -- --if-stale
npm run bing:urls                # solo si hay URLs nuevas sin indexar; consume cuota
npm run bing:keywords -- "comprimir imagem" "foto 3x4" --country br --language pt-BR --write

# 7. Solo Lighthouse móvil (producción con ?notrack; --local contra vite preview de dist/; --routes /,/foto-carnet/)
npm run perf:audit -- --write
```

## Cómo añadir datos de Google Search Console o volúmenes de búsqueda

1. **Google Search Console (gratis, prioridad #1):**
   - **Opción automática (activa):** `npm run gsc:snapshot -- --write` usa el token OAuth del MCP `google-search-console` (`mcp-search-console`, `~/.config/mcp-gsc/token.json`, solo lectura). Variables: `GSC_TOKEN_FILE` y `GSC_SITE_URL` (por defecto `sc-domain:fotoformato.com`). El script refresca el token en memoria y nunca reescribe ese archivo. Sin token, avisa y no toca `gsc-latest.json`.
   - **Reenviar el sitemap (escritura):** `npm run gsc:sitemap -- --if-stale`. Usa un token aparte con alcance `webmasters` en `~/.config/fotoformato/gsc-write-token.json` (variable `GSC_WRITE_TOKEN_FILE`), creado una sola vez por el fundador con `npm run gsc:authorize -- --write` (si el navegador está en otro equipo, la redirección final a `http://127.0.0.1:<puerto>/?state=…&code=…` falla allí: copiar esa dirección completa y hacer `curl '<dirección>'` en el ordenador donde corre el script, en menos de 15 minutos) usando el cliente OAuth de `~/.config/fotoformato/gsc-oauth.json` (`GSC_OAUTH_CLIENT_SECRETS_FILE`). La app OAuth debe estar **publicada (En producción)** en Google Cloud: en modo *Prueba*, los tokens de actualización caducan a los 7 días. El MCP sigue en solo lectura a propósito. Para renovar el token de solo lectura (el del MCP y `gsc:snapshot`): `npm run gsc:authorize -- --readonly`; la herramienta `reauthenticate` del MCP falla cuando el proceso del MCP no puede abrir un navegador, y borra el token antes de fallar.
   - **Pedir la indexación de una URL:** solo a mano en Search Console → *Inspección de URLs* (ninguna API lo permite para estas páginas).
   - **Opción manual (sin configuración):** en Search Console → *Rendimiento* → *Exportar (CSV)* y copiar los archivos (`Consultas.csv` / `Páginas.csv` o `Queries.csv` / `Pages.csv`) dentro de `docs/data/gsc/`, luego ejecutar `npm run seo:report`.
2. **Bing Webmaster Tools (gratis, prioridad #2):**
   - Dado de alta el 2026-12-06 (importado desde Search Console). Las URLs nuevas llegan a Bing por IndexNow en cada despliegue (`scripts/indexnow.mjs`).
   - Clave de API en `~/.config/fotoformato/bing-api-key` (permisos 600) o `BING_API_KEY`; se crea en Bing Webmaster Tools → engranaje (Configuración) → *Acceso a la API*. `scripts/bing-webmaster.mjs` nunca la imprime.
   - `npm run bing:snapshot -- --write` (lo ejecuta `seo:sync`), `npm run bing:sitemap -- --if-stale` (reenvía el sitemap si la copia de Bing tiene otro número de URLs o lleva más de 7 días sin leerse) y `npm run bing:keywords -- "consulta" … --country br --language pt-BR --write` (volúmenes reales de Bing por mercado).
   - `npm run bing:urls` (SubmitUrlbatch) **solo cuando haga falta**: rutas publicadas después de `bing-latest.json.capturedAt` que no aparezcan en `pages`/`crawl`, o `crawl.crawledPages` en 0 tras varias revisiones. Envía todas las indexables hasta `quota.daily` y consume la cuota diaria/mensual (100/día, 2.300/mes), a diferencia de IndexNow. Regla completa en `AGENTS.md` §3.
3. **Volúmenes exactos y dificultad de keywords (cuando se quiera escalar a nuevas verticales/idiomas):**
   - **Bing (gratis, ya activo):** `npm run bing:keywords` da impresiones semanales reales en Bing. Es la única cifra de volumen verificable sin coste; vale para ordenar intenciones y mercados, no como volumen de Google.
   - **DataForSEO MCP** (pago por uso, sin suscripción fija) o exportación CSV de **Google Keyword Planner** (gratis) para volúmenes de Google.
   - Google Trends y el autocompletado **no dan volúmenes**: Trends da interés relativo 0–100 y el autocompletado solo prueba que la búsqueda existe. Ninguna cifra derivada de ellos (multiplicadores, «volúmenes estimados») cuenta como volumen en este repositorio.
