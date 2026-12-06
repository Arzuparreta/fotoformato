# Datos vivos de SEO y telemetría (`docs/data/`)

Esta carpeta almacena instantáneas agregadas (sin IPs, sin nombres de archivo ni datos personales) que cualquier agente del repositorio puede leer o refrescar para tomar decisiones de UX y SEO basadas en rendimiento real.

## Archivos

| Archivo | Quién lo genera | Qué contiene |
| --- | --- | --- |
| `action-board.md` | `npm run seo:report` | **Tablero principal de decisiones UX ↔ SEO.** Traduce los datos reales en indicaciones concretas para agentes de SEO y de UX. |
| `telemetry-latest.json` | `npm run telemetry:snapshot -- --write` | Embudo real de Umami por página, motivos de fallo, presets, Core Web Vitals, países/dispositivos y rastreadores (Googlebot, Bingbot, IA) + 404s de nginx. |
| `competitors-latest.json` | `npm run seo:audit -- --competitors --write` | Foto en vivo de `<title>`, `<h1>`, idiomas (`hreflang`), palabras, schema y señales de monetización de los competidores de referencia. |
| `demand-latest.json` | `npm run demand:snapshot -- --write` | Autocompletado de Google en 6 mercados (es-ES, es-MX, es-CO, es-AR, pt-BR, en-US), cada sugerencia clasificada en `covered`, `planned`, `gap` u `off-topic`, recuento por elemento del backlog y cambios desde la captura anterior. Prueba de existencia, no volumen. |
| `gsc-latest.json` | El agente de revisión desde el MCP `google-search-console` (`docs/review-protocol.md`) | Totales, consultas, páginas, consulta × página (canibalización) e indexación por URL. Fuente preferente de Search Console para `seo:report`. |
| `gsc/*.csv` | Exportación manual desde Search Console | Alternativa a `gsc-latest.json` cuando no hay MCP. |

## Comandos rápidos

```sh
# 1. Refrescar todo de golpe (Umami + nginx + autocompletado + competidores + tablero de acciones)
npm run seo:sync

# 2. Solo auditoría SEO local de dist/ (útil antes de cada PR)
npm run build && npm run seo:audit

# 3. Comprobar también producción en vivo
npm run seo:audit -- --live

# 4. Solo telemetría en vivo del VPS (últimos 7 o 30 días)
npm run telemetry:snapshot -- --days 7 --write
```

## Cómo añadir datos de Google Search Console o volúmenes de búsqueda

1. **Google Search Console (gratis, prioridad #1):**
   - **Opción recomendada (automática):** conectar un servidor MCP open-source de Search Console (p. ej. `mcp-gsc` con OAuth de tu cuenta de Google) para que los agentes consulten impresiones/CTR/indexación directamente.
   - **Opción manual (sin configuración):** en Search Console → *Rendimiento* → *Exportar (CSV)* y copiar los archivos (`Consultas.csv` / `Páginas.csv` o `Queries.csv` / `Pages.csv`) dentro de `docs/data/gsc/`, luego ejecutar `npm run seo:report`.
2. **Bing Webmaster Tools (gratis, prioridad #2):**
   - Dar de alta `https://fotoformato.com/` para activar **IndexNow** y obtener datos reales de búsqueda en Bing/ChatGPT/Copilot.
3. **Volúmenes exactos y dificultad de keywords (cuando se quiera escalar a nuevas verticales/idiomas):**
   - **DataForSEO MCP** (pago por uso, sin suscripción fija) o exportación CSV de **Google Keyword Planner** (gratis).
