# Investigación SEO y backlog verificable

Registro vivo de investigación de posicionamiento para **FotoFormato** (`https://fotoformato.com`).

> **Regla de rigor:** Ningún agente debe inventar volúmenes de búsqueda ni suponer posiciones. Toda afirmación aquí debe indicar **fecha** y **fuente verificable** (búsqueda directa en Google/SERP, HTML en vivo de competidores en `docs/data/competitors-latest.json`, telemetría en `docs/data/telemetry-latest.json`, Google Search Console o pruebas en dispositivo real).

---

## 1. Estado actual y señales verificadas (2026-12-06)

### Indexación y rastreo en vivo
- **Comprobación `site:fotoformato.com` (2026-12-06):** `0` resultados indexados todavía en Google (esperable: las 9 URLs se desplegaron el 2026-12-05).
- **Rastreo real en nginx (`docs/data/telemetry-latest.json`, 2026-12-05/06):** **Googlebot ya está rastreando** (`31` peticiones registradas en `/`, `/robots.txt` y assets). **Bingbot:** `0` peticiones aún (pendiente dar de alta Bing Webmaster Tools / IndexNow).
- **404 real detectado en logs:** `/favicon.ico` (`7` hits 404) → corregido en esta rama añadiendo `public/favicon.ico` (48×48 px, tamaño recomendado por Google Search).
- **Telemetría Umami (últimos 30 días):** `9` pageviews, `8` visitantes, `0` descargas, `0` fallos. Core Web Vitals iniciales en verde: **LCP p75 = 1172 ms**, **INP p75 = 16 ms**. Aún muy por debajo del umbral estadístico (`30` pageviews/página).

### Inventario de URLs públicas actuales y mejoras SEO aplicadas (2026-12-06)
Definidas en `site/pages.js`, auditadas con `npm run seo:audit` e incluidas en `dist/sitemap.xml`:
- `/` — `Comprimir y convertir imágenes online gratis | FotoFormato` (58c)
- `/heic-a-jpg/` — `Convertir HEIC a JPG online gratis (sin subir fotos)` (52c)
- `/comprimir-imagen/` — `Comprimir imagen online gratis al peso exacto (KB / MB)` (55c)
- `/comprimir-imagen-100-kb/` — `Comprimir imagen a 100 KB online gratis (JPG, PNG, HEIC)` (56c)
- `/comprimir-imagen-200-kb/` — `Comprimir imagen a 200 KB online gratis (JPG, PNG, HEIC)` (56c)
- `/comprimir-imagen-500-kb/` — `Comprimir imagen a 500 KB online gratis (JPG, PNG, HEIC)` (56c)
- `/comprimir-imagen-1-mb/` — `Comprimir imagen a menos de 1 MB online gratis` (46c)
- `/foto-perfil/github/` — `Foto de perfil GitHub: recortar 500×500 online gratis` (53c)
- `/foto-perfil/linkedin/` — `Foto de perfil LinkedIn: recortar 400×400 online gratis` (55c)
- `/privacidad/` — `noindex` (legal)
- `/compress-image/` — Redirección `301` heredada a `/comprimir-imagen/?size=200`

**Mejoras técnicas implementadas (2026-12-06):**
- `<title>` desacoplado de `<h1>`, ≤ 60 caracteres, incluyendo `online gratis` y sinónimos/diferenciales reales.
- Corregido el bug de `<h2 id="crop-title">` oculto dentro del formulario (ahora `<p class="crop-title">`).
- Añadido Open Graph completo + Twitter Cards + `public/og-image.png` (1200×630) + `public/favicon.ico` (48×48).
- Añadido JSON-LD `WebApplication`/`SoftwareApplication` (`price: "0"`), `BreadcrumbList` y `FAQPage` sincronizado con el HTML visible (sin `AggregateRating` inventado).
- Añadidos atajos de enlazado contextual bajo el editor + ~420–480 palabras útiles con pasos y 3 FAQs por página.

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

### A. Acciones de distribución e infraestructura (inmediatas, sin esperar código)
- [ ] **Desplegar esta PR a producción** para que Googlebot (ya activo en los logs) indexe los nuevos títulos, FAQs, schema, OG y `favicon.ico`.
- [ ] **Solicitar indexación manual** en Google Search Console para las 9 URLs canónicas tras el despliegue.
- [ ] **Dar de alta Bing Webmaster Tools** (gratis) → activa IndexNow y da visibilidad en Bing, Copilot y ChatGPT Search.
- [ ] **Conectar datos de búsqueda reales:** instalar `mcp-gsc` (Search Console MCP) o exportar CSVs a `docs/data/gsc/`; opcionalmente **DataForSEO MCP** (pago por uso) para validar volúmenes exactos antes de abrir nuevas verticales.
- [ ] **Salir de 0 backlinks:** alta en **AlternativeTo**, enlace desde perfil/proyectos del fundador y post técnico cuando la UX de lotes/herramientas esté redonda.

### B. Capacidades de UX prioritarias (desbloquean el siguiente salto de SEO y monetización)

| Prioridad | Capacidad UX | Qué desbloquea en SEO | Qué desbloquea en ingresos |
| :---: | --- | --- | --- |
| 1 | **Procesamiento por lotes (batch)** (varias fotos a la vez + descarga individual o ZIP opcional) | Intenciones de alto volumen: «comprimir varias fotos a la vez», «convertir varios HEIC a JPG». | Palanca natural para futuro plan Pro (ej. gratis hasta N fotos / lote grande Pro) sin romper el uso gratuito. |
| 2 | **Herramienta dedicada de Redimensionar (px / %) y Recortar** | Landings de alta demanda: `/redimensionar-imagen/` («cambiar tamaño foto online gratis») y `/recortar-imagen/`. | Mayor recurrencia y páginas vistas por sesión. |
| 3 | **Modo «sin recortar con relleno»** (fondo difuminado o color sólido en 1:1) | Desbloquea `/foto-perfil/whatsapp/` atacando la intención real verificada en SERP. | Diferenciador UX real frente a recortadores básicos. |
| 4 | **Vertical de Foto Carnet / DNI / Pasaporte (26×32 mm España, 3×4 cm LATAM + lámina 10×15 / A6)** | Intenciones locales con alta urgencia y menos dominio de gigantes globales: `foto carnet online`, `foto dni online`. | **Vía más rápida a ingresos directos** (pago puntual 2 €–5 € por lámina lista para imprimir / fondo blanco local). |

### C. Siguientes páginas SEO (cuando corresponda)
- **Sin dependencia fuerte de UX (candidatas rápidas tras validar indexación del Lote 1):**
  - `/webp-a-jpg/` y `/png-a-jpg/` (el motor ya convierte estos formatos; comprobar primero en GSC/Keyword Planner si hay hueco real frente a iLoveIMG/Convertio).
  - `/comprimir-imagen-50-kb/` (validar primero calidad real y si GSC muestra demanda en KB bajos).
- **Dependientes de UX (solo lanzar cuando la UX del apartado B esté lista):**
  - `/redimensionar-imagen/` y `/recortar-imagen/`
  - `/foto-perfil/whatsapp/` (tras modo «sin recortar con relleno»)
  - `/foto-carnet/` y `/foto-dni/` (tras guía biométrica + lámina imprimible)
- **Expansión internacional (`/en/` y `/pt/` con `hreflang`):**
  - Preparar arquitectura i18n en `site/pages.js` y lanzar `/en/` sobre las 4–5 páginas que primero demuestren tracción y buena conversión en español (clave para multiplicar RPM 4x–6x).

---

## 4. Registro de revisiones (Search Console + Umami + SERPs)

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

## 5. Cómo actualizar este documento en cada revisión (cada 2–4 semanas o tras despliegues)

1. Ejecutar `npm run seo:sync` para refrescar `docs/data/telemetry-latest.json`, `docs/data/competitors-latest.json` y `docs/data/action-board.md`.
2. Si hay datos nuevos de Google Search Console (vía GSC MCP o CSVs en `docs/data/gsc/`), volver a ejecutar `npm run seo:report`.
3. Comprobar `site:fotoformato.com` en búsqueda web y anotar una nueva entrada con fecha en la sección 4 sin borrar el histórico.
4. Aplicar las reglas de decisión de `docs/seo-strategy.md` (sección 4) para abrir tareas concretas de UX o de SEO.
