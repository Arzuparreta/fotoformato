# Registro de decisiones (estrategia, SEO, UX y motor)

Cada decisión importante queda aquí con **la evidencia que la justificó, la hipótesis, la métrica que dirá si funcionó y la fecha en la que hay que evaluarla**. Así ningún agente repite un debate ya cerrado y ninguna estrategia se queda sin comprobar.

`npm run seo:report` lee este archivo y lista en `docs/data/action-board.md` las decisiones cuya fecha de evaluación ya ha llegado y siguen `pendiente`. La revisión automática (`docs/review-protocol.md`) las evalúa con los datos de ese momento.

## Cómo añadir o evaluar una decisión

- Identificador `D-AAAA-MM-DD-NN` (fecha de la decisión + número del día). No se borra ninguna entrada: si una decisión se revierte, se marca `revertida` y se enlaza la nueva.
- Los campos en negrita **Evaluar** (fecha `AAAA-MM-DD`) y **Estado** (`pendiente`, `confirmada`, `revertida`, `ajustada`, `aplazada`) los lee `scripts/seo-report.mjs`: mantén ese formato exacto.
- Al evaluar: escribe el resultado con números y fuente bajo **Resultado**, cambia **Estado** y, si hace falta seguir midiendo, pon una nueva fecha en **Evaluar**.
- Respeta los umbrales de ruido de `docs/seo-strategy.md` §4: si en la fecha no hay muestra suficiente, el estado pasa a `aplazada` con nueva fecha; nunca se decide con ruido.

---

### D-2026-12-06-01 · Contenido útil y específico bajo el editor en cada página

- **Estado:** pendiente
- **Evaluar:** 2027-01-15
- **Decisión:** cada página indexable lleva bajo la herramienta un texto corto (≈ 120–300 palabras) específico de su búsqueda: para qué sirve ese requisito, qué resultado real da el motor y 2–3 FAQs visibles con `FAQPage` idéntico. **Solo información que no es evidente:** nada de pasos tipo «elige la foto, pulsa el botón, descarga» (ajuste pedido por el fundador el 2026-12-06: el texto obvio no ayuda al usuario ni a Google). Sustituye a la regla anterior «cero texto y cero FAQs», que copiaba a iLoveIMG.
- **Evidencia (2026-12-06):** producción tenía ~150–160 palabras por página y las 4 páginas de KB solo se diferenciaban en el número. Los competidores que ganan en búsquedas de KB exactos tienen texto: `imgsmaller` ~2.446 palabras, `11zon` ~1.017, `compress2go` ~1.556 (`docs/data/competitors-latest.json`). iLoveIMG posiciona con ~230 palabras gracias a una autoridad de dominio que FotoFormato no tiene.
- **Hipótesis:** con contenido distinto, Google muestra cada URL para su propia consulta (p. ej. `/comprimir-imagen-100-kb/` para «comprimir imagen a 100 kb») en lugar de agruparlas o no mostrar ninguna.
- **Métrica de éxito:** en Search Console, cada página de KB recibe impresiones de consultas que contienen su número, y ninguna consulta de KB se reparte entre dos URLs nuestras. La herramienta sigue ocupando la primera pantalla (test E2E).
- **Guardarraíl automático:** `npm run seo:audit` falla si una guía baja de 120 palabras, si las FAQs visibles no coinciden con `FAQPage` o si dos guías comparten más del 35 % del texto.
- **Resultado:** —

### D-2026-12-06-02 · El motor reduce píxeles antes de bajar la calidad por debajo de 0,6

- **Estado:** pendiente
- **Evaluar:** 2027-02-01
- **Decisión:** `src/engine/encoding.js` ya no baja la calidad JPG/WebP hasta 0,1 para conservar todos los píxeles. Mantiene la calidad ≥ 0,6 y reduce la resolución hasta que cabe; solo baja de 0,6 si las dimensiones mínimas obligatorias (presets) no permiten reducir más. La búsqueda binaria pasa de 4 a 5 pasos para aprovechar el límite.
- **Evidencia (2026-12-06, foto de cámara 3712 × 2474 px, 4 MB):**

  | Límite | Antes | Después |
  | --- | --- | --- |
  | 50 KB | 49,4 KB · 1688 × 1125 px a calidad ~0,1 (bloques visibles) | 49,8 KB · 790 × 527 px a calidad ≥ 0,6 |
  | 100 KB | 86,0 KB · 2387 × 1591 px | 99,3 KB · 1131 × 754 px |
  | 200 KB | 174,7 KB · 3712 × 2474 px a calidad mínima | 196 KB · 1721 × 1147 px |
  | 500 KB | 477 KB · 3712 × 2474 px | 499 KB · 3023 × 2015 px |

  Antes se desaprovechaba hasta un 24 % del límite (152 de 200 KB con la foto de ejemplo); ahora se usa el 97–99 %.
- **Hipótesis:** una foto más pequeña y limpia se percibe mejor que una grande llena de artefactos; menos usuarios repiten la exportación o abandonan antes de descargar.
- **Métrica de éxito:** con ≥ 30 `export_ok` con límite, `download_click / export_ok` ≥ 70 % y `ms` p75 de `export_ok` < 3.000 ms.
- **Resultado:** —

### D-2026-12-06-03 · Formato automático según transparencia real, no según extensión

- **Estado:** pendiente
- **Evaluar:** 2027-02-01
- **Decisión:** al abrir una imagen PNG/WebP/AVIF/GIF/TIFF el motor comprueba si tiene píxeles transparentes (`source.hasAlpha`). Con límite de peso, una imagen sin transparencia se guarda en JPG; solo las que tienen transparencia van a WebP (antes, cualquier PNG con límite salía en WebP).
- **Evidencia:** los formularios aceptan JPG con mucha más frecuencia que WebP; un PNG de captura o foto sin transparencia no necesita WebP.
- **Métrica de éxito:** `export_ok` con `format=webp` cae a < 10 % del total con límite, sin aumento de `export_fail`.
- **Resultado:** —

### D-2026-12-06-04 · Nuevas páginas `/comprimir-imagen-50-kb/` y `/comprimir-imagen-2-mb/`

- **Estado:** pendiente
- **Evaluar:** 2027-03-06
- **Decisión:** abrir dos URLs de límite exacto con guía propia; añadir el chip «50 KB» en el editor.
- **Evidencia (autocompletado de Google, 2026-12-06, `docs/data/demand-latest.json`):** «comprimir imagen a 50 kb» es la **primera** sugerencia de «comprimir imagen a» en España; «comprimir imagen a 2mb» y «comprimir imagen a 2mb gratis» aparecen en España.
- **Hipótesis:** son intenciones con la misma solución que las páginas existentes y competencia similar; con guía específica posicionan antes que una búsqueda genérica.
- **Métrica de éxito:** ≥ 100 impresiones en GSC por página en 90 días. Si a los 90 días tienen < 20 impresiones, revisar título/guía antes de abrir más páginas de tamaño (5 MB, 10 MB).
- **Resultado:** —

### D-2026-12-06-05 · Excluir tráfico propio y medir el SEO solo con visitas orgánicas

- **Estado:** pendiente
- **Evaluar:** 2027-01-06
- **Decisión:** el script de Umami lleva `data-domains="fotoformato.com"` (no cuenta previews, localhost ni copias) y cualquier visita con `?notrack` desactiva la analítica en ese navegador (`localStorage['umami.disabled']`; `?track` la reactiva). `telemetry:snapshot` añade `organicByPage` y `totals.organic_pageviews` (referrer de Google, Bing, DuckDuckGo, Ecosia, ChatGPT, Perplexity…).
- **Evidencia (2026-12-06):** 101 de 107 pageviews en Umami eran directas desde EE. UU., Francia y Corea en Chrome de escritorio (navegadores automatizados, agentes y el fundador); solo 6 venían de google.com.
- **Regla para agentes y fundador:** abrir producción siempre con `https://fotoformato.com/?notrack` una vez por navegador. Las herramientas `preview_*` y Playwright contra producción también.
- **Métrica de éxito:** en la siguiente revisión, < 20 % de pageviews directas desde países sin mercado objetivo.
- **Resultado:** —

### D-2026-12-06-06 · IndexNow en cada despliegue

- **Estado:** pendiente
- **Evaluar:** 2027-01-06
- **Decisión:** clave pública en `public/<clave>.txt`; `deploy.yml` ejecuta `scripts/indexnow.mjs` tras verificar producción (no bloqueante). `verify-deploy.mjs` comprueba que la clave se sirve.
- **Evidencia:** Bingbot solo había hecho 5 peticiones (`/`, `/robots.txt`, `/sitemap.xml`) frente a 129 de Googlebot. El índice de Bing alimenta Copilot y ChatGPT Search.
- **Métrica de éxito:** Bingbot rastrea las URLs nuevas en < 7 días tras un despliegue (logs de nginx).
- **Pendiente del fundador:** dar de alta `https://fotoformato.com` en Bing Webmaster Tools (se puede importar desde Search Console) para ver impresiones de Bing.
- **Resultado:** —

### D-2026-12-06-07 · Orden del backlog: documentos > PDF > redimensionar/WhatsApp > lotes; pt-BR antes que inglés

- **Estado:** pendiente
- **Evaluar:** 2027-01-20
- **Decisión:** el siguiente trabajo de producto es, en este orden: (1) presets de documento con proporción no cuadrada, mm → px, KB y lámina imprimible (visa EE. UU., 26 × 32 mm DNI/TIE/NIE, 3 × 4); (2) exportar a PDF; (3) redimensionar en px/% y modo con relleno para WhatsApp; (4) procesamiento por lotes. El primer idioma nuevo es portugués de Brasil, antes que inglés.
- **Evidencia (autocompletado, 2026-12-06):** sugerencias únicas por elemento del backlog: documentos 98, pt-BR 50, inglés 40, redimensionar/WhatsApp 34, PDF 10 (`docs/data/demand-latest.json` → `summary.byTarget`). Ejemplos: «foto para la tie», «foto para nie», «foto 26x32 mm» (ES), «foto para visa americana», «foto 3x4 online gratis» (CO), «comprimir imagem para 70k», «comprimir imagem para lattes», «foto 3x4 online grátis» (BR), «convertir foto a pdf», «heic a pdf». Lotes no aparece en el autocompletado de las semillas revisadas.
- **Límite de la evidencia:** el autocompletado demuestra que la búsqueda existe, no su volumen, y el conteo depende de las semillas elegidas. Antes de lanzar pt-BR, validar volúmenes con Keyword Planner o DataForSEO.
- **Métrica de éxito:** cada vertical lanzada consigue ≥ 100 impresiones en GSC en 90 días.
- **Resultado:** —

### D-2026-12-06-08 · Revisión automática quincenal de datos y estrategia

- **Estado:** pendiente
- **Evaluar:** 2027-02-01
- **Decisión:** una tarea programada ejecuta `docs/review-protocol.md` cada 14 días: refresca datos (`npm run seo:sync`, Search Console vía MCP), evalúa las decisiones vencidas de este archivo, registra la revisión en `docs/seo-research.md` y abre una PR con los cambios de datos y documentación.
- **Métrica de éxito:** cada revisión deja una entrada fechada en `docs/seo-research.md` §4 y ninguna decisión pasa más de 14 días vencida sin evaluar.
- **Resultado:** —

### D-2026-12-06-09 · Fotos de documento: visa EE. UU., carnet 26 × 32 mm y 3 × 4 cm con lámina 10 × 15 para imprimir

- **Estado:** pendiente
- **Evaluar:** 2027-03-06
- **Decisión:** primer elemento del backlog de D-2026-12-06-07. Tres presets de documento en `src/presets.js` (`documentPresets`) con proporción no cuadrada, píxeles calculados a 300 ppp desde los milímetros, peso máximo y formato JPG fijos, y una guía ovalada para la cara (`#face-guide`) en lugar del círculo de perfil. Tres páginas nuevas con el editor precargado: `/foto-visa-estados-unidos/` (cuadrada, 600–1200 px, ≤ 240 KB, requisito de travel.state.gov), `/foto-carnet/` (26 × 32 mm, 307 × 378 px, medida del RD 255/2025 del DNI) y `/foto-3x4/` (3 × 4 cm, 354 × 472 px). Tras preparar la foto, el botón «Lámina 10 × 15 cm para imprimir» (`src/engine/print-sheet.js`) descarga un JPG de 10 × 15 cm a 300 ppp con todas las copias que caben a tamaño real y líneas de corte: 2 de visa, 12 de carnet, 8 de 3 × 4. FotoFormato no cambia el fondo ni valida la cara; las guías lo dicen.
- **Evidencia (autocompletado, 2026-12-06, `docs/data/demand-latest.json`):** 98 sugerencias de documento, el mayor grupo del backlog. Ejemplos: «foto para visa americana», «foto 26x32 mm», «foto para la tie», «foto para nie» (ES), «foto 3x4 online gratis» (CO), «foto 3x4 online grátis» (BR). Competidor directo en España: `document-photo.com/es/` (`docs/seo-research.md` §2).
- **Medición del motor (2026-12-06, Chromium):** visa 1200 × 1200 px y 239 KB con una foto de 9 MP (1024 × 1024 px y 205 KB con la foto de ejemplo); carnet 307 × 378 px, 34–45 KB; 3 × 4 354 × 472 px, 47–61 KB.
- **Hipótesis:** las búsquedas de documento con medida concreta tienen menos competencia de las herramientas grandes de compresión y una intención clara de terminar la tarea (descargar e imprimir). La lámina 10 × 15 es la base del futuro pago puntual (fase 3).
- **Métrica de éxito:** (1) ≥ 100 impresiones en GSC por página en 90 días; (2) con ≥ 30 `export_ok` en estas páginas, `print_sheet / export_ok` ≥ 15 % en carnet y 3 × 4, que indicaría demanda real de la lámina antes de plantear cobrarla.
- **Cobertura tras el lanzamiento (autocompletado reclasificado el 2026-12-06):** 33 sugerencias pasan a páginas existentes (`/foto-carnet/` 21, `/foto-3x4/` 10, `/foto-visa-estados-unidos/` 2); las búsquedas con ciudad («foto carnet sevilla», «foto dni granada») se marcan fuera de alcance porque buscan un estudio cercano. Siguen 52 planificadas en `document-photos`: «foto infantil» / «tamaño infantil» (México, 15), «foto 4x4» (Argentina, 9), pasaporte (España, México, Colombia), CV / hoja de vida y visas de otros países (Colombia).
- **Siguiente paso si funciona:** los siguientes presets se eligen por ese recuento y por GSC: tamaño infantil (MX), 4 × 4 (AR), pasaporte y CV. TIE/NIE ya están en `/foto-carnet/` (misma medida); página propia solo si GSC muestra consultas separadas.
- **Resultado:** —

### D-2026-12-06-10 · Exportar a PDF de una página y páginas «foto a PDF» y «HEIC a PDF»

- **Estado:** pendiente
- **Evaluar:** 2027-03-06
- **Decisión:** segundo elemento del backlog de D-2026-12-06-07. Nuevo formato de salida PDF (`src/engine/pdf.js`): una página A4 o Carta, orientada como la foto, con la foto centrada y 1 cm de margen. La foto va dentro como JPG sin recodificar (`DCTDecode`), así que el ajuste a un peso máximo funciona igual que con JPG y el PDF pesa el JPG más ~0,7 KB. Sin metadatos (ni EXIF, ni GPS, ni autor). El selector «Página» (`#pdf-page`, A4 por defecto) solo aparece con PDF. PDF también está en «Otros» formatos del editor general. Páginas nuevas `/foto-a-pdf/` y `/heic-a-pdf/` con el formato fijado. `export_ok` añade `page` (`a4` / `letter`) cuando el formato es PDF.
- **Evidencia (autocompletado, 2026-12-06, `docs/data/demand-latest.json`):** «convertir foto a pdf» es la **primera** sugerencia de su semilla en España y «heic a pdf» la segunda de la suya; también «convertir foto a pdf gratis / iphone / online» y «comprimir imagen a pdf» (ES, MX, CO). En Brasil y EE. UU., «foto para pdf», «converter heic para pdf» y «heic to pdf» (mercados aún sin lanzar). Tras el lanzamiento, 9 sugerencias de España, México y Colombia pasan a `covered`.
- **Medición del motor (2026-12-06, Chromium):** foto de 9 MP (3712 × 2474 px, 4 MB) → PDF A4 de 1,98 MB sin límite; 975 KB a resolución completa con 1 MB; 500 KB a 3021 × 2013 px con 500 KB; 197 KB a 1720 × 1146 px con 200 KB (Carta). HEIC de ejemplo (1536 × 1024 px, 308 KB) → PDF de 298 KB. `pdfinfo` (poppler) lo lee como PDF 1.4 de 1 página, sin metadatos, y `pdftoppm` lo renderiza bien.
- **Hipótesis:** «convertir foto a pdf» y «heic a pdf» tienen la competencia de iLovePDF y Smallpdf, pero ninguno de los dos combina conversión y peso máximo en un paso sin subir el archivo; esa combinación (adjuntar un PDF de ≤ 1 MB a un trámite) es la ventaja de FotoFormato.
- **Métrica de éxito:** (1) ≥ 100 impresiones en GSC por página en 90 días; (2) con ≥ 30 `export_ok` con `format=pdf`, `download_click / export_ok` ≥ 70 %; (3) la proporción `page=letter` dice si conviene precargar Carta para visitas de México y Colombia.
- **Siguiente paso:** varias fotos en un mismo PDF, que depende de lotes (elemento 4 del backlog). Solo si GSC muestra consultas tipo «juntar fotos en pdf» o «varias fotos en un pdf».
- **Resultado:** —

### D-2026-12-06-11 · Cambiar tamaño (px / %) y «Foto completa» con relleno; páginas de redimensionar y foto de perfil de WhatsApp

- **Estado:** pendiente
- **Evaluar:** 2027-03-06
- **Decisión:** tercer elemento del backlog de D-2026-12-06-07.
  1. **Cambiar tamaño** (`#resize-action`, solo sin preset): ancho × alto en px, «Mantener proporción» y atajos 25/50/75 %. Con medidas exactas el motor fija los píxeles (`width`/`height` en la petición, hasta 4096 px, también para ampliar) y solo ajusta la calidad si hay peso máximo. Sin mantener la proporción, la foto **se recorta** a la nueva proporción en lugar de estirarse. Aviso visible al ampliar.
  2. **Foto completa** (`#fit-whole` en la vista previa, con cualquier recorte): el zoom puede bajar de 1 hasta que la foto entera cabe en el recorte; el espacio libre se rellena con la propia foto difuminada (reducción a 24 px y ampliación, igual en todos los navegadores y en workers), blanco o negro (`fill` en la petición). Arrastrar mueve la foto dentro del marco.
  3. Páginas nuevas `/redimensionar-imagen/` (sección «Cambiar tamaño» abierta, peso máximo plegado) y `/foto-perfil/whatsapp/` (preset WhatsApp con «Foto completa» activada por defecto).
  4. `export_ok` añade `resize: true` y `fill` (`blur` / `white` / `black`).
- **Evidencia (autocompletado, 2026-12-06, `docs/data/demand-latest.json`):** «foto para perfil de whatsapp» es la **primera** sugerencia de «foto para» en Argentina y México y la segunda en Colombia; «cambiar tamaño foto» y «redimensionar imagen» son las primeras de sus semillas en España, con variantes «online gratis», «iphone», «sin perder calidad», «en cm» y «para whatsapp». También «foto perfil whatsapp borrosa / pierde calidad / tamaño». Tras el lanzamiento, 29 sugerencias pasan a `covered` (16 redimensionar, 13 WhatsApp); las de WhatsApp sin relación con la foto («bloqueado», «vacaciones», «otoño», «descargar») se marcan fuera de alcance.
- **Medición del motor (2026-12-06, Chromium, foto de 3712 × 2474 px y 4 MB, JPG al 90 %):** 100 % → 1,98 MB; 75 % (2784 × 1856) → 1,03 MB; 50 % (1856 × 1237) → 488 KB; 25 % (928 × 619) → 136 KB. WhatsApp con foto completa → 640 × 640 px y 81 KB. Foto de ejemplo (1536 × 1024) ampliada a 3000 × 2000 → 796 KB.
- **Hipótesis:** en «foto de perfil de WhatsApp» la ventaja es no recortar (WhatsApp obliga a encajar la foto en un cuadrado); en «redimensionar imagen» competimos con herramientas grandes, y la diferencia es no deformar al cambiar la proporción y hacerlo sin subir la foto.
- **Métrica de éxito:** (1) ≥ 100 impresiones en GSC por página en 90 días; (2) con ≥ 30 `export_ok` en `/foto-perfil/whatsapp/`, ≥ 50 % con `fill` (la gente usa la foto completa, no solo el recorte); (3) con ≥ 30 `export_ok` con `resize: true`, `download_click / export_ok` ≥ 70 %.
- **Resultado:** —

### D-2026-12-06-12 · Varias fotos a la vez (hasta 30): ZIP o un PDF con una página por foto

- **Estado:** pendiente
- **Evaluar:** 2027-03-06
- **Decisión:** cuarto elemento del backlog de D-2026-12-06-07, pedido por el fundador el 2026-12-06. El selector de archivo y la zona de arrastre aceptan varias fotos (máximo 30). La primera se muestra en el editor como referencia y los ajustes (peso máximo, formato, cambiar tamaño, preset, foto completa) se aplican a todas:
  - el recorte de la primera es el que deje el usuario; en las demás se centra (con «Foto completa», ajustado a cada foto);
  - el formato automático y los porcentajes se calculan por foto; con «Mantener proporción», el lado escrito se mantiene y el otro sigue a cada foto;
  - el peso máximo vale **para cada foto** en el ZIP y **para el PDF entero** cuando el formato es PDF (se reparte entre páginas);
  - las fotos que no se pueden abrir o preparar se descartan y se listan; las demás se descargan;
  - salida: ZIP sin recompresión (`src/engine/zip.js`, nombres únicos, fecha fija 2020-01-01 para no guardar cuándo se hizo) o PDF de varias páginas (`jpegsToPdf` en `src/engine/pdf.js`);
  - «La mitad» se oculta con varias fotos, porque depende del peso de una sola.
  No se abre página propia: no hay búsquedas de lotes en el autocompletado revisado; la capacidad está en todas las páginas y se menciona en las guías de comprimir imagen y foto a PDF.
- **Evidencia:** el autocompletado no muestra «varias fotos» ni «en lote» en las semillas revisadas (`docs/data/demand-latest.json`). Competidores: `bulkpictools.com` basa su propuesta en lotes en cliente (`docs/seo-research.md` §2) e iLoveIMG cobra los lotes grandes en Premium.
- **Medición (2026-12-06, Chromium):** 3 fotos (JPG 1536 × 1024, HEIC 1536 × 1024, JPG de 9 MP) → ZIP de 2,56 MB y PDF A4 de 3 páginas de 2,57 MB, cada uno en ~0,35 s en un ordenador de escritorio. `unzip -t` y `pdfinfo` validan los archivos.
- **Hipótesis:** quien prepara fotos para un trámite o una web suele tener varias; hacerlas de una vez evita que vuelva a Google a buscar otra herramienta. Es también la base de un futuro plan de pago (lotes grandes).
- **Métrica de éxito:** con ≥ 30 `export_ok`, ≥ 10 % llevan `batch`; `batch_selected` → `export_ok` con `batch` ≥ 70 %; `failed` en < 5 % de los lotes.
- **Resultado:** —

### D-2026-12-06-13 · Versión en portugués de Brasil (`/pt/`): 7 páginas con `hreflang`

- **Estado:** pendiente
- **Evaluar:** 2027-03-06
- **Decisión:** quinto elemento del backlog de D-2026-12-06-07, pedido expresamente por el fundador el 2026-12-06 **sin validar antes los volúmenes** con Keyword Planner o DataForSEO (no hay acceso a ninguno de los dos). Se lanzan solo las páginas con demanda visible en el autocompletado de Brasil:
  - `/pt/` (↔ `/`), `/pt/comprimir-imagem/` (↔ `/comprimir-imagen/`), `/pt/converter-heic-para-jpg/` (↔ `/heic-a-jpg/`), `/pt/foto-para-pdf/` (↔ `/foto-a-pdf/`), `/pt/foto-3x4/` (↔ `/foto-3x4/`), `/pt/foto-perfil-whatsapp/` (↔ `/foto-perfil/whatsapp/`);
  - `/pt/comprimir-imagem-70-kb/`, sin equivalente en español: «70 KB» solo aparece en Brasil.
  Arquitectura:
  - cada página define `lang: 'pt'` y `alternate` (su versión en español) en `site/pages.js`; las dos versiones enlazan entre sí con `hreflang="es"`, `hreflang="pt-BR"` y `x-default` (la española);
  - `<html lang="pt-BR">`, `og:locale` `pt_BR`, JSON-LD con `inLanguage: pt-BR` y migas «Início» → `/pt/`;
  - la cabecera, el pie y los atajos solo enlazan páginas del mismo idioma, y el pie añade un enlace «Português» / «Español» a la otra versión, o a la portada del otro idioma si no hay versión;
  - la interfaz se escribe en español y `src/i18n.js` la traduce: en el build, el HTML estático de las páginas `/pt/` (lo que leen los buscadores); en el navegador, el texto que escribe el editor después (avisos, botones, errores), con un `MutationObserver` sobre `#workspace`;
  - los mensajes de error del motor siguen en español por dentro, así que `exportFailReason` y la telemetría clasifican igual en los dos idiomas;
  - las guías en portugués (`site/content.js`) reutilizan las mediciones reales del motor y no son traducciones literales;
  - la política de privacidad sigue solo en español.
- **Evidencia (autocompletado de Brasil, 2026-12-06, `docs/data/demand-latest.json`):** «comprimir imagem para 70k» es la primera sugerencia de «comprimir imagem para»; «reduzir tamanho de foto» tiene 10 variantes, entre ellas «online grátis», «sem perder qualidade», «para 70k» y «para whatsapp»; también «foto 3x4 online grátis / no celular / digital», «foto para pdf» (primera de «foto para»), «foto para perfil do whatsapp» y «converter heic para jpg». Tras el lanzamiento, el mercado `pt-BR` pasa a `live`: de sus 50 sugerencias, 29 quedan `covered`, 12 planificadas y 9 fuera de alcance. Siguen planificadas: tamaños sin página en portugués (200 KB, 500 KB, 1 MB, 2 MB, 10 MB), «para lattes», «converter heic para pdf» y «heic em png»; quedan 0 sin decisión.
- **Medición del motor (2026-12-06, Chromium, página `/pt/comprimir-imagem-70-kb/`):** foto de cámara de 9 MP (3712 × 2474 px, 4 MB) → 69,6 KB a 946 × 631 px; ejemplo JPG (1536 × 1024) → 69,1 KB a 976 × 651 px; ejemplo HEIC → 69,8 KB a 957 × 638 px.
- **Hipótesis:** en Brasil compiten sobre todo herramientas genéricas (iLoveIMG, Canva) que no combinan conversión, peso exacto y recorte en un paso sin subir la foto. Siete páginas bien enfocadas pueden conseguir impresiones antes que el catálogo español entero traducido.
- **Métrica de éxito:**
  1. ≥ 100 impresiones en GSC por página `/pt/` en 90 días, filtrando por país `BRA`.
  2. Google indexa las 7 páginas y no las trata como duplicadas de las españolas (inspección de URL).
  3. Con ≥ 30 visitas orgánicas a `/pt/`, `download_click / export_ok` en el mismo rango que en español.
  Si a los 90 días ninguna página `/pt/` llega a 100 impresiones, no se abren más páginas en portugués hasta tener volúmenes validados.
- **Resultado:** —

### D-2026-12-06-14 · Search Console y Lighthouse dentro de `seo:sync`; free-seo-mcp, SearXNG y Crawl4AI no se instalan

- **Estado:** pendiente
- **Evaluar:** 2027-01-03
- **Decisión:** el fundador pidió evaluar cuatro herramientas gratuitas para los flujos de SEO (free-seo-mcp, SearXNG MCP, Crawl4AI MCP y Lighthouse MCP). Resultado:
  - **Search Console pasa a script:** `scripts/gsc-snapshot.mjs` (`npm run gsc:snapshot`) llama a la API de Search Console con el token OAuth de solo lectura del MCP `google-search-console` y escribe `docs/data/gsc-latest.json` sin que un agente tenga que volcarlo a mano. Añade países, dispositivos, serie diaria, sitemaps e inspección de todas las URLs indexables (`indexing.notIndexed`, `indexing.canonicalMismatches`).
  - **Lighthouse como script, no como MCP:** `scripts/lighthouse-audit.mjs` (`npm run perf:audit`) audita en móvil cada ruta indexable de producción (con `?notrack`) usando el Chromium de Playwright y escribe `docs/data/lighthouse-latest.json`. Un script lo puede ejecutar cualquier agente o la revisión programada sin configurar un MCP en cada máquina, y su salida entra en el tablero.
  - **Reenvío del sitemap con un token de escritura aparte:** `scripts/gsc-sitemap.mjs` (`npm run gsc:sitemap`) reenvía `sitemap.xml` con su propio token OAuth de alcance `webmasters`, guardado en `~/.config/fotoformato/gsc-write-token.json` (permisos 600) tras una autorización única del fundador (`npm run gsc:authorize -- --write`, que imprime la URL de consentimiento y recibe la respuesta en un servidor local con PKCE; con `--readonly` renueva también el token del MCP, cuya herramienta `reauthenticate` no puede abrir el navegador desde el MCP). El MCP sigue en solo lectura: activar `GSC_ALLOW_DESTRUCTIVE=true` le daría también `add_site` y `delete_site` a cualquier agente. Con `--if-stale` solo reenvía si la copia de Google no coincide con el sitemap en vivo o lleva más de 7 días sin leerse, y no repite un reenvío pendiente de menos de 2 días. La revisión quincenal lo ejecuta. **Pedir la indexación de URLs concretas no es automatizable:** la URL Inspection API solo lee y la Indexing API de Google solo admite ofertas de empleo y eventos en directo.
  - Los dos entran en `npm run seo:sync` y `scripts/seo-report.mjs` los convierte en indicaciones (URLs sin indexar, sitemap sin releer, canónicas distintas, rutas con rendimiento < 90, LCP > 2500 ms o CLS > 0,1, auditorías SEO fallidas). `seo:sync` hace ahora `vite build` antes de `seo-audit.mjs`, que fallaba en un worktree nuevo sin `dist/`.
  - **free-seo-mcp no se instala** (revisión de código del 2026-12-06 en `docs/seo-research.md` §4). El autocompletado de Google ya lo cubre `scripts/demand-snapshot.mjs`; su herramienta `estimate_volumes` convierte el interés relativo de Google Trends en «volúmenes» multiplicando impresiones de Bing por 8, lo que contradice la regla de no inventar volúmenes; y es una versión 0.1.0 de un solo autor. Lo único con datos reales que aporta es la API de Bing Webmaster Tools, que se llamará directamente con un script cuando el fundador dé de alta el sitio.
  - **SearXNG no se instala:** mezcla resultados de varios buscadores, así que su orden no es el de Google España; las posiciones reales salen de Search Console.
  - **Crawl4AI no se instala:** `seo-audit.mjs --competitors` ya lee los 16 competidores; si alguno necesitara ejecutar JavaScript, se usa el Playwright que ya está en el repositorio.
- **Evidencia:** primera ejecución de `npm run gsc:snapshot` (2026-12-06): Google reconoce 9 de las 25 URLs indexables; las 16 páginas publicadas el 2026-12-06 figuran como «Google no reconoce esta URL» y el sitemap consta con 4 URLs en su última lectura. Ese dato no aparecía en el tablero porque `gsc-latest.json` se escribía a mano con 9 URLs. Lighthouse móvil: ver `docs/data/lighthouse-latest.json`.
- **Hipótesis:** con Search Console e indexación por URL capturadas en cada `seo:sync`, la revisión quincenal detecta páginas sin indexar o lentas en el mismo día, sin depender de que el agente recuerde los pasos del MCP.
- **Métrica de éxito:** en la revisión del 2027-01-03, `gsc-latest.json` y `lighthouse-latest.json` se han refrescado solos en cada `seo:sync` y las 25 URLs indexables aparecen como indexadas (o el tablero indica cuáles no y por qué).
- **Resultado:** —

### D-2026-12-06-15 · API de Bing Webmaster Tools: datos del sitio, sitemap y volúmenes reales de Bing

- **Estado:** pendiente
- **Evaluar:** 2027-01-03
- **Decisión:** con la clave de API que creó el fundador (guardada en `~/.config/fotoformato/bing-api-key`, permisos 600), `scripts/bing-webmaster.mjs` llama directamente a la API JSON de Bing Webmaster Tools, sin instalar free-seo-mcp (D-2026-12-06-14):
  - `npm run bing:snapshot -- --write` → `docs/data/bing-latest.json` (impresiones y clics por día, consultas, páginas, rastreo, sitemaps, cuota). Entra en `seo:sync`.
  - `npm run bing:sitemap -- --if-stale` → reenvía el sitemap si la copia de Bing tiene otro número de URLs que el sitemap en vivo o lleva más de 7 días sin leerse. Lo ejecuta la revisión quincenal junto a `gsc:sitemap`.
  - `npm run bing:keywords -- "consulta" … --country xx --language xx-XX --write` → `docs/data/bing-keywords-latest.json`: impresiones semanales reales de la consulta exacta en Bing (`GetKeywordStats`, ~25 semanas). **Es la primera fuente de volumen verificable del proyecto**, pero solo de Bing: sirve para ordenar intenciones y mercados entre sí, no para deducir el volumen de Google. Un 0 significa por debajo del umbral de Bing, no demanda nula.
- **Evidencia (2026-12-06):** la API confirma el sitio verificado. La copia del sitemap en Bing tenía 9 URLs (leída el 2026-12-05); tras `bing:sitemap` pasó a 25 URLs el mismo día. Volúmenes de Bing, media semanal de las últimas 4 semanas:
  - **es-ES:** «heic a jpg» 119, «comprimir imagen» 93, «convertir foto a pdf» 91, «foto a pdf» 88, «redimensionar imagen» 34, «foto carnet» 34, «reducir tamaño foto» 19, «heic a pdf» 19. Por debajo del umbral (0): tamaños en KB y MB, «foto 26x32», «foto visa americana», «foto perfil whatsapp», «foto perfil linkedin», «cambiar tamaño foto», «foto carnet online».
  - **es-MX:** «foto a pdf» 25, «heic a jpg» 19, «comprimir imagen» 18, «foto tamaño infantil» 8.
  - **pt-BR:** «comprimir imagem» 431, «foto para pdf» 340, «foto 3x4» 317, «converter heic para jpg» 199, «reduzir tamanho de foto» 29, «foto 3x4 online» 23; «comprimir imagem para 70kb» y «foto perfil whatsapp» por debajo del umbral.
  - **en-US:** «heic to jpg» 3779, «resize image» 949, «passport photo» 542, «compress image» 210, «photo to pdf» 104.
- **Hipótesis:** con volúmenes reales de Bing por mercado, las decisiones de abrir páginas o idiomas pueden citar una cifra medida en lugar de solo el autocompletado.
- **Métrica de éxito:** en la revisión del 2027-01-03, `bing-latest.json` se ha refrescado en cada `seo:sync`, el sitemap de Bing coincide con el número de URLs indexables, y toda propuesta de página o idioma nueva cita `bing-keywords-latest.json`.
- **Resultado:** —

### D-2026-12-07-01 · Botón «Compartir» con la foto exportada (Web Share API)

- **Estado:** pendiente
- **Evaluar:** 2027-03-07
- **Decisión:** junto a «Descargar» aparece «Compartir», que pasa el archivo exportado a `navigator.share({ files })`. Solo se muestra si `navigator.canShare` acepta ese archivo (en la práctica: Safari iOS/macOS, Chrome Android, Chrome/Edge en Windows y ChromeOS; no en Linux ni para ZIP). Sin textos explicativos: el menú del sistema ya ofrece AirDrop, Quick Share, «Guardar imagen» en Fotos y las apps instaladas. Evento `share_click` (`format`) al completar el envío; la conversión pasa a contar `download_click + share_click`.
- **Evidencia (2026-12-07):** la app móvil de GitHub no permite cambiar la foto de perfil, así que quien prepara el avatar en el móvil necesita llevar la foto al ordenador. En iOS, «Descargar» deja el archivo en la app Archivos, no en Fotos. Telemetría a 2026-12-05: 3 de 9 visitas desde móvil (muestra por debajo del umbral, la decisión es barata y no necesita servidor).
- **Hipótesis:** en móvil, parte de los usuarios prefiere compartir a descargar; sin el botón, esas sesiones terminan sin conversión o con la foto en un sitio donde no la encuentran.
- **Métrica de éxito:** con ≥ 30 `export_ok` desde móvil, `share_click / (download_click + share_click)` ≥ 15 % en móvil y la conversión móvil no baja respecto a la anterior. Si `share_click` queda por debajo del 5 %, se retira el botón.
- **Alternativa descartada por ahora:** transferencia móvil ↔ ordenador por QR con WebRTC (necesita servidor de señalización y, con TURN, pasar bytes cifrados por el VPS). Se reconsidera si `share_click` confirma la necesidad.
- **Resultado:** —

### D-2026-12-07-02 · Limpieza de telemetría (Web Vitals, GSC, Bing), navegación/enlazado interno, entidades/GEO y CTA sticky en móvil

- **Estado:** pendiente
- **Evaluar:** 2027-01-07
- **Decisión:**
  1. **Telemetría y datos:** `initWebVitals()` en `src/telemetry.js` acumula LCP, CLS (ventanas de sesión) e INP (`interactionId`, `durationThreshold: 40`, percentil ~98) y envía **un único evento por métrica** al ocultarse la página (`visibilitychange` → `hidden` / `pagehide`). `scripts/gsc-snapshot.mjs` pasa por defecto a `dataState: 'all'` y `LAG_DAYS = 1` (flag `--final` para datos confirmados). `scripts/telemetry-snapshot.mjs` extrae `inputFormats` y `outputFormats`; `scripts/seo-report.mjs` añade `share_click` en §6 y canales externos no buscadores en §8. `scripts/bing-webmaster.mjs` incorpora `urls` (`SubmitUrlbatch`, `npm run bing:urls`).
  2. **Navegación y enlazado interno:** `.app-nav` enlaza las 6 verticales en español y las 5 en portugués (`site/pages.js`). `/` y `/pt/` añaden chips `#quick-links` bajo `#trust-row` hacia sus páginas principales.
  3. **Entidades y GEO:** `/pt/comprimir-imagem-70-kb/` incorpora explícitamente **Currículo Lattes (CNPq)** en descripción, guía y `FAQPage`; `/foto-carnet/` cubre **DNI, pasaporte, TIE, NIE y carné** junto a una tabla HTML comparativa de medidas oficiales; `/foto-3x4/` y `/pt/foto-3x4/` sustituyen referencias meta-SEO por usos reales; se publica `/llms.txt`.
  4. **UX móvil:** en `max-width: 54rem`, `body.has-source .output` queda fijado al borde inferior (`position: sticky; bottom: 0`) con `scroll-padding-bottom` para que «Preparar» y «Descargar» no queden fuera de pantalla al abrir una foto.
- **Evidencia (2026-12-07):**
  - En vivo (`telemetry-snapshot.mjs`): `inp` había registrado **5.634 eventos en 127 pageviews** (~44 por visita) al dispararse en cada entrada ≥ 16 ms.
  - `gsc-snapshot.mjs` con `LAG_DAYS = 3` ocultaba las primeras 10 impresiones registradas el 2026-12-06 (`dataState: 'all'` vía MCP sí las mostró: 6 no-marca en `/comprimir-imagen/`, pos. 25–94).
  - En SERPs reales de Brasil y España, `/pt/comprimir-imagem-70-kb/` omitía «Currículo Lattes», `/foto-carnet/` omitía «TIE/NIE/pasaporte/carné», la cabecera ocultaba 3 de 6 verticales, `/` no distribuía enlazado sobre el pliegue, y en móvil (`375×667`) el botón primario quedaba debajo de todo el inspector.
- **Hipótesis:** corregir la recolección de vitals elimina ruido en PostgreSQL/Umami; exponer las 6 verticales, chips desde portada y entidades clave mejora rastreo, reparto de autoridad interna y relevancia en Google/Bing/IA; la barra sticky en móvil mejora `download_click / file_selected` cuando llegue muestra suficiente.
- **Métrica de éxito:** (1) en la siguiente captura de Umami tras el despliegue, ratio de eventos `inp` ≤ 1 por pageview; (2) Bingbot empieza a rastrear las 25 URLs enviadas con `SubmitUrlbatch` y `/llms.txt` recibe lecturas de bots IA; (3) con ≥ 30 `file_selected` móviles, tasa `(download_click + share_click) / file_selected` igual o superior a escritorio.
- **Resultado:** —

### D-2026-12-07-03 · Versión mínima en inglés (`/en/`), Service Worker offline y preparación open source

- **Estado:** pendiente
- **Evaluar:** 2027-03-07
- **Decisión:**
  1. Abrir 5 páginas en inglés (`/en/`, `/en/heic-to-jpg/`, `/en/compress-image/`, `/en/photo-to-pdf/`, `/en/us-visa-photo/`) usando la misma arquitectura `src/i18n.js` multi-idioma (`translate(text, lang)`, `translateLive(root, lang)`), guías propias en `site/content.js` y `versions` compartido en `site/pages.js` para emitir `hreflang` simétrico entre `es`, `pt-BR`, `en` y `x-default`.
  2. Emitir `/sw.js` en `site/pages.js` (`generateBundle`) precacheando únicamente el shell mínimo (CSS + JS principal + `export-worker`, sin precargar los WASM pesados) y cacheando bajo demanda el resto de assets/códecs; navegaciones *network-first* con fallback al shell del idioma correspondiente; nunca cachear `/m/` (Umami). Registro en `src/main.js` solo en producción.
  3. Añadir licencia `MIT` (`LICENSE`) y actualizar `README.md` en inglés documentando rutas ES/PT/EN, modo offline y licencias de dependencias (`libheif-js` LGPL-3.0).
- **Evidencia (2026-12-06 / 2026-12-07):**
  - En `docs/data/bing-keywords-latest.json` (D-2026-12-06-15), `en-US` concentra de 10× a >30× más impresiones semanales que `es-ES` («heic to jpg» 3779 vs 119; «resize image» 949 vs 34; «passport photo» 542; «compress image» 210 vs 93; «photo to pdf» 104 vs 88).
  - Con 0 backlinks externos, lanzar en Hacker News (`Show HN`), Reddit (`r/InternetIsBeautiful`, `r/privacy`, `r/selfhosted`) y Product Hunt exige interfaz en inglés y una prueba verificable diferencial (*funciona sin red / en modo avión* y código abierto auditado).
- **Hipótesis:** los enlaces obtenidos con el lanzamiento técnico en inglés elevan la autoridad del dominio completo (`fotoformato.com`), acelerando la salida del *sandbox* también en español y portugués, y las 5 páginas `/en/` captan impresiones Tier-1 con mayor RPM futuro.
- **Métrica de éxito:** (1) las 5 URLs `/en/` se indexan en Google sin conflictos de canónica; (2) ≥ 100 impresiones en GSC en `USA`/`GBR`/`CAN` en 90 días; (3) tras el lanzamiento técnico, aparición de dominios de referencia externos en Search Console / logs y crecimiento de rastreo orgánico.
- **Resultado:** —

### D-2026-12-07-04 · Fondo blanco local en cliente para fotos de documento

- **Estado:** pendiente
- **Evaluar:** 2027-03-07
- **Decisión:** añadir la casilla opcional «Fondo blanco» en el editor cuando está activo un preset de documento (`framing.guide === 'face'` y no hay lote). Usa `@mediapipe/tasks-vision` (`ImageSegmenter` + `selfie_segmenter.tflite`, delegado `CPU`) con carga diferida bajo demanda desde archivos propios autoalojados (`/mediapipe/vision_wasm_internal.{js,wasm}` y `/models/selfie_segmenter.tflite`), sin peticiones a CDNs externos ni coste inicial de descarga si no se activa.
- **Evidencia (2026-12-07):** en fotos de documento (`/foto-carnet/`, `/foto-3x4/`, `/foto-visa-estados-unidos/`, `/pt/foto-3x4/`), exigir pared blanca previa frena conversiones en móvil; hasta ahora las guías indicaban que no cambiábamos el fondo. Con segmentación 100 % en navegador se mantiene la promesa de privacidad (cero subidas) y coste marginal 0 €.
- **Hipótesis:** ofrecer fondo blanco opcional con un clic aumenta la tasa de exportación en las páginas de foto de documento sin degradar LCP ni las visitas que no lo usan.
- **Métrica de éxito:** carga inicial (sin activar la casilla) con cero peticiones a WASM/modelo y `LCP`/`INP` sin regresión; en las sesiones de documento con ≥ 30 exportaciones tras el despliegue, tasa de uso de `whiteBg: true` y conversión `(download_click + share_click) / visitas` igual o superior a la línea base, con baja proporción de `white_bg_fail`.
- **Alternativa descartada por ahora:** segmentación en servidor o API de terceros (rompe el principio de no subir fotos y añade coste por imagen); aplicar por defecto en foto de perfil/lote (riesgo de artefactos en fondos complejos fuera de retratos frontales).
- **Resultado:** —
