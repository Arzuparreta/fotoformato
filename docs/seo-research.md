# Investigación SEO y backlog verificable

Registro vivo de investigación de posicionamiento para **FotoFormato** (`https://fotoformato.com`).

> **Regla de rigor:** Ningún agente debe inventar volúmenes de búsqueda ni suponer posiciones. Toda afirmación aquí debe indicar **fecha** y **fuente verificable** (búsqueda directa en Google/SERP, HTML en vivo de competidores en `docs/data/competitors-latest.json`, telemetría en `docs/data/telemetry-latest.json`, Google Search Console o pruebas en dispositivo real).

---

## 1. Estado actual y señales verificadas (2026-12-06, tarde)

### Indexación y rastreo
- **Search Console (`npm run gsc:snapshot`, inspección de las 25 URLs indexables, 2026-12-06 noche):** **9/25 indexadas** (las 9 publicadas antes del 2026-12-06). Las 16 páginas publicadas el 2026-12-06 (redimensionar, PDF, 50 KB, 2 MB, WhatsApp, documentos y las 7 `/pt/`) figuran como «Google no reconoce esta URL». El sitemap consta con 4 URLs y 0 errores en su última lectura (2026-12-05): Google aún no lo ha releído con las 25. Rendimiento 2026-11-06 → 2026-12-03: **0 impresiones, 0 clics**. Captura en `docs/data/gsc-latest.json`.
- **Lighthouse móvil (`npm run perf:audit`, producción, 2026-12-06):** las 25 rutas indexables puntúan 100 en rendimiento, accesibilidad, buenas prácticas y SEO; LCP de laboratorio entre 1062 y 1417 ms (mediana 1206 ms), TBT 0 ms, CLS ≤ 0,001. Captura en `docs/data/lighthouse-latest.json`.
- **nginx (30 días):** Googlebot 129 peticiones (todas las rutas), Applebot 24, Bingbot 5 (`/`, `/robots.txt`, `/sitemap.xml`), OAI-SearchBot/GPTBot 4 (`/robots.txt`). 404 legítimos: `/favicon.ico` (antiguo, ya corregido) y `/favicon.png` (5, corregido en esta rama).
- **Umami (30 días):** 107 pageviews y 28 sesiones, pero **101 son directas** desde EE. UU., Francia y Corea en Chrome de escritorio (navegadores automatizados, agentes y el fundador). Solo **6 visitas vienen de google.com** y 3 sesiones son de España. No hay muestra de usuarios reales (D-2026-12-06-05).

### Inventario de URLs públicas (definidas en `site/pages.js`, auditadas por `npm run seo:audit`)

| URL | `<title>` | Guía (palabras) |
| --- | --- | ---: |
| `/` | Comprimir y convertir imágenes online gratis \| FotoFormato | 337 |
| `/heic-a-jpg/` | Convertir HEIC a JPG online gratis (sin subir fotos) | 256 |
| `/foto-a-pdf/` (nueva, D-2026-12-06-10) | Convertir foto a PDF online gratis (JPG, PNG, HEIC) | 312 |
| `/heic-a-pdf/` (nueva, D-2026-12-06-10) | Convertir HEIC a PDF online gratis (fotos del iPhone) | 277 |
| `/comprimir-imagen/` | Comprimir imagen online gratis al peso exacto (KB / MB) | 272 |
| `/comprimir-imagen-50-kb/` (nueva) | Comprimir imagen a 50 KB online gratis (JPG, PNG, HEIC) | 262 |
| `/comprimir-imagen-100-kb/` | Comprimir imagen a 100 KB online gratis (JPG, PNG, HEIC) | 239 |
| `/comprimir-imagen-200-kb/` | Comprimir imagen a 200 KB online gratis (JPG, PNG, HEIC) | 228 |
| `/comprimir-imagen-500-kb/` | Comprimir imagen a 500 KB online gratis (JPG, PNG, HEIC) | 229 |
| `/comprimir-imagen-1-mb/` | Comprimir imagen a menos de 1 MB online gratis | 217 |
| `/comprimir-imagen-2-mb/` (nueva) | Comprimir imagen a 2 MB online gratis (JPG, PNG, HEIC) | 178 |
| `/foto-perfil/github/` | Foto de perfil GitHub: recortar 500×500 online gratis | 180 |
| `/foto-perfil/linkedin/` | Foto de perfil LinkedIn: recortar 400×400 online gratis | 200 |
| `/foto-perfil/whatsapp/` (nueva, D-2026-12-06-11) | Foto de perfil WhatsApp online gratis: completa sin recortar | 332 |
| `/redimensionar-imagen/` (nueva, D-2026-12-06-11) | Redimensionar imagen online gratis (px o %, sin subirla) | 317 |
| `/foto-visa-estados-unidos/` (nueva, D-2026-12-06-09) | Foto para visa de Estados Unidos online gratis (DS-160) | 311 |
| `/foto-carnet/` (nueva, D-2026-12-06-09) | Foto carnet online gratis: 26×32 mm para DNI e imprimir | 296 |
| `/foto-3x4/` (nueva, D-2026-12-06-09) | Foto 3x4 online gratis: recorta e imprime en 10×15 | 265 |
| `/pt/` (nueva, D-2026-12-06-13) | Comprimir e converter imagem online grátis \| FotoFormato | 300 |
| `/pt/comprimir-imagem/` (nueva) | Reduzir tamanho de foto online grátis (KB ou MB exato) | 285 |
| `/pt/comprimir-imagem-70-kb/` (nueva) | Comprimir imagem para 70 KB online grátis (JPG, PNG, HEIC) | 275 |
| `/pt/converter-heic-para-jpg/` (nueva) | Converter HEIC para JPG online grátis (sem enviar fotos) | 244 |
| `/pt/foto-para-pdf/` (nueva) | Converter foto para PDF online grátis (JPG, PNG, HEIC) | 290 |
| `/pt/foto-3x4/` (nueva) | Foto 3x4 online grátis: recorte e imprima em 10×15 | 255 |
| `/pt/foto-perfil-whatsapp/` (nueva) | Foto de perfil do WhatsApp online grátis, sem cortar | 307 |

Además: `/privacidad/` (`noindex`) y `/compress-image/` (301 a `/comprimir-imagen/?size=200`).

### Mediciones del motor (fuente de las cifras de las guías)

Medido el 2026-12-06 en Chromium con una foto de cámara de 3712 × 2474 px (9 MP, 4,0 MB, Wikimedia Commons «17 Years of Sekar Jepun 2014-11-01 05.jpg»), exportando a JPG con el motor de D-2026-12-06-02:

| Límite | Resultado | Dimensiones |
| --- | --- | --- |
| 50 KB | 49,8 KB | 790 × 527 px |
| 100 KB | 99,3 KB | 1131 × 754 px |
| 200 KB | 196 KB | 1721 × 1147 px |
| 500 KB | 499 KB | 3023 × 2015 px |
| 1 MB | 975 KB | 3712 × 2474 px |
| 2 MB | 1,98 MB | 3712 × 2474 px |
| 70 KB (`/pt/comprimir-imagem-70-kb/`, D-2026-12-06-13) | 69,6 KB | 946 × 631 px |

Si cambia el motor, repetir la medición y actualizar `site/content.js` (`benchmark`) y esta tabla.

Fotos de documento (2026-12-06, Chromium; «ejemplo» = `public/sample-portrait.jpg`, «9 MP» = la foto anterior):

| Página | Ejemplo | Foto de 9 MP | Lámina 10 × 15 |
| --- | --- | --- | --- |
| `/foto-visa-estados-unidos/` | 1024 × 1024 px · 205 KB | 1200 × 1200 px · 239 KB | 2 copias de 51 × 51 mm |
| `/foto-carnet/` | 307 × 378 px · 34 KB | 307 × 378 px · 45 KB | 12 copias de 26 × 32 mm |
| `/foto-3x4/` | 354 × 472 px · 47 KB | 354 × 472 px · 61 KB | 8 copias de 30 × 40 mm |

Exportación a PDF (2026-12-06, Chromium, una página con 1 cm de margen):

| Entrada | Límite | PDF | Imagen dentro |
| --- | --- | --- | --- |
| Foto de 9 MP | sin límite | 1,98 MB, A4 horizontal | 3712 × 2474 px |
| Foto de 9 MP | 1 MB | 975 KB | 3712 × 2474 px |
| Foto de 9 MP | 500 KB | 500 KB | 3021 × 2013 px |
| Foto de 9 MP | 200 KB (Carta) | 197 KB | 1720 × 1146 px |
| `sample-portrait.heic` (308 KB) | sin límite | 298 KB | 1536 × 1024 px |

Cambiar tamaño (2026-12-06, Chromium, JPG al 90 %, foto de 9 MP):

| Tamaño | Píxeles | Peso |
| --- | --- | --- |
| 100 % | 3712 × 2474 | 1,98 MB |
| 75 % | 2784 × 1856 | 1,03 MB |
| 50 % | 1856 × 1237 | 488 KB |
| 25 % | 928 × 619 | 136 KB |
| WhatsApp, foto completa | 640 × 640 | 81 KB |

---

## 2. Auditoría verificada de competidores (2026-12-06)

Datos capturados en vivo mediante `npm run seo:audit -- --competitors --write` (detalle completo en [docs/data/competitors-latest.json](data/competitors-latest.json)):

| Competidor | Cluster | Idiomas (`hreflang`) | Palabras | Schema | Monetización detectada | Hallazgo clave |
| --- | --- | ---: | ---: | --- | --- | --- |
| `iloveimg.com/es/` | Genérico / HEIC | Multi-ruta | ~230–270 | — | GAM + **Premium** | 80–90% ingresos de suscripción (lotes, sin ads, API, B2B). Usa «online» en `<title>` y «gratis» en `desc`. |
| `resizepixel.com/es/` | KB exactos | Multi-ruta | ~260–410 | — | **Publift (header bidding)** + GAM | ~1,8M–3M visitas/mes globales. Títulos con `online` + `gratuita` en `desc`. |
| `11zon.com/es/` | KB exactos | **55** | ~1017 | `Product` | AdSense + GAM + **Premium** | ~7,9M visitas/mes globales. Escala masiva por idioma y sub-herramientas (imagen + PDF). |
| `imgsmaller.com/es/` | KB exactos | **12** | ~2446 | `WebApplication`, `TechArticle`, `BreadcrumbList` | AdSense + GAM + **Premium** | **Ya compite 100% en navegador (carga cero) + HEIC/AVIF/PDF en `200 KB`.** |
| `bulkpictools.com` | Lotes en cliente | **14** | ~2883 | `FAQPage` | AdSense | **100% local, offline, 200+ imágenes en lote.** |
| `compressimage.io` | Local sin subir | **16** | ~1066 | `WebApplication`, `HowTo`, `FAQPage` | GAM | **100% navegador sin subir fotos.** |
| `comprimirtodo.com` | Local español | **5** | ~568 | `WebSite`, `BreadcrumbList` | AdSense + GAM + **Premium** | Nativo en español, 100% local (PDF, vídeo e imágenes). |
| `compress2go.com/es/` | Genérico | **51** | ~1556 | `WebApplication`, `HowTo`, `FAQPage` | AdSense + GAM + **Premium** | Cobertura masiva de idiomas y schema completo. |
| `heic.digital/es/` | HEIC → JPG | **14** | ~1858 | `SoftwareApplication` | AdSense | `<title>`: `Convertir HEIC a JPG gratis online`. |
| `tinypng.com` | Compresión SaaS | **6** | ~2792 | `WebApplication`, `Offer` | **SaaS / API / Plugins** | Sin ads invasivos; vive de API por uso + plugins CMS + Pro. |
| `document-photo.com/es/` | Foto carnet/DNI | **21** | ~413 | — | GAM | `<title>`: `Foto carnet online gratis — fotos para pasaporte, DNI y visa`. |
| `fotocarnetexpress.com` / `photoaid.com` | Foto carnet/DNI | ES / Global | — | — | **Pago directo (5–20 €)** | Monetizan ansiedad de rechazo en trámites (26×32 mm España, lámina imprimible / verificación). |

### Conclusiones verificadas que cambian el plan
1. **«Online» y «gratis» son obligatorios en el `<title>` para dominios sin marca** (13/16 competidores lo destacan).
2. **«100% en navegador» ya no es ventaja exclusiva:** al menos 4 competidores en nuestras mismas SERPs ya hacen procesado local sin subir archivos. Hay que diferenciarse por **UX superior en 1 paso + lotes (batch) + casos de uso concretos**.
3. **Nadie gana dinero serio solo con AdSense en español:** 11/16 operan en múltiples idiomas y 10/16 combinan ads con suscripción/freemium o pago puntual.

---

## 3. Backlog priorizado (UX ↔ SEO alineado)

Los identificadores entre corchetes son los que usa `scripts/demand-snapshot.mjs` para clasificar la demanda; el tablero cuenta cuántas sugerencias del autocompletado tiene cada uno (`docs/data/action-board.md` §7). Orden decidido en D-2026-12-06-07.

### A. Distribución e infraestructura

- [x] Contenido propio bajo el editor, `FAQPage` coherente y control de duplicados (D-2026-12-06-01).
- [x] IndexNow en cada despliegue (D-2026-12-06-06).
- [x] Medición sin tráfico propio + métrica de visitas desde buscadores (D-2026-12-06-05).
- [x] Revisión automática cada 14 días (D-2026-12-06-08, `docs/review-protocol.md`).
- [x] Search Console y Lighthouse móvil automáticos en `npm run seo:sync` (D-2026-12-06-14).
- [x] Alta en Bing Webmaster Tools, importado desde Search Console (fundador, 2026-12-06). IndexNow ya avisa a Bing de las 25 URLs en cada despliegue (HTTP 200 el 2026-12-06 21:04 UTC), así que no hace falta reenviarle el sitemap.
- [x] Clave de API de Bing creada por el fundador (2026-12-06) y `scripts/bing-webmaster.mjs` (`bing:snapshot`, `bing:sitemap`, `bing:keywords`) sin instalar free-seo-mcp (D-2026-12-06-15).
- [x] App OAuth de Google Cloud publicada (En producción, sin logotipo para no requerir verificación de marca), token del MCP renovado con `npm run gsc:authorize -- --readonly` y token de escritura creado con `npm run gsc:authorize -- --write` (2026-12-06, D-2026-12-06-14).
- [ ] **Fundador:** si `gsc-latest.json` sigue con URLs «Google no reconoce esta URL» en la próxima revisión, pedir la indexación de esas URLs en Search Console → *Inspección de URLs* (ninguna API lo permite).
- [ ] **Fundador:** decidir si el repositorio puede ser público (enlaces desde GitHub y comunidades técnicas).
- [ ] Enlaces: AlternativeTo, perfil de GitHub del fundador; Product Hunt cuando salga la foto de documento.
- [ ] Volúmenes de Google: Keyword Planner (gratis con cuenta de Google Ads) o DataForSEO MCP. Ya hay volúmenes reales **de Bing** (`docs/data/bing-keywords-latest.json`, D-2026-12-06-15); para Google siguen haciendo falta antes de ampliar `/pt/` o abrir `/en/`.

### B. Capacidades de producto (en este orden)

| # | Id | Capacidad | Qué desbloquea en SEO | Qué desbloquea en ingresos |
| :---: | --- | --- | --- | --- |
| 1 ✅ | `document-photos` | Presets de documento: proporción no cuadrada, mm → px, peso y formato a la vez + lámina imprimible 10 × 15 | «foto para visa americana» (600 × 600 px, ≤ 240 KB JPG), «foto 26x32» / «foto para la tie» / «foto para nie», «foto 3x4 online gratis», «foto para cv / hoja de vida», «foto tamaño carnet» | Pago puntual por lámina o foto verificada (vía más rápida a ingresos directos). **Hecho (D-2026-12-06-09):** visa EE. UU., carnet 26 × 32 mm y 3 × 4 cm con lámina. Pendiente: TIE/NIE, pasaporte y CV si GSC lo justifica. |
| 2 ✅ | `pdf-export` | Exportar a PDF de una página | «convertir foto a pdf», «heic a pdf», «foto a pdf» | Más usos por visita. **Hecho (D-2026-12-06-10):** `/foto-a-pdf/` y `/heic-a-pdf/`, A4 o Carta, con peso máximo. Varias fotos en un PDF: hecho con D-2026-12-06-12. |
| 3 ✅ | `resize-whatsapp` | Redimensionar en px/% + modo con relleno (fondo difuminado o color) | «cambiar tamaño foto», «redimensionar imagen», «cambiar tamaño foto para perfil de whatsapp» | Recurrencia. **Hecho (D-2026-12-06-11):** `/redimensionar-imagen/` (px, %, sin deformar) y `/foto-perfil/whatsapp/` (foto completa con relleno). |
| 4 ✅ | `batch` | Varias fotos a la vez | «comprimir varias fotos» (sin evidencia en autocompletado todavía) | Base del plan Pro. **Hecho (D-2026-12-06-12):** hasta 30 fotos, ZIP o PDF de varias páginas, en todas las páginas. |
| 5 ✅ | `i18n-pt-BR` | `/pt/` con `hreflang` | «comprimir imagem para 70k / 200kb / lattes», «foto 3x4 online grátis» | Más mercado; Brasil antes que inglés. **Hecho (D-2026-12-06-13):** 7 páginas. Pendiente (`i18n-pt …` y `size-page /pt/…` en el tablero): más tamaños, HEIC para PDF y redimensionar, solo si las 7 primeras consiguen impresiones. |
| — | `i18n-en-US` | `/en/` | «compress image to 50kb…», «photo for passport» | RPM Tier-1; competencia más fuerte |

### C. Páginas candidatas sin trabajo de motor

- [`size-pages`] `/comprimir-imagen-5-mb/` y `/comprimir-imagen-10-mb/` (aparecen en el autocompletado de España y México). Abrir solo si las páginas de 50 KB y 2 MB consiguen impresiones (D-2026-12-06-04).
- [`format-pages`] «convertir foto a jpg», «convertir foto a png», «heic a png», «heic a webp», `/webp-a-jpg/`, `/png-a-jpg/`: el motor ya lo hace; validar volumen antes y escribir guías propias.
- [`profile-hub`] página índice de fotos de perfil (Instagram, X, Discord, TikTok, YouTube…), solo si GSC muestra consultas de perfil genéricas.

---

## 4. Registro de revisiones (Search Console + Umami + SERPs)

### 2026-12-06 — API de Bing Webmaster Tools y primeros volúmenes reales (D-2026-12-06-15)

- **Qué cambia:** `scripts/bing-webmaster.mjs` con `bing:snapshot` (en `seo:sync`), `bing:sitemap -- --if-stale` y `bing:keywords`. La clave vive en `~/.config/fotoformato/bing-api-key` y el script no la imprime.
- **Sitemap de Bing:** tenía 9 URLs (leído el 2026-12-05); reenviado con `bing:sitemap` y leído el mismo día con 25 URLs.
- **Tráfico en Bing:** 0 impresiones y 0 clics en los últimos 28 días; sin estadísticas de rastreo todavía (la propiedad es de hoy).
- **Volúmenes reales de Bing** (media semanal, últimas 4 semanas; detalle en `docs/data/bing-keywords-latest.json` y en D-2026-12-06-15). Lo que se puede afirmar con estos datos:
  - En Bing, Brasil busca bastante más que España las intenciones equivalentes: «comprimir imagem» 431 frente a «comprimir imagen» 93; «foto para pdf» 340 frente a «foto a pdf» 88; «foto 3x4» 317 frente a 1. Es coherente con haber priorizado `/pt/` (D-2026-12-06-13), aunque no da el volumen de Google.
  - En España, las intenciones con más volumen en Bing son HEIC → JPG (119), comprimir imagen (93) y foto → PDF (88–91). Los tamaños exactos en KB y los documentos concretos (26 × 32, visa, WhatsApp) quedan por debajo del umbral de Bing: no prueba que no existan en Google (el autocompletado de Google sí los muestra), solo que en Bing son pocos.
  - En EE. UU., «heic to jpg» (3779) y «resize image» (949) multiplican por más de 30 y por más de 25 sus equivalentes en España. Es un dato para cuando se evalúe `/en/` (`i18n-en-US`), no una decisión.

### 2026-12-06 — Search Console y Lighthouse automáticos; evaluación de herramientas SEO gratuitas (D-2026-12-06-14)

- **Qué cambia:** `npm run seo:sync` ejecuta ahora también `gsc:snapshot` (API de Search Console con el token del MCP) y `perf:audit` (Lighthouse móvil de las 25 rutas, ~4 min, con `?notrack`). Comprobado que Lighthouse no cuenta en Umami: 25 ejecuciones y las pageviews pasaron de 127 a 129.
- **Datos nuevos:** 9/25 URLs indexadas; las 16 del 2026-12-06 aún no las conoce Google y el sitemap no se ha releído desde el 2026-12-05. Lighthouse 100 en las cuatro categorías en las 25 rutas. Search Console sigue en 0 impresiones.
- **Herramientas evaluadas** (petición del fundador):
  - **free-seo-mcp** (`JohnWayneeee/free-seo-mcp`, código leído sin ejecutarlo el 2026-12-06): Python, versión 0.1.0, un solo autor, todo el código escrito el 2026-09-25 y último commit el 2026-10-24. Sin código peligroso (no ejecuta comandos ni `eval`). Hace peticiones a `suggestqueries.google.com`, `api.bing.com/osjson.aspx`, `duckduckgo.com/ac/`, Google Trends (biblioteca no oficial `trendspy`), `reddit.com`, la API de Bing Webmaster (`ssl.bing.com/webmaster/api.svc`, con clave) y a cualquier web para leer su sitemap. **No se instala:** el autocompletado de Google ya lo cubre `scripts/demand-snapshot.mjs`; su `estimate_volumes` convierte el interés relativo de Trends en volúmenes con un multiplicador fijo (impresiones de Bing × 8), lo que este repositorio no acepta como volumen; y su única fuente con cifras reales es la API de Bing Webmaster, que se llamará directamente cuando exista la clave.
  - **SearXNG MCP:** no se instala. Mezcla resultados de varios buscadores y su orden no es el de Google España; las posiciones reales salen de Search Console.
  - **Crawl4AI MCP:** no se instala. `seo-audit.mjs --competitors` ya extrae títulos, idiomas, palabras, schema y monetización de los 16 competidores; si alguno necesitara JavaScript, se usa Playwright, que ya está en el repositorio.
  - **Lighthouse:** sí, como script del repositorio (`scripts/lighthouse-audit.mjs`) y no como MCP, para que lo ejecute cualquier agente y la revisión programada.
- **Regla añadida:** Google Trends y el autocompletado no son volúmenes; ninguna cifra derivada de ellos cuenta como volumen (`AGENTS.md` §4, `docs/data/README.md`).
- **Sitemap reenviado** con `npm run gsc:sitemap -- --if-stale` el 2026-12-06 a las 21:55 UTC: Google tenía una copia con 4 URLs (leída el 2026-12-05) y el sitemap en vivo tiene 25. Queda `pending` hasta que Google lo lea; la siguiente ejecución no lo reenvía mientras siga pendiente.
- **Indexación solicitada a mano** por el fundador el 2026-12-06 (Search Console → *Inspección de URLs*), las 16 URLs que Google no conocía, sin llegar al cupo: `/foto-carnet/`, `/foto-visa-estados-unidos/`, `/foto-a-pdf/`, `/pt/`, `/foto-3x4/`, `/redimensionar-imagen/`, `/foto-perfil/whatsapp/`, `/heic-a-pdf/`, `/pt/comprimir-imagem/`, `/pt/foto-3x4/`, `/comprimir-imagen-50-kb/`, `/comprimir-imagen-2-mb/`, `/pt/comprimir-imagem-70-kb/`, `/pt/converter-heic-para-jpg/`, `/pt/foto-para-pdf/` y `/pt/foto-perfil-whatsapp/`. La próxima revisión comprueba en `indexing.notIndexed` cuáles siguen sin indexar.
- **Autorización OAuth sin navegador en el ordenador:** la herramienta `reauthenticate` del MCP no puede abrir el navegador desde el proceso del MCP y borra el token antes de fallar (se restauró desde una copia). `npm run gsc:authorize` imprime la URL; si el navegador está en otro equipo, la redirección a `127.0.0.1` falla allí y basta con hacer `curl` de esa dirección en el ordenador.
- **Incidencia:** desde la máquina del fundador, `www.imgsmaller.com`, `compressimage.io` y `heic.digital` no responden (ni por IPv4 ni por IPv6), así que se conserva la captura de competidores del 2026-12-05 (16/16).

### 2026-12-06 — Portugués de Brasil (D-2026-12-06-13)

- **Qué se lanza:** 7 páginas `/pt/` con `hreflang` a sus versiones en español, interfaz traducida (`src/i18n.js`) y guías propias en portugués.
- **Demanda cubierta:** 29 de las 50 sugerencias de Brasil (12 planificadas, 9 fuera de alcance) (`comprimir imagem para 70k`, `reduzir tamanho de foto…`, `foto 3x4…`, `foto para pdf`, `foto para perfil do whatsapp`, `converter heic para jpg`). Volúmenes **sin validar** (petición expresa del fundador).
- **Qué medir:** en GSC, impresiones de `/pt/` filtradas por país `BRA` y si Google elige la versión correcta en cada país; en Umami, visitas orgánicas a rutas `/pt/`.

### 2026-12-06 — Varias fotos a la vez (D-2026-12-06-12)

- **Qué se lanza:** selección de hasta 30 fotos con los mismos ajustes; descarga en ZIP o, con PDF, un solo PDF con una página por foto. Sin página propia (no hay demanda de lotes en el autocompletado revisado).
- **Qué medir:** `batch_selected`, `export_ok` con `batch` y `failed`.

### 2026-12-06 — Cambiar tamaño y foto de perfil de WhatsApp (D-2026-12-06-11)

- **Qué se lanza:** sección «Cambiar tamaño» (px, %, mantener proporción, ampliar hasta 4096 px), «Foto completa» con relleno difuminado, blanco o negro, y las páginas `/redimensionar-imagen/` y `/foto-perfil/whatsapp/`.
- **Demanda cubierta:** 29 sugerencias (16 de redimensionar en España, 13 de WhatsApp en España, México, Argentina y Colombia). Con esto quedan hechos los tres primeros elementos del backlog de producto; el siguiente es lotes (sin demanda en el autocompletado revisado) o `/pt/` (requiere validar volúmenes).
- **Qué medir:** impresiones por página, uso de `fill` en WhatsApp y `resize` en el embudo.

### 2026-12-06 — Exportar a PDF (D-2026-12-06-10)

- **Qué se lanza:** formato de salida PDF (una página A4 o Carta, sin metadatos) y las páginas `/foto-a-pdf/` y `/heic-a-pdf/`. Las fotos de documento (D-2026-12-06-09) llegaron a `main` con la PR #15, porque la #14 se había mergeado en la rama de la #13 y no en `main`.
- **Demanda cubierta:** 9 sugerencias de España, México y Colombia (`convertir foto a pdf`, `heic a pdf`, `comprimir imagen a pdf`…). Queda planificada «comprimir fotos en pdf».
- **Qué medir:** impresiones por página, `export_ok` con `format=pdf` y el reparto `page=a4` / `page=letter` por país.

### 2026-12-06 — Fotos de documento y lámina imprimible (D-2026-12-06-09)

- **Qué se lanza:** `/foto-visa-estados-unidos/`, `/foto-carnet/` y `/foto-3x4/`, con presets de proporción no cuadrada, guía ovalada para la cara y el botón «Lámina 10 × 15 cm para imprimir» (evento `print_sheet`).
- **Fuentes de los requisitos:** travel.state.gov (visa: 600–1200 px cuadrada, JPG ≤ 240 KB, cabeza 25–35 mm en 51 × 51 mm, sin gafas desde 2016-11-01), BOE RD 255/2025 (DNI: 32 × 26 mm, color, fondo blanco liso).
- **Qué medir:** impresiones por página y consultas que las activan (¿«foto carnet» genérico o «26x32»?, ¿visa con «DS-160» o «americana»?), y `print_sheet` frente a `export_ok`.

### 2026-12-06 — Estrategia v2: contenido propio, motor más limpio, medición sin ruido y revisión automática

- **Fuentes:** Search Console MCP (9/9 URLs indexadas, 0 impresiones en 28 días), Umami y nginx en vivo (`telemetry-latest.json`), autocompletado de Google en 6 mercados (`demand-latest.json`: 344 sugerencias), HTML de producción (`/comprimir-imagen-200-kb/` con 162 palabras, sin `<h2>` ni `FAQPage`).
- **Problemas encontrados:**
  1. Las reglas escritas se contradecían: `seo-strategy.md` pedía «cero texto y cero FAQs», `AGENTS.md` y este documento pedían FAQs y ~450 palabras, y producción no cumplía ninguna de las dos.
  2. Las 4 páginas de KB eran casi idénticas (solo cambiaba el número).
  3. El motor bajaba la calidad hasta 0,1 antes de reducir píxeles y desaprovechaba hasta un 24 % del límite.
  4. Un PNG sin transparencia comprimido con límite salía en WebP.
  5. 101 de 107 visitas eran tráfico propio o automatizado.
  6. No había plan de enlaces ni de Bing.
- **Decisiones (detalle en `docs/decisions.md`):** D-2026-12-06-01 a D-2026-12-06-08.
- **Qué medir en la próxima revisión:** impresiones por página en GSC (primeras consultas), rastreo de Bingbot tras el despliegue con IndexNow, visitas desde buscadores.

### 2026-12-06 — Identidad de marca «Revelado» y señales de confianza en la primera pantalla
- **Search Console (MCP `google-search-console`, propiedad `sc-domain:fotoformato.com`, 2026-11-08 → 2026-12-06):** `0` clics, `0` impresiones, sin consultas. Muestra insuficiente → según la sección 4 de `docs/seo-strategy.md` **no se tocan `<title>` ni `meta description`**; el trabajo se centra en UX y en señales que afectan al clic y a la vuelta atrás desde Google.
- **Umami (instantánea 2026-12-05):** `9` pageviews, `0` `file_selected`. Por debajo del umbral de `30`; no se optimiza conversión por ruido.
- **Auditoría visual de competidores (capturas 1280×800, locale `es-ES`, 2026-12-06):**
  | Competidor | Primera pantalla |
  | --- | --- |
  | `iloveimg.com/es/comprimir-imagen` | Banner de consentimiento TCF («153 proveedores») sobre la esquina inferior; CTA azul. |
  | `imgsmaller.com/es/compress-image-to-200kb` | **Modal bloqueante** de consentimiento («210 partners») encima de la herramienta. |
  | `resizepixel.com/es/reduce-image-in-kb/` | Banner de cookies que ocupa ~1/3 inferior de la pantalla. |
  | `heic.digital/es/` | **Modal bloqueante** («mostramos anuncios personalizados») encima de la herramienta. |
  | `compressimage.io` | Sin banner; ilustración grande (cohete + mascota), solo en inglés en la raíz. |
  - **Conclusión verificable:** 4/5 interrumpen la primera interacción con un muro de consentimiento. FotoFormato no necesita ninguno (Umami sin cookies, sin anuncios todavía) pero **no lo comunicaba**: la primera pantalla era monocroma, con un icono genérico y una sola línea «Sin subir archivos».
  - **Colores de marca en el nicho:** azul (iLoveIMG, ImgSmaller, Convertio), verde (ResizePixel), coral/rosa con ilustración (compressimage.io). Ninguno de los 16 usa naranja sobre papel cálido.
- **Acciones ejecutadas (rama `ux/brand-identity-trust`):**
  1. Nueva identidad «Revelado» (ver `docs/design-system.md`): paleta papel cálido + naranja `#C93F1A` (AA), logotipo «marco desplazado» en `public/mark.svg`, logotipo tipográfico bicolor «Foto**Formato**».
  2. Favicon regenerado en 16/32/48 px (Google muestra el favicon en los resultados móviles; un icono naranja y sólido se distingue de los azules y verdes de la competencia), `apple-touch-icon.png`, `manifest.webmanifest` (había un 404 a `/manifest.json` en nginx) e iconos 192/512.
  3. JSON-LD de `/`: `WebSite` con `alternateName` y nuevo nodo `Organization` con `logo` (`/logo.png`, 512×512) para ayudar a Google a mostrar el nombre del sitio y el logotipo.
  4. Open Graph: `og-image.png` (106 KB, monocromo) sustituida por `og-image.jpg` (84 KB, 1200×630, con marca y foto de ejemplo) + `og:image:type` y `og:image:alt`. Por debajo de 300 KB para que WhatsApp muestre la vista previa.
  5. Primera pantalla: «etiqueta de formato» por página (`JPG · PNG · HEIC → Máx. 200 KB`, `HEIC → JPG`, `Tu foto → 400 × 400 px`) que confirma la intención de búsqueda sin añadir párrafos, botón principal naranja con icono, texto de ayuda distinto en móvil táctil («De tu galería, la cámara o tus archivos») y fila de tres garantías verificables bajo la zona de subida.
  6. Editor: estados seleccionados en tinte naranja (antes negro sólido), segmentos de formato en una sola fila en móvil, chips de peso en rejilla 3 columnas en móvil, resultado «Antes → Después» más grande con animación de aparición, corregido el hueco entre secciones del inspector cuando hay desplegables ocultos.
- **Qué medir cuando haya muestra (≥ 30 pageviews/página):** `file_selected / pageview` (efecto de la primera pantalla) y `download_click / pageview`. Comparar contra la línea base que se capture tras el despliegue; no hay línea base previa válida (0 `file_selected` con 9 pageviews).

### 2026-12-06 — Auditoría profunda, corrección on-page y sistema vivo para agentes
- **Indexación y rastreo:** `site:fotoformato.com` = `0`, pero **Googlebot ya registró 31 hits en nginx** (`/` y `/robots.txt`). Detectados 7 hits 404 a `/favicon.ico` (corregido).
- **Umami:** `9` pageviews, `8` visitantes, LCP p75 = `1172 ms`, INP p75 = `16 ms`. Por debajo del umbral de `30` pageviews/página.
- **Competencia:** 16 competidores verificados en vivo (`docs/data/competitors-latest.json`). Confirmado que `online gratis` en `<title>` es el estándar, que ya existen rivales 100% cliente en KB exactos (`imgsmaller`, `bulkpictools`, `compressimage.io`, `comprimirtodo`), y que los líderes monetizan combinando multiidioma + header bidding/freemium o pago puntual.
- **Acciones ejecutadas:**
  1. Reescritos los 9 `<title>` (≤ 58c con `online gratis`), reorientada `/` a búsqueda real, corregido el `<h2>` oculto, añadidos Open Graph + `og-image.png` + `favicon.ico`, JSON-LD (`WebApplication`, `BreadcrumbList`, `FAQPage`), chips de enlazado contextual y FAQs útiles.
  2. Creado el sistema automatizado para agentes: `npm run seo:audit`, `npm run telemetry:snapshot`, `npm run seo:report` y `npm run seo:sync` → `docs/data/action-board.md`.

### 2026-12-05 — Línea base inicial
- **Indexación:** `site:fotoformato.com` = `0` resultados. Search Console recién conectado.
- **Decisiones tomadas:** Lanzamiento del Lote 1 (`100 KB`, `200 KB`, `500 KB`, `1 MB`, `LinkedIn`).

---

## 5. Cómo actualizar este documento

Seguir `docs/review-protocol.md` (se ejecuta automáticamente cada 14 días). Cada revisión añade una entrada fechada al principio de la sección 4 sin borrar el histórico.
