# Estrategia de FotoFormato (Producto, SEO y Monetización)

Documento vivo que define el norte de producto, adquisición orgánica y negocio de **FotoFormato** (`https://fotoformato.com`). Está diseñado para que **cualquier agente (UX o SEO)** pueda tomar decisiones coherentes sin depender de que el fundador traduzca métricas de SEO.

> **Estado en vivo y acciones actuales:** consultar siempre [docs/data/action-board.md](data/action-board.md) y el registro de evidencia en [docs/seo-research.md](seo-research.md).

---

## 1. Propuesta de valor y realidad competitiva

FotoFormato prepara una foto para subirla a otro sitio en **un solo paso** dentro del navegador: convierte el formato (incluido HEIC del iPhone), ajusta el peso exacto en KB/MB y recorta/encuadra sin subir imágenes a ningún servidor, sin registro y sin devolver ZIPs innecesarios.

- **Ventaja operativa:** todo corre en el navegador (WASM / Canvas), por lo que el coste marginal de servidor es ~**0 €**.
- **Realidad competitiva verificada (2026-12-06):** el procesamiento «100% local sin subir archivos» **ya no es un foso exclusivo** — competidores como `imgsmaller.com`, `bulkpictools.com`, `compressimage.io` y `comprimirtodo.com` también operan en cliente y compiten en las mismas búsquedas de KB exactos.
- **Dónde está nuestra ventaja real:**
  1. **Flujo combinado en un solo paso sin fricción** (HEIC + peso exacto + recorte/encuadre en la misma pantalla, impecable en móvil).
  2. **Resolución de tareas concretas donde el usuario tiene urgencia real** (formularios con topes estrictos en KB/MB, trámites locales, fotos de perfil y documentos).
  3. **Evolución hacia capacidades que desbloquean tráfico y pago directo** (procesamiento por lotes/batch, redimensionado dedicado, multiidioma y verticales de alto valor).

---

## 2. Dirección estratégica óptima (Enfoque híbrido en fases)

Tras auditar los modelos que realmente generan ingresos en este nicho (`iLoveIMG`, `11zon`, `ResizePixel`, `TinyPNG`, `PhotoAiD`, `Photopea`), la conclusión económica es clara: **quedarse solo en español y solo con anuncios discretos tiene un techo muy bajo**.

### Números realistas del mercado (para no autoengañarse)
- **Publicidad (AdSense) en utilidades rápidas:**
  - EE.UU. / Tier-1: ~$4–$12 RPM
  - España: ~$1,50–$4,00 RPM
  - México / LATAM (~65–75% del tráfico hispanohablante): ~$0,40–$1,50 RPM
  - Con un RPM mezclado en español de ~0,80 €–1,80 €, facturar **1.000 €/mes solo con ads** exige **600.000–1.250.000 páginas vistas/mes**.
- **Cómo ganan dinero de verdad los líderes:**
  1. **Escala multiidioma + header bidding:** `11zon` (55 idiomas), `Compress2Go` (51 idiomas), `Convertio` (41 idiomas), `ResizePixel` (Publift/GAM).
  2. **Freemium sobre volumen/productividad:** `iLoveIMG`/`iLovePDF` pasaron de 80% ads a **80–90% suscripciones Premium** (~4–5 €/mes: lotes grandes, sin anuncios, mayor tamaño, app escritorio, API).
  3. **Pago puntual en trámites con ansiedad real:** `PhotoAiD` / `Passport-Photo` cobran **5 €–20 €** por fotos de DNI/pasaporte/visado verificadas o listas para imprimir (facturan con 20x menos tráfico que AdSense).

### Plan en 3 fases (híbrido y validado por datos)

1. **Fase 1 — Base técnica y tracción inicial en español (EN CURSO):**
   - Consolidar indexación e impresiones en las 9 URLs actuales (límites exactos `100 KB`, `200 KB`, `500 KB`, `< 1 MB`, `HEIC a JPG`, compresor libre, `GitHub`, `LinkedIn`).
   - SEO on-page al nivel de los líderes: `<title>` desacoplado de `<h1>` con `online gratis` en ≤ 60 caracteres, Schema `WebApplication` + `BreadcrumbList` + `FAQPage`, Open Graph completo, FAQs útiles con lenguaje natural (*reducir peso*, *bajar tamaño*, *sin perder calidad*) y chips de enlazado contextual.
   - Alta en Google Search Console + Bing Webmaster Tools (IndexNow / visibilidad en Bing y ChatGPT Search) + primeros enlaces externos reales.
2. **Fase 2 — Capacidades UX que multiplican SEO y preparan ingresos:**
   - **Procesamiento por lotes (batch):** imprescindible tanto para captar búsquedas de alto volumen (*comprimir varias fotos*, *convertir varios HEIC*) como para habilitar un futuro plan Pro.
   - **Herramientas centrales que el motor ya casi cubre:** `redimensionar imagen` (píxeles/porcentaje), `recortar imagen`, `WebP a JPG`, `PNG a JPG`, y modo «sin recortar con relleno» para desbloquear `/foto-perfil/whatsapp/`.
   - **Validación de dos palancas de ingresos en paralelo:**
     - **Palanca A (Multiidioma Tier-1):** arquitectura i18n con `hreflang` para lanzar `/en/` (inglés) y `/pt/` (portugués) sobre las herramientas con mejor conversión en español.
     - **Palanca B (Vertical de pago directo en español):** herramientas de trámites y **foto carnet / DNI (26×32 mm en España, 3×4 cm en LATAM)** con guía biométrica + lámina imprimible 10×15 / A6 (+ borrado de fondo en navegador si se valida demanda).
3. **Fase 3 — Monetización medida (solo con tracción verificada):**
   - Activar publicidad **solo** cuando exista línea base limpia de conversión (`download_click / pageview`) y tráfico relevante (priorizando header bidding / Tier-1 en cuanto se abra `/en/`).
   - Probar monetización directa (lote Pro / sin anuncios o pago puntual por lámina/foto de documento) donde el valor percibido sea claro.

---

## 3. Estándares SEO ↔ UX (reglas permanentes del repo)

1. **Una intención verificada, una URL limpia y precargada:** no crear páginas clónicas ni lanzar páginas para tareas que la UX todavía no resuelve bien.
2. **`<title>` orientado a clic, `<h1>` orientado a claridad:**
   - Mantener `<title>` en **≤ 60 caracteres** (por encima de 60c Google reescribe >95% de los títulos).
   - Incluir **`online`** y **`gratis`** (o diferencial `sin subir fotos`) en los `<title>` de páginas de herramienta.
   - La página de inicio `/` debe atacar intención real (*comprimir y convertir imágenes online gratis*), no solo un eslogan abstracto.
3. **HTML estático completo y validado automáticamente (`npm run seo:audit`):**
   - `<title>`, `<meta description>` (120–160c), `<link rel="canonical">`, Open Graph + `og:image`, exactamente un `<h1>`, sin `<h2>` ocultos dentro del editor, JSON-LD `WebApplication`/`SoftwareApplication` (`price: "0"`) + `BreadcrumbList` en subpáginas (nunca inventar `AggregateRating`).
4. **Utilidad pura en una pantalla (cero texto de relleno ni paredes de FAQ):**
   - El SEO vive en rutas dedicadas y precargadas, `<title>`, `<meta description>`, `<h1>` directo, enlaces internos en cabecera/atajos/pie y schema estructurado (`WebApplication` + `BreadcrumbList`), siguiendo el modelo limpio de líderes reales como `iLoveIMG` (~229 palabras) y `ResizePixel` (~262 palabras).
   - No añadir párrafos explicativos, tutoriales obvios ni bloques de preguntas frecuentes debajo de la herramienta: la propia interfaz resuelve la tarea sin explicaciones.
5. **Resistencia a Google AI Overviews:**
   - Priorizar siempre intenciones **interactivas/transaccionales** (donde la IA no puede transformar el archivo del usuario y el clic es obligatorio) frente a artículos puramente informativos.
6. **Respetar rutas publicadas y privacidad:**
   - Cualquier cambio de URL requiere redirección `301` y actualización de `sitemap.xml`.
   - Nunca subir fotos a servidor ni enviar nombres de archivo, metadatos o bytes exactos en telemetría.

---

## 4. Sistema vivo de decisiones para agentes (Bucle cerrado)

Cualquier agente que trabaje en el proyecto usa este bucle con datos reales:

```text
npm run seo:sync   ──►  docs/data/telemetry-latest.json   (Umami + bots nginx)
                   ──►  docs/data/competitors-latest.json (HTML en vivo de rivales)
                   ──►  docs/data/gsc/*.csv / GSC MCP     (impresiones, clics, CTR)
                   ──►  docs/data/action-board.md         (indicaciones UX y SEO)
```

### Reglas de decisión automáticas (respetando umbrales de ruido)

| Señal verificada | Qué significa | Quién actúa y qué hace |
| --- | --- | --- |
| `< 100` impresiones (GSC) o `< 30` pageviews (Umami) | Muestra insuficiente; evitar micro-ajustes por ruido | **SEO:** vigilar rastreo de Googlebot/Bingbot en nginx, indexación y backlinks iniciales. **UX:** construir capacidades del backlog (batch, resize, WhatsApp relleno). |
| `≥ 100` impresiones + `CTR < 2,5%` (pos. ≤ 15) | Google nos muestra pero no nos eligen | **SEO:** reescribir `<title>` y `meta description` y comparar con `competitors-latest.json`. |
| Consultas con `≥ 100` impresiones cayendo en `/` o página genérica | Demanda real sin página dedicada | **SEO + UX:** comprobar si el editor ya resuelve bien la tarea; si sí, abrir landing específica; si no, añadir prerequisito de UX primero. |
| `≥ 30` pageviews + `download_click / pageview < 25%` | La gente entra pero no completa la foto | **UX:** problema de usabilidad/móvil/rendimiento (revisar `lcp`/`inp`, `file_fail`, `export_fail`), NO de SEO. |
| `file_fail` o `export_fail` > 5% sobre `file_selected` | Fallo real del motor o límite inalcanzable | **UX / Motor:** prioridad inmediata de corrección técnica según el código `reason`. |
| Rutas `404` legítimas repetidas en nginx | Enlaces rotos o URLs esperadas por usuarios/bots | **SEO:** añadir redirección `301` o evaluar si responde a una intención nueva. |

[Notas iniciales del producto (histórico)](../raw_initial_research.md)
