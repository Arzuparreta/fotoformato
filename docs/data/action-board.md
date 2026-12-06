# Tablero de Decisiones UX ↔ SEO (Generado automáticamente)

> **Última actualización:** 2026-12-06 · Generado por `npm run seo:report` a partir de datos reales en `docs/data/`.
> Cualquier agente que entre al repositorio debe leer este tablero junto con `docs/seo-strategy.md` y `docs/seo-research.md` antes de proponer trabajo de UX o SEO.

## 1. Estado de las fuentes de datos

| Fuente | Estado | Detalle |
| --- | --- | --- |
| Umami + Nginx (VPS) | Activo (2026-12-06) | 107 pageviews (6 desde buscadores), 1 descargas, 7535 reqs nginx |
| Benchmark competidores | Activo (2026-12-05) | 16/16 competidores verificados en vivo |
| Demanda (autocompletado Google) | Activo (2026-12-06) | 344 sugerencias: 168 cubiertas, 127 planificadas, 0 sin decisión |
| Google Search Console | Activo (2026-12-06) | 0 impresiones, 0 clics · 0 consultas, 0 páginas · 9/9 URLs indexadas |

## 2. Decisiones con evaluación vencida (`docs/decisions.md`)

- Ninguna decisión pendiente de evaluar hoy.

## 3. Indicaciones activas para agentes de SEO

- **Rastreo activo:** Googlebot ya ha registrado 129 peticiones (/, /robots.txt, /foto-perfil/github/, /comprimir-imagen/, /comprimir-imagen-100-kb/, /comprimir-imagen-500-kb/). Seguir vigilando indexación e impresiones en Search Console.
- **Rutas 404 legítimas detectadas en nginx:** `/favicon.ico` (7), `/favicon.png` (5). Evaluar redirección 301 o nueva herramienta.
- **Mix geográfico para monetización:** España 73% · LATAM 0% · Tier-1 (EN/EU) 25%.
- **Search Console por debajo del umbral (0/100 impresiones en el periodo):** no tocar `<title>` ni `meta description` todavía.
- **Referencia competitiva (16 líderes analizados el 2026-12-05):** 13/16 destacan «gratis/free», 11/16 operan en múltiples idiomas (`hreflang`), y 10/16 combinan anuncios con plan de pago/freemium.
- **Cambios en la demanda desde 2026-12-06:** 4 sugerencias nuevas y 4 desaparecidas. Nuevas: «foto para describir b1» (es-ES), «foto para imprimir» (es-ES), «foto carnet torremolinos» (es-ES), «photo for indian passport renewal in usa» (en-US).

## 4. Indicaciones activas para agentes de UX / Producto

- **Tráfico orgánico por debajo del umbral estadístico (6/30 visitas desde buscadores):** no optimizar conversión por ruido. Seguir el orden del backlog decidido en `docs/decisions.md` (D-2026-12-06-07): 1. presets de documento + lámina imprimible, 2. exportar a PDF, 3. redimensionar px/% + relleno WhatsApp, 4. lotes.

## 5. Acciones de infraestructura / datos

- Todas las fuentes principales conectadas y al día.

## 6. Embudo real por página (Umami)

| Ruta | Pageviews | Visitantes | Archivo abierto | Export OK | Descargas | Conversión |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 67 | 25 | 5 | 1 | 1 | 1.5% |
| `/foto-perfil/linkedin` | 13 | 2 | 2 | 0 | 0 | 0% |
| `/comprimir-imagen` | 10 | 3 | 0 | 0 | 0 | 0% |
| `/heic-a-jpg` | 7 | 2 | 0 | 0 | 0 | 0% |
| `/foto-perfil/github` | 5 | 1 | 0 | 0 | 0 | 0% |
| `/comprimir-imagen-1-mb` | 3 | 2 | 1 | 0 | 0 | 0% |
| `/comprimir-imagen-200-kb` | 1 | 1 | 0 | 0 | 0 | 0% |
| `/privacidad` | 1 | 1 | 0 | 0 | 0 | 0% |

## 7. Demanda por elemento del backlog (autocompletado, sugerencias únicas)

> Prueba de existencia, no volumen. El conteo depende de las semillas de `scripts/demand-snapshot.mjs`.

| Elemento | Sugerencias |
| --- | ---: |
| `planned:document-photos` | 53 |
| `planned:i18n-en-US` | 40 |
| `covered:/comprimir-imagen/` | 35 |
| `covered:/foto-carnet/` | 21 |
| `planned:size-pages` | 19 |
| `covered:/redimensionar-imagen/` | 16 |
| `covered:/comprimir-imagen-1-mb/` | 13 |
| `covered:/foto-perfil/whatsapp/` | 13 |
| `covered:/foto-3x4/` | 10 |
| `covered:/pt/foto-3x4/` | 8 |
| `covered:/pt/comprimir-imagem/` | 8 |
| `covered:/foto-a-pdf/` | 7 |
| `planned:format-pages` | 6 |
| `covered:/pt/converter-heic-para-jpg/` | 6 |
| `covered:/comprimir-imagen-2-mb/` | 5 |
| `covered:/comprimir-imagen-100-kb/` | 5 |
| `planned:profile-hub` | 5 |
| `covered:/heic-a-jpg/` | 4 |
| `covered:/pt/comprimir-imagem-70-kb/` | 4 |
| `covered:/comprimir-imagen-50-kb/` | 3 |
| `covered:/heic-a-pdf/` | 3 |
| `covered:/foto-visa-estados-unidos/` | 2 |
| `covered:/pt/foto-perfil-whatsapp/` | 2 |
| `planned:i18n-pt /heic-a-pdf/` | 2 |
| `planned:pdf-export` | 1 |
| `covered:/comprimir-imagen-500-kb/` | 1 |
| `covered:/pt/foto-para-pdf/` | 1 |

## 8. Visitas desde buscadores por página (Umami)

| Ruta | Buscador | Pageviews | Visitantes |
| --- | --- | ---: | ---: |
| `/` | google.com | 6 | 3 |

## 9. Rastreadores observados en nginx (señal temprana de indexación)

| Bot | Peticiones | Rutas rastreadas |
| --- | ---: | --- |
| Googlebot | 129 | `/` (11), `/robots.txt` (6), `/foto-perfil/github/` (3), `/comprimir-imagen/` (2), `/comprimir-imagen-100-kb/` (2), `/comprimir-imagen-500-kb/` (2), `/comprimir-imagen-200-kb/` (2), `/comprimir-imagen-1-mb/` (2), `/privacidad/` (2), `/heic-a-jpg/` (2), `/foto-perfil/linkedin/` (2) |
| Applebot | 24 | `/robots.txt` (6), `/` (6) |
| Bingbot | 5 | `/` (2), `/robots.txt` (2), `/sitemap.xml` (1) |
| OAI-SearchBot/GPTBot | 4 | `/robots.txt` (1) |

