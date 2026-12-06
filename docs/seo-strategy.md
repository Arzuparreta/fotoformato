# Estrategia de FotoFormato (Producto, SEO y Monetización) — v2

Documento vivo que define el norte de producto, adquisición orgánica y negocio de **FotoFormato** (`https://fotoformato.com`). Está diseñado para que **cualquier agente (UX o SEO)** pueda tomar decisiones coherentes sin depender de que el fundador traduzca métricas de SEO.

> **Estado en vivo:** [docs/data/action-board.md](data/action-board.md). **Por qué se decidió cada cosa y cuándo se evalúa:** [docs/decisions.md](decisions.md). **Evidencia fechada y backlog:** [docs/seo-research.md](seo-research.md). **Revisión automática cada 14 días:** [docs/review-protocol.md](review-protocol.md).

---

## 1. Propuesta de valor y realidad competitiva

FotoFormato prepara una foto para subirla a otro sitio en **un solo paso** dentro del navegador: convierte el formato (incluido HEIC del iPhone), ajusta el peso exacto en KB/MB y recorta/encuadra sin subir imágenes a ningún servidor, sin registro y sin marca de agua.

- **Ventaja operativa:** todo corre en el navegador (WASM / Canvas), coste marginal de servidor ~**0 €**.
- **Lo que ya no es ventaja (verificado 2026-12-06):** «100 % local sin subir archivos» lo ofrecen también `imgsmaller.com`, `bulkpictools.com`, `compressimage.io` y `comprimirtodo.com` en nuestras mismas búsquedas.
- **Dónde está la ventaja real:**
  1. **Resolver un requisito completo en un paso:** formato + peso + medidas + encuadre en la misma pantalla, que es justo lo que pide un formulario o una plataforma.
  2. **Calidad del resultado:** el motor aprovecha el 97–99 % del límite y no entrega fotos con bloques (D-2026-12-06-02).
  3. **Páginas por requisito concreto** que los competidores grandes no tienen (ver §2).

---

## 2. Cómo vamos a ganar posicionamiento

Un dominio nuevo sin enlaces no gana búsquedas genéricas («comprimir imagen») contra iLoveIMG o 11zon durante meses. Lo que sí puede ganar: **búsquedas concretas donde nuestra página resuelve exactamente la tarea y la de los grandes no**. Google decide con tres cosas; esta es la estrategia para cada una:

### 2.1 Relevancia: una página por requisito concreto, con contenido propio

- **Tipos de página que abrimos** (siempre con el editor precargado para esa tarea):
  1. **Límite exacto de peso** (`/comprimir-imagen-50-kb/` … `/comprimir-imagen-2-mb/`). Se abren solo con evidencia de demanda (autocompletado, GSC) y con guía distinta de las demás.
  2. **Requisito de documento o trámite** (foto visa EE. UU., 26 × 32 mm para DNI/TIE/NIE, 3 × 4 cm, foto para CV): medidas + proporción + peso + formato a la vez. Es donde está la mayor demanda detectada (D-2026-12-06-07) y la vía de ingresos directa.
  3. **Plataforma** (LinkedIn, GitHub, WhatsApp…): recorte y tamaño exactos con guía circular; en WhatsApp, foto completa con relleno.
  4. **Conversión de formato** (HEIC a JPG, foto a PDF, HEIC a PDF; futuro: PNG/WebP a JPG).
  5. **Edición genérica con ventaja clara** (redimensionar en px/% sin deformar).
- **Contenido bajo la herramienta (D-2026-12-06-01):** la herramienta ocupa siempre la primera pantalla. Debajo, un texto corto (≈ 120–300 palabras) **con solo lo que no es evidente para esa búsqueda**: para qué se usa ese requisito, qué resultado real da el motor (medido, no supuesto) y 2–3 FAQs visibles. Nada de pasos obvios, relleno ni párrafos intercambiables entre páginas: `npm run seo:audit` falla si dos guías comparten > 35 % del texto. Lo que diferencia las páginas ante Google es que cada una diga algo propio, no la cantidad de palabras.

### 2.2 Autoridad: conseguir enlaces reales

Sin enlaces, el resto rinde poco. Acciones, en este orden:
1. **Perfiles y directorios con enlace:** AlternativeTo, Product Hunt (cuando haya una novedad visible, p. ej. foto de documento), perfil de GitHub del fundador.
2. **Código abierto:** si el fundador lo aprueba, publicar el repositorio con enlace a la web. Es su terreno y genera enlaces y menciones de calidad en comunidades técnicas.
3. **Comunidades donde se pregunta por la tarea:** responder con la herramienta solo cuando resuelve exactamente la pregunta (foros de trámites, Reddit, Menéame). Nunca spam.
4. **Bing:** IndexNow en cada despliegue (D-2026-12-06-06) + Bing Webmaster Tools (alta y API desde el 2026-12-06, `scripts/bing-webmaster.mjs`). El índice de Bing alimenta Copilot y ChatGPT Search.

### 2.3 Señales de uso: que el usuario resuelva y no vuelva a Google

- La herramienta en la primera pantalla, la descarga en ≤ 3 interacciones y el resultado sin artefactos.
- Medir solo con visitas desde buscadores (D-2026-12-06-05). Por debajo de 30 visitas orgánicas por página no se optimiza conversión.

### 2.4 Idiomas

- **Primero portugués de Brasil (`/pt/`), después inglés.** El autocompletado muestra búsquedas muy concretas en Brasil («comprimir imagem para 70k», «para lattes», «foto 3x4 online grátis») y la competencia en inglés es la más fuerte.
- **`/pt/` está lanzado (D-2026-12-06-13)** con 7 páginas, `hreflang` en las dos direcciones y la interfaz traducida por `src/i18n.js`. Se lanzó sin validar volúmenes, por petición del fundador.
- **Para ampliar `/pt/` o abrir `/en/`:**
  - validar volúmenes (Keyword Planner o DataForSEO);
  - que las páginas `/pt/` existentes tengan impresiones;
  - cada página nueva lleva `lang`, `alternate` (si tiene versión en español) y guía propia en su idioma;
  - todo texto nuevo de la interfaz necesita su traducción en `src/i18n.js` (el test «shows the editor in Portuguese» falla si queda español visible).

---

## 3. Números realistas de monetización (para no autoengañarse)

- **Publicidad (AdSense) en utilidades rápidas:** EE. UU./Tier-1 ~$4–$12 RPM · España ~$1,50–$4 RPM · México/LATAM (~65–75 % del tráfico hispanohablante) ~$0,40–$1,50 RPM. Con un RPM mezclado en español de ~0,80–1,80 €, **1.000 €/mes solo con anuncios exige 600.000–1.250.000 páginas vistas/mes**.
- **Cómo ganan dinero los líderes:** escala multiidioma + header bidding (`11zon` 55 idiomas, `Compress2Go` 51, `ResizePixel` con Publift); freemium por productividad (`iLoveIMG`: 80–90 % de ingresos por Premium ~4–5 €/mes: lotes, sin anuncios, API); pago puntual en trámites (`PhotoAiD`, `Passport-Photo`: 5–20 € por foto de documento verificada o lista para imprimir).

### Fases

1. **Fase 1 — Base técnica e indexación (hecha, 2026-12-06):** 11 URLs indexables (18 con las de documento, PDF, redimensionar y WhatsApp) con contenido propio, schema, IndexNow, medición limpia y revisión automática.
2. **Fase 2 — Capacidades que abren demanda (en curso), orden de D-2026-12-06-07:**
   1. ✅ Presets de documento (proporción no cuadrada, mm → px, peso, formato) + lámina imprimible 10 × 15 → páginas de visa EE. UU., 26 × 32 mm, 3 × 4 (D-2026-12-06-09).
   2. ✅ Exportar a PDF de una página → «foto a PDF», «HEIC a PDF» (D-2026-12-06-10).
   3. ✅ Redimensionar en px/% + modo con relleno para WhatsApp (D-2026-12-06-11).
   4. ✅ Procesamiento por lotes (base del futuro plan Pro): hasta 30 fotos, ZIP o PDF de varias páginas (D-2026-12-06-12).
   5. ✅ `/pt/` con 7 páginas y `hreflang` (D-2026-12-06-13).
3. **Fase 3 — Monetización medida (solo con tracción verificada):** pago puntual por lámina/foto de documento lista para imprimir; publicidad solo con línea base limpia de conversión y tráfico relevante, priorizando mercados Tier-1 cuando existan; plan Pro sobre lotes.

---

## 4. Reglas permanentes SEO ↔ UX (validadas por `npm run seo:audit`)

1. **Una intención verificada, una URL limpia y precargada.** Nada de páginas clónicas ni páginas para tareas que la UX aún no resuelve bien (se anotan como prerequisito en el backlog).
2. **`<title>` orientado a clic, `<h1>` orientado a claridad:** `<title>` ≤ 60 caracteres con `online` y `gratis`; `<h1>` único y directo.
3. **HTML estático completo:** `<title>`, `meta description` (120–160c), `canonical`, Open Graph + `og:image`, un `<h1>`, sin `<h2>` ocultos dentro del editor, JSON-LD `WebApplication` + `BreadcrumbList` (subpáginas) + `FAQPage` idéntico a las FAQs visibles. Nunca `AggregateRating` sin reseñas reales. (Google ya no muestra FAQ como resultado enriquecido salvo en webs oficiales de gobierno y salud desde 2023; `FAQPage` se mantiene porque describe contenido visible y lo leen buscadores con IA, no por el resultado enriquecido.)
4. **La herramienta en la primera pantalla; la guía, debajo** (§2.1). Mínimo 120 palabras de guía sin pasos obvios, máximo 35 % de texto compartido entre guías.
5. **Resistencia a AI Overviews:** priorizar intenciones transaccionales (transformar un archivo del usuario) frente a artículos informativos.
6. **URLs y privacidad:** cualquier cambio de URL lleva `301`, `sitemap.xml` y anotación en `docs/seo-research.md`. Nunca subir fotos ni enviar nombres de archivo, metadatos o bytes exactos.
7. **Datos honestos:** cifras de la guía medidas con el motor real (`site/content.js` → `benchmark`); volúmenes de búsqueda solo de herramientas de volumen, nunca del autocompletado.

---

## 5. Sistema vivo de decisiones (bucle cerrado)

```text
cada 14 días (docs/review-protocol.md)
  npm run seo:sync ──► telemetry-latest.json   (Umami: visitas desde buscadores, embudo · nginx: bots, 404)
                   ──► demand-latest.json      (autocompletado Google por mercado: cubierto / planificado / sin decidir)
                   ──► competitors-latest.json (HTML en vivo de 16 rivales)
                   ──► gsc-latest.json         (Search Console API: impresiones, clics, CTR, posición, países, indexación por URL, sitemap)
                   ──► bing-latest.json        (Bing Webmaster Tools: impresiones, consultas, rastreo, sitemap)
                   ──► lighthouse-latest.json  (Lighthouse móvil de cada ruta indexable: rendimiento, LCP, CLS, auditorías SEO)
  npm run bing:keywords ──► bing-keywords-latest.json (volúmenes reales de Bing por consulta y mercado)
  npm run seo:report ──► action-board.md       (indicaciones + decisiones con evaluación vencida)
  agente ──► evalúa docs/decisions.md ──► registra en seo-research.md ──► PR «data: revisión AAAA-MM-DD»
```

### Reglas de decisión (respetando umbrales de ruido)

| Señal verificada | Qué significa | Quién actúa y qué hace |
| --- | --- | --- |
| `< 100` impresiones (GSC) o `< 30` visitas desde buscadores (Umami) | Muestra insuficiente | **SEO:** indexación, rastreo, enlaces. **UX:** backlog de capacidades (D-2026-12-06-07). No tocar títulos. |
| `≥ 100` impresiones + `CTR < 2,5 %` (pos. ≤ 15) | Google nos muestra pero no nos eligen | **SEO:** reescribir `<title>` y `meta description` comparando con `competitors-latest.json`. Registrar decisión con fecha de evaluación. |
| Consulta con `≥ 100` impresiones en pos. 5–20 | Casi en primera página | **SEO:** reforzar esa intención en la guía de la página o abrir página propia si la UX ya la resuelve. |
| Una consulta con dos URLs nuestras (≥ 10 impresiones cada una) | Canibalización | **SEO:** diferenciar guías o enlazar la secundaria hacia la principal. |
| Búsqueda `gap` en `demand-latest.json` | Intención sin decisión | **SEO:** clasificarla en `scripts/demand-snapshot.mjs` y, si es nueva, anotarla en el backlog. |
| `≥ 30` visitas orgánicas + `download_click / pageview < 25 %` | Entran pero no completan | **UX:** usabilidad/móvil/rendimiento (`lcp`, `inp`, `file_fail`, `export_fail`), no SEO. |
| `file_fail` o `export_fail` > 5 % sobre `file_selected` | Fallo real del motor | **Motor:** corrección inmediata según `reason`. |
| `404` legítimos repetidos en nginx | Enlaces rotos o URLs esperadas | **SEO:** `301` o evaluar si es una intención nueva. |
| URL indexable sin indexar en `gsc-latest.json` → `indexing.notIndexed` en dos revisiones seguidas | Google no la ha descubierto o la descarta | **SEO:** pedir indexación en Search Console, revisar enlaces internos y canónica. |
| Lighthouse móvil: rendimiento `< 90`, LCP `> 2500 ms` o CLS `> 0,1` en una ruta | Problema de rendimiento medible sin tráfico | **UX/Motor:** corregir antes de que haya visitas reales; contrastar con `lcp`/`inp` de Umami cuando haya muestra. |

[Notas iniciales del producto (histórico)](../raw_initial_research.md)
