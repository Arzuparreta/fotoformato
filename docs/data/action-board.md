# Tablero de Decisiones UX ↔ SEO (Generado automáticamente)

> **Última actualización:** 2026-12-06 · Generado por `npm run seo:report` a partir de datos reales en `docs/data/`.
> Cualquier agente que entre al repositorio debe leer este tablero junto con `docs/seo-strategy.md` y `docs/seo-research.md` antes de proponer trabajo de UX o SEO.

## 1. Estado de las fuentes de datos

| Fuente | Estado | Detalle |
| --- | --- | --- |
| Umami + Nginx (VPS) | Activo (2026-12-06) | 127 pageviews (7 desde buscadores), 1 descargas, 9238 reqs nginx |
| Benchmark competidores | Activo (2026-12-05) | 16/16 competidores verificados en vivo |
| Demanda (autocompletado Google) | Activo (2026-12-06) | 344 sugerencias: 162 cubiertas, 132 planificadas, 2 sin decisión |
| Lighthouse (laboratorio, móvil) | Activo (2026-12-06) | 25 rutas · mediana rendimiento 100, SEO 100, LCP 1206 ms, CLS 0 |
| Bing Webmaster Tools | Activo (2026-12-06) | 0 impresiones, 0 clics · sitemap: 25 URLs (Success) · 41 volúmenes de Bing en `bing-keywords-latest.json` |
| Google Search Console | Activo (2026-12-06) | 0 impresiones, 0 clics · 0 consultas, 0 páginas · 9/25 URLs indexadas |

## 2. Decisiones con evaluación vencida (`docs/decisions.md`)

- Ninguna decisión pendiente de evaluar hoy.

## 3. Indicaciones activas para agentes de SEO

- **Rastreo activo:** Googlebot ya ha registrado 129 peticiones (/, /robots.txt, /foto-perfil/github/, /comprimir-imagen/, /comprimir-imagen-100-kb/, /comprimir-imagen-500-kb/). Seguir vigilando indexación e impresiones en Search Console.
- **Rutas 404 legítimas detectadas en nginx:** `/favicon.ico` (7), `/favicon.png` (5). Evaluar redirección 301 o nueva herramienta.
- **Mix geográfico para monetización:** España 72% · LATAM 0% · Tier-1 (EN/EU) 25%.
- **16/25 URLs indexables sin indexar en Google:** `/redimensionar-imagen/` (Google no reconoce esta URL), `/foto-a-pdf/` (Google no reconoce esta URL), `/heic-a-pdf/` (Google no reconoce esta URL), `/comprimir-imagen-50-kb/` (Google no reconoce esta URL), `/comprimir-imagen-2-mb/` (Google no reconoce esta URL), `/foto-perfil/whatsapp/` (Google no reconoce esta URL), `/foto-visa-estados-unidos/` (Google no reconoce esta URL), `/foto-carnet/` (Google no reconoce esta URL), `/foto-3x4/` (Google no reconoce esta URL), `/pt/` (Google no reconoce esta URL), `/pt/comprimir-imagem/` (Google no reconoce esta URL), `/pt/comprimir-imagem-70-kb/` (Google no reconoce esta URL), `/pt/converter-heic-para-jpg/` (Google no reconoce esta URL), `/pt/foto-para-pdf/` (Google no reconoce esta URL), `/pt/foto-3x4/` (Google no reconoce esta URL), `/pt/foto-perfil-whatsapp/` (Google no reconoce esta URL). Si son páginas recién publicadas, es normal durante unos días; si siguen igual en la próxima revisión, pedir la indexación en Search Console → *Inspección de URLs* (tarea del fundador: ninguna API lo permite para estas páginas).
- **Google aún no ha releído el sitemap:** `https://fotoformato.com/sitemap.xml` figura con 4 URLs (última lectura 2026-12-05) y `site/pages.js` tiene 25 indexables. Ejecutar `npm run gsc:sitemap -- --if-stale` para reenviarlo (necesita el token de escritura, ver `docs/data/README.md`).
- **Search Console por debajo del umbral (0/100 impresiones en el periodo):** no tocar `<title>` ni `meta description` todavía.
- **Referencia competitiva (16 líderes analizados el 2026-12-05):** 13/16 destacan «gratis/free», 11/16 operan en múltiples idiomas (`hreflang`), y 10/16 combinan anuncios con plan de pago/freemium.
- **Búsquedas sin decisión (2) en el autocompletado del 2026-12-06:** «convertir foto a word» (es-ES), «convertir foto a dibujo» (es-ES). Clasificarlas en `scripts/demand-snapshot.mjs` (cubierta, planificada o fuera de alcance) y, si son nuevas intenciones, anotarlas en el backlog de `docs/seo-research.md`.
- **Cambios en la demanda desde 2026-12-06:** 24 sugerencias nuevas y 25 desaparecidas. Nuevas: «reducir tamaño foto a 50 kb» (es-ES), «cambiar tamaño foto online» (es-ES), «cambiar tamaño foto para perfil de whatsapp» (es-ES), «cambiar tamaño foto online gratis» (es-ES), «cambiar tamaño foto gratis» (es-ES), «cambiar tamaño foto jpg» (es-ES), «convertir foto a word» (es-ES), «convertir foto a dibujo» (es-ES).

## 4. Indicaciones activas para agentes de UX / Producto

- **Tráfico orgánico por debajo del umbral estadístico (7/30 visitas desde buscadores):** no optimizar conversión por ruido. Seguir el orden del backlog decidido en `docs/decisions.md` (D-2026-12-06-07): 1. presets de documento + lámina imprimible, 2. exportar a PDF, 3. redimensionar px/% + relleno WhatsApp, 4. lotes.

## 5. Acciones de infraestructura / datos

- Todas las fuentes principales conectadas y al día.

## 6. Embudo real por página (Umami)

| Ruta | Pageviews | Visitantes | Archivo abierto | Export OK | Descargas | Conversión |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 81 | 31 | 5 | 1 | 1 | 1.2% |
| `/foto-perfil/linkedin` | 15 | 2 | 2 | 0 | 0 | 0% |
| `/comprimir-imagen` | 11 | 3 | 0 | 0 | 0 | 0% |
| `/heic-a-jpg` | 8 | 2 | 0 | 0 | 0 | 0% |
| `/foto-perfil/github` | 6 | 1 | 0 | 0 | 0 | 0% |
| `/comprimir-imagen-1-mb` | 3 | 2 | 1 | 0 | 0 | 0% |
| `/comprimir-imagen-200-kb` | 1 | 1 | 0 | 0 | 0 | 0% |
| `/foto-perfil/whatsapp` | 1 | 1 | 0 | 0 | 0 | 0% |
| `/privacidad` | 1 | 1 | 0 | 0 | 0 | 0% |

## 7. Demanda por elemento del backlog (autocompletado, sugerencias únicas)

> Prueba de existencia, no volumen. El conteo depende de las semillas de `scripts/demand-snapshot.mjs`.

| Elemento | Sugerencias |
| --- | ---: |
| `planned:document-photos` | 53 |
| `planned:i18n-en-US` | 40 |
| `covered:/comprimir-imagen/` | 34 |
| `planned:size-pages` | 23 |
| `covered:/foto-carnet/` | 21 |
| `covered:/redimensionar-imagen/` | 16 |
| `covered:/foto-perfil/whatsapp/` | 13 |
| `covered:/comprimir-imagen-1-mb/` | 12 |
| `covered:/foto-3x4/` | 10 |
| `covered:/pt/foto-3x4/` | 8 |
| `planned:format-pages` | 7 |
| `covered:/comprimir-imagen-100-kb/` | 6 |
| `covered:/pt/converter-heic-para-jpg/` | 6 |
| `covered:/comprimir-imagen-2-mb/` | 5 |
| `covered:/foto-a-pdf/` | 5 |
| `planned:profile-hub` | 5 |
| `covered:/comprimir-imagen-50-kb/` | 4 |
| `covered:/heic-a-jpg/` | 4 |
| `covered:/pt/comprimir-imagem-70-kb/` | 4 |
| `covered:/pt/comprimir-imagem/` | 4 |
| `covered:/heic-a-pdf/` | 3 |
| `gap:-` | 2 |
| `covered:/foto-visa-estados-unidos/` | 2 |
| `covered:/pt/foto-perfil-whatsapp/` | 2 |
| `planned:i18n-pt /heic-a-pdf/` | 2 |
| `planned:pdf-export` | 1 |
| `covered:/comprimir-imagen-500-kb/` | 1 |
| `covered:/pt/foto-para-pdf/` | 1 |

## 8. Visitas desde buscadores por página (Umami)

| Ruta | Buscador | Pageviews | Visitantes |
| --- | --- | ---: | ---: |
| `/` | google.com | 7 | 3 |

## 10b. Volúmenes reales en Bing (`bing-keywords-latest.json`, 2026-12-06)

> Impresiones semanales de la consulta exacta en Bing (`GetKeywordStats`). Es volumen real **solo de Bing**: sirve para comparar intenciones y mercados entre sí, no para deducir el volumen de Google. 0 significa por debajo del umbral de Bing, no demanda nula.

| Consulta | Mercado | Media semanal (4 sem.) | Última semana |
| --- | --- | ---: | ---: |
| «heic to jpg» | us/en-US | 3779 | 4239 |
| «resize image» | us/en-US | 949 | 950 |
| «passport photo» | us/en-US | 542 | 618 |
| «comprimir imagem» | br/pt-BR | 431 | 479 |
| «foto para pdf» | br/pt-BR | 340 | 413 |
| «foto 3x4» | br/pt-BR | 317 | 339 |
| «compress image» | us/en-US | 210 | 200 |
| «converter heic para jpg» | br/pt-BR | 199 | 229 |
| «heic a jpg» | es/es-ES | 119 | 116 |
| «photo to pdf» | us/en-US | 104 | 133 |
| «comprimir imagen» | es/es-ES | 93 | 91 |
| «convertir foto a pdf» | es/es-ES | 91 | 94 |
| «foto a pdf» | es/es-ES | 88 | 65 |
| «redimensionar imagen» | es/es-ES | 34 | 31 |
| «foto carnet» | es/es-ES | 34 | 28 |
| «reduzir tamanho de foto» | br/pt-BR | 29 | 25 |
| «foto a pdf» | mx/es-MX | 25 | 25 |
| «foto 3x4 online» | br/pt-BR | 23 | 29 |
| «reducir tamaño foto» | es/es-ES | 19 | 22 |
| «heic a pdf» | es/es-ES | 19 | 22 |
| «heic a jpg» | mx/es-MX | 19 | 25 |
| «comprimir imagen» | mx/es-MX | 18 | 27 |
| «foto tamaño infantil» | mx/es-MX | 8 | 9 |
| «compress image to 50kb» | us/en-US | 2 | 4 |
| «foto 3x4» | es/es-ES | 1 | 1 |
| «reducir tamaño foto» | mx/es-MX | 1 | 1 |
| «reducir peso foto» | es/es-ES | 0 | 0 |
| «comprimir imagen a 50 kb» | es/es-ES | 0 | 0 |
| «comprimir imagen a 100 kb» | es/es-ES | 0 | 0 |
| «comprimir imagen a 200 kb» | es/es-ES | 0 | 0 |
| «comprimir imagen a 1 mb» | es/es-ES | 0 | 0 |
| «cambiar tamaño foto» | es/es-ES | 0 | 0 |
| «foto carnet online» | es/es-ES | 0 | 0 |
| «foto 26x32» | es/es-ES | 0 | 0 |
| «foto visa americana» | es/es-ES | 0 | 0 |
| «foto perfil whatsapp» | es/es-ES | 0 | 0 |
| «foto perfil linkedin» | es/es-ES | 0 | 0 |
| «foto visa americana» | mx/es-MX | 0 | 0 |
| «comprimir imagem para 70kb» | br/pt-BR | 0 | 0 |
| «foto perfil whatsapp» | br/pt-BR | 0 | 0 |
| «us visa photo» | us/en-US | 0 | 0 |

## 10. Lighthouse móvil (2026-12-06, https://fotoformato.com)

> Datos de laboratorio. Los Web Vitals de usuarios reales están en `telemetry-latest.json` (Umami).

| Ruta | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS | Peso |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 100 | 100 | 100 | 100 | 1062 ms | 0 ms | 0.001 | 112 KB |
| `/heic-a-jpg/` | 100 | 100 | 100 | 100 | 1176 ms | 0 ms | 0 | 112 KB |
| `/redimensionar-imagen/` | 100 | 100 | 100 | 100 | 1205 ms | 0 ms | 0 | 112 KB |
| `/foto-a-pdf/` | 100 | 100 | 100 | 100 | 1197 ms | 0 ms | 0 | 112 KB |
| `/heic-a-pdf/` | 100 | 100 | 100 | 100 | 1210 ms | 0 ms | 0 | 112 KB |
| `/comprimir-imagen/` | 100 | 100 | 100 | 100 | 1204 ms | 0 ms | 0.001 | 112 KB |
| `/comprimir-imagen-50-kb/` | 100 | 100 | 100 | 100 | 1208 ms | 0 ms | 0 | 112 KB |
| `/comprimir-imagen-100-kb/` | 100 | 100 | 100 | 100 | 1196 ms | 0 ms | 0 | 112 KB |
| `/comprimir-imagen-200-kb/` | 100 | 100 | 100 | 100 | 1217 ms | 0 ms | 0 | 112 KB |
| `/comprimir-imagen-500-kb/` | 100 | 100 | 100 | 100 | 1417 ms | 0 ms | 0 | 112 KB |
| `/comprimir-imagen-1-mb/` | 100 | 100 | 100 | 100 | 1215 ms | 0 ms | 0 | 112 KB |
| `/comprimir-imagen-2-mb/` | 100 | 100 | 100 | 100 | 1208 ms | 0 ms | 0.001 | 112 KB |
| `/foto-perfil/github/` | 100 | 100 | 100 | 100 | 1210 ms | 0 ms | 0 | 112 KB |
| `/foto-perfil/linkedin/` | 100 | 100 | 100 | 100 | 1200 ms | 0 ms | 0 | 112 KB |
| `/foto-perfil/whatsapp/` | 100 | 100 | 100 | 100 | 1213 ms | 0 ms | 0.001 | 112 KB |
| `/foto-visa-estados-unidos/` | 100 | 100 | 100 | 100 | 1201 ms | 0 ms | 0.001 | 112 KB |
| `/foto-carnet/` | 100 | 100 | 100 | 100 | 1208 ms | 0 ms | 0 | 112 KB |
| `/foto-3x4/` | 100 | 100 | 100 | 100 | 1198 ms | 0 ms | 0 | 112 KB |
| `/pt/` | 100 | 100 | 100 | 100 | 1212 ms | 0 ms | 0 | 112 KB |
| `/pt/comprimir-imagem/` | 100 | 100 | 100 | 100 | 1199 ms | 0 ms | 0 | 112 KB |
| `/pt/comprimir-imagem-70-kb/` | 100 | 100 | 100 | 100 | 1206 ms | 0 ms | 0 | 112 KB |
| `/pt/converter-heic-para-jpg/` | 100 | 100 | 100 | 100 | 1200 ms | 0 ms | 0 | 112 KB |
| `/pt/foto-para-pdf/` | 100 | 100 | 100 | 100 | 1209 ms | 0 ms | 0 | 112 KB |
| `/pt/foto-3x4/` | 100 | 100 | 100 | 100 | 1197 ms | 0 ms | 0 | 112 KB |
| `/pt/foto-perfil-whatsapp/` | 100 | 100 | 100 | 100 | 1211 ms | 0 ms | 0.001 | 112 KB |

## 11. Rastreadores observados en nginx (señal temprana de indexación)

| Bot | Peticiones | Rutas rastreadas |
| --- | ---: | --- |
| Googlebot | 129 | `/` (11), `/robots.txt` (6), `/foto-perfil/github/` (3), `/comprimir-imagen/` (2), `/comprimir-imagen-100-kb/` (2), `/comprimir-imagen-500-kb/` (2), `/comprimir-imagen-200-kb/` (2), `/comprimir-imagen-1-mb/` (2), `/privacidad/` (2), `/heic-a-jpg/` (2), `/foto-perfil/linkedin/` (2) |
| YandexBot | 38 | `/` (12), `/robots.txt` (3), `/comprimir-imagen-100-kb/` (2), `/comprimir-imagen-1-mb/` (2), `/comprimir-imagen-500-kb/` (2), `/comprimir-imagen-50-kb/` (2), `/comprimir-imagen-200-kb/` (2), `/heic-a-pdf/` (2), `/heic-a-jpg/` (1), `/sitemap.xml` (1), `/foto-perfil/github/` (1), `/comprimir-imagen-2-mb/` (1), `/comprimir-imagen/` (1), `/foto-carnet/` (1), `/foto-perfil/linkedin/` (1), `/foto-visa-estados-unidos/` (1), `/foto-3x4/` (1), `/foto-a-pdf/` (1), `/foto-perfil/whatsapp/` (1) |
| AhrefsBot | 38 | `/robots.txt` (3), `/` (3), `/sitemap.xml` (2), `/redimensionar-imagen/` (1), `/pt/` (1), `/heic-a-pdf/` (1), `/heic-a-jpg/` (1), `/foto-visa-estados-unidos/` (1), `/foto-carnet/` (1), `/foto-a-pdf/` (1), `/foto-3x4/` (1), `/comprimir-imagen/` (1), `/comprimir-imagen-500-kb/` (1), `/comprimir-imagen-50-kb/` (1), `/comprimir-imagen-200-kb/` (1), `/comprimir-imagen-2-mb/` (1), `/comprimir-imagen-100-kb/` (1), `/comprimir-imagen-1-mb/` (1), `/pt/foto-perfil-whatsapp/` (1), `/pt/foto-para-pdf/` (1) |
| Applebot | 24 | `/robots.txt` (6), `/` (6) |
| Bingbot | 6 | `/` (2), `/robots.txt` (2), `/sitemap.xml` (1) |
| OAI-SearchBot/GPTBot | 5 | `/robots.txt` (2) |

