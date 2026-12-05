# Tablero de Decisiones UX ↔ SEO (Generado automáticamente)

> **Última actualización:** 2026-12-05 · Generado por `npm run seo:report` a partir de datos reales en `docs/data/`.
> Cualquier agente que entre al repositorio debe leer este tablero junto con `docs/seo-strategy.md` y `docs/seo-research.md` antes de proponer trabajo de UX o SEO.

## 1. Estado de las fuentes de datos

| Fuente | Estado | Detalle |
| --- | --- | --- |
| Umami + Nginx (VPS) | Activo (2026-12-05) | 9 pageviews, 0 descargas, 776 reqs nginx |
| Benchmark competidores | Activo (2026-12-05) | 16/16 competidores verificados en vivo |
| Google Search Console | Pendiente de datos | Conectar GSC MCP o exportar CSVs a `docs/data/gsc/` |

## 2. Indicaciones activas para agentes de SEO

- **Rastreo activo:** Googlebot ya ha registrado 31 peticiones (/, /robots.txt). Seguir vigilando indexación e impresiones en Search Console.
- **Bing / ChatGPT Search:** Sin rastreo de Bingbot todavía. Dar de alta `fotoformato.com` en Bing Webmaster Tools (gratis) para activar IndexNow y visibilidad en Bing/Copilot/ChatGPT.
- **Rutas 404 legítimas detectadas en nginx:** `/favicon.ico` (7). Evaluar redirección 301 o nueva herramienta.
- **Referencia competitiva (16 líderes analizados el 2026-12-05):** 13/16 destacan «gratis/free», 11/16 operan en múltiples idiomas (`hreflang`), y 10/16 combinan anuncios con plan de pago/freemium.

## 3. Indicaciones activas para agentes de UX / Producto

- **Tráfico aún por debajo del umbral estadístico (9/30 pageviews en Umami):** no optimizar todavía por ruido de conversión; priorizar las capacidades de UX que desbloquean demanda SEO y monetización (1. procesamiento por lotes/batch, 2. redimensionar en píxeles + recortar dedicado, 3. modo «sin recortar con relleno» para WhatsApp, 4. validar foto carnet/DNI).

## 4. Acciones de infraestructura / datos

- **Sin datos de Search Console aún:** cuando haya impresiones, conectar Google Search Console MCP (`mcp-gsc`) o exportar los CSV de *Consultas* y *Páginas* a `docs/data/gsc/` y volver a ejecutar `npm run seo:report`.

## 5. Embudo real por página (Umami)

| Ruta | Pageviews | Visitantes | Archivo abierto | Export OK | Descargas | Conversión |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 9 | 8 | 0 | 0 | 0 | 0% |

## 6. Rastreadores observados en nginx (señal temprana de indexación)

| Bot | Peticiones | Rutas rastreadas |
| --- | ---: | --- |
| Googlebot | 31 | `/` (8), `/robots.txt` (3) |

