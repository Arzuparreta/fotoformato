# Investigación SEO y backlog verificable

Registro vivo de investigación de posicionamiento para **FotoFormato** (`https://fotoformato.com`).

> **Regla de rigor:** Ningún agente debe inventar volúmenes de búsqueda ni suponer posiciones. Toda afirmación aquí debe indicar **fecha** y **fuente verificable** (búsqueda directa en Google/SERP, Google Search Console, Umami, documentación oficial de plataformas o pruebas en dispositivo real).

---

## 1. Estado actual y señales verificadas (2026-12-05)

### Indexación
- **Comprobación `site:fotoformato.com` (2026-12-05):** `0` resultados indexados en Google todavía. El dominio ya está en vivo, dado de alta en Google Search Console y `sitemap.xml` está enviado en verde (*Correcto*).
- **Despliegue 2026-12-05:** `dist/` subido a `/var/www/fotoformato/releases/20261205-seo-pages` y enlazado en `/var/www/fotoformato/current`. Todas las 9 URLs canónicas y `https://fotoformato.com/sitemap.xml` responden `200 OK` en producción.
- **Siguiente comprobación (en 7–14 días):** Revisar `site:fotoformato.com` y Search Console para confirmar indexación y primeras impresiones.

### Inventario de URLs públicas actuales
Definidas en `site/pages.js` e incluidas en `dist/sitemap.xml`:
- `/` — Workspace general
- `/heic-a-jpg/` — Conversión HEIC a JPG (con límite de peso opcional)
- `/comprimir-imagen/` — Compresión por peso máximo (KB/MB y atajo `< 1 MB`)
- `/comprimir-imagen-100-kb/` — Compresión precargada a `100 KB`
- `/comprimir-imagen-200-kb/` — Compresión precargada a `200 KB`
- `/comprimir-imagen-500-kb/` — Compresión precargada a `500 KB`
- `/comprimir-imagen-1-mb/` — Compresión precargada estrictamente a `< 1 MB` (`999 999 B`)
- `/foto-perfil/github/` — Recorte cuadrado 1:1 con guía circular para GitHub
- `/foto-perfil/linkedin/` — Recorte cuadrado 1:1 (`400 × 400 px`) con guía circular para LinkedIn
- `/privacidad/` — `noindex` (legal)
- `/compress-image/` — Redirección heredada a `/comprimir-imagen/?size=200`

---

## 2. Mapa de competencia en SERP (España / ES) — 2026-12-05

Resultados observados directamente en búsquedas en español el 5 de diciembre de 2026:

| Cluster de intención | Consultas comprobadas | Dominios observados en resultados | Dificultad / Lectura |
| --- | --- | --- | --- |
| **HEIC genérico / iPhone** | `convertir heic a jpg online gratis`, `convertir foto iphone a jpg` | `iloveimg.com`, `adobe.com`, `convertio.co`, `freeconvert.com`, `heic.digital`, `applesfera.com`, `xatakamovil.com`, `wondershare.es` | **Muy alta.** Dominan gigantes globales y medios grandes. Mantener `/heic-a-jpg/`, sin esperar tráfico orgánico a corto plazo. |
| **Peso exacto en KB** | `comprimir imagen a 200 kb`, `reducir foto a 100 kb`, `comprimir imagen a 50 kb`, `comprimir imagen a 500 kb` | `resizepixel.com`, `11zon.com`, `pi7.org`, `compressto200kb.com`, `zeeconvert.com`, `bulkpictools.com`, `imgsmaller.com`, `micompress.com`, `pixoate.com`, `webpbuddy.com` | **Oportunidad #1 (batible).** iLoveIMG, Adobe y Convertio prácticamente desaparecen aquí. Dominan micro-herramientas llenas de anuncios, flujos incómodos y español traducido. El motor actual ya cubre límite exacto + entrada HEIC en un paso. |
| **Peso exacto en MB (1–2 MB)** | `comprimir foto a menos de 1 mb`, `comprimir foto a 2 mb` | Mixto: `iloveimg.com`, `smallpdf.com`, `fotor.com` junto a `pi7.org`, `compressnow.com`, `compressimage.io`, `codia.ai` | **Media.** Hay hueco con una página enfocada literalmente a «menos de 1 MB» que acepte HEIC sin pasos intermedios. |
| **Foto de perfil: LinkedIn** | `foto de perfil linkedin tamaño / recortar online` | `cropimagecircle.com`, `circlecropimage.dev`, `mydropai.com`, `simpleimageresizer.com`, `picresize.com` | **Oportunidad #2 (batible).** Rivales pequeños y el preset `linkedin` (`400 × 400`, hasta 8 MB, guía circular) ya existe en `src/presets.js`. |
| **Foto de perfil: WhatsApp** | `ajustar foto para perfil de whatsapp`, `foto de perfil whatsapp sin recortar` | `squareanimage.com`, `imgsmaller.com`, `cropimagecircle.com`, `imgresize.in` | **Oportunidad #3 (requiere UX previa).** La intención dominante verificada es **no recortar la foto** (encajar foto completa en 1:1 añadiendo relleno o fondo difuminado). No abrir la URL hasta que la UX soporte ese modo. |
| **Foto para currículum** | `foto para curriculum recortar online` | `canva.com`, `fotor.com`, `iloveimg.com`, `pi7.org`, `photoaid.com` | **Pospuesta.** Más competida y suele implicar expectativa de borrado de fondo. |

---

## 3. Backlog priorizado (maleable)

Las prioridades se ajustan en cuanto entren impresiones reales en Search Console o cambie la dirección de UX.

### Lote 1 — Próximas páginas de entrada (sin dependencias fuertes de UX)
Todas implementadas y desplegadas en producción el 2026-12-05:

| Prioridad | Ruta | Estado inicial del editor | Intención principal | Estado |
| --- | --- | --- | --- | --- |
| 1 | `/comprimir-imagen-200-kb/` | Límite `200 KB` precargado | Formularios y trámites con tope de 200 KB | En producción (2026-12-05) |
| 2 | `/comprimir-imagen-100-kb/` | Límite `100 KB` precargado | Trámites estrictos / portales con tope de 100 KB | En producción (2026-12-05) |
| 3 | `/comprimir-imagen-500-kb/` | Límite `500 KB` precargado | Subida de documentos/fotos con tope de 500 KB | En producción (2026-12-05) |
| 4 | `/comprimir-imagen-1-mb/` | Límite `< 1 MB` (`999 999 B`) precargado | Intención literal «menos de 1 MB» (separada del compresor general) | En producción (2026-12-05) |
| 5 | `/foto-perfil/linkedin/` | Preset `linkedin` (`400 × 400`, guía circular) | Recortar y ajustar foto de perfil para LinkedIn | En producción (2026-12-05) |

### Lote 2 — Dependiente de mejoras de UX o nuevos datos
- `/foto-perfil/whatsapp/` — **Condicionado a UX:** implementar primero modo «sin recortar» (encuadre completo con fondo difuminado o color sólido) porque esa es la intención real observada en la SERP.
- `/comprimir-imagen-50-kb/` — Evaluar si Search Console muestra demanda en KB bajos y comprobar en pruebas reales que la calidad resultante sigue siendo útil.
- Otros presets ya existentes en `src/presets.js` (Discord, Instagram, X, YouTube) — Validar competencia en SERP antes de abrirles página.
- Expansión a inglés (`/en/...`) — Solo después de validar qué páginas convierten y posicionan mejor en español.

### Autoridad inicial (salir de 0 enlaces externos)
Una web sin enlaces externos tarda mucho más en ser rastreada y escalar. Acciones puntuales (sin spam):
- [ ] Alta en **AlternativeTo** (como alternativa a iLoveIMG / ResizePixel destacando 100% cliente + HEIC + compresión en 1 paso).
- [ ] Enlace legítimo desde perfil/proyectos del fundador si encaja de forma natural.
- [ ] Cuando la nueva UX esté a gusto del fundador, compartir un post técnico/honesto sobre el enfoque 100% en navegador (WASM, coste ~0 €) en una comunidad relevante para conseguir primeras visitas reales y enlaces orgánicos.

---

## 4. Registro de revisiones (Search Console + Umami + SERPs)

Añadir una entrada nueva en cada revisión (objetivo orientativo: cada 2–4 semanas, o tras un cambio grande de UX/rutas):

### 2026-12-05 — Línea base inicial
- **Indexación:** `site:fotoformato.com` = `0` resultados. Search Console recién conectado.
- **Search Console:** Sin datos suficientes aún.
- **Umami:** Sin datos suficientes aún.
- **Decisiones tomadas:** Priorizar brechas verificadas de peso exacto en KB (`100`, `200`, `500 KB`, `1 MB`) y LinkedIn antes que pelear de frente en HEIC genérico; condicionar la página de WhatsApp a soporte de «sin recortar con relleno».

---

## 5. Cómo debe actualizar este documento cualquier agente

Cuando el fundador aporte datos nuevos (exportación/captura de Search Console o Umami) o pida revisar oportunidades:
1. **Verificar en vivo:** comprobar `site:fotoformato.com` y revisar SERPs reales para cualquier nueva keyword candidata.
2. **Cruzar con datos propios:**
   - Impresiones altas + CTR bajo → revisar `<title>`, `<meta description>` y `<h1>` de esa ruta.
   - Consultas con impresiones que caen en una página genérica → evaluar abrir una ruta específica si el producto la resuelve bien.
   - Clics buenos + baja conversión (`download_click / pageview` en Umami) → señalarlo como prioridad de UX, no de SEO.
3. **Registrar siempre con fecha** en la sección 4 y actualizar el estado del backlog en la sección 3 sin borrar el histórico.
