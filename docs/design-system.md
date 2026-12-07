# Sistema de Diseño — Revelado

Guía viva de identidad visual, primitivos CSS y lenguaje de **FotoFormato** (`https://fotoformato.com`). Cualquier agente o desarrollador que añada nuevas capacidades (procesamiento por lotes, redimensionado, modo relleno para WhatsApp, foto carnet/DNI o nuevos idiomas) debe construir sobre estas piezas manteniendo una aplicación de utilidad pura en una sola pantalla.

---

## 1. Principios de identidad («Revelado»)

La identidad toma como referencia el cuarto oscuro de fotografía: **papel fotográfico cálido + naranja de revelado**. Se eligió así (2026-12-06) porque los competidores directos en español usan azul (iLoveIMG, Convertio, ImgSmaller), verde (ResizePixel, TinyPNG) o rosa/coral con ilustración (compressimage.io); el naranja sobre papel cálido no lo usa ninguno de los 16 analizados en `docs/data/competitors-latest.json`.

1. **Solo modo claro (`color-scheme: light`):** fondo papel cálido (`#FBF8F3`) con un halo naranja muy suave en la parte superior, tarjetas blancas (`#FFFFFF`) con borde cálido (`#E9E2D6`), pocillos (`#F4EFE7`) y tinta cálida (`#1F1A17`).
2. **Un color de marca con un solo trabajo:** el naranja (`#E4502A` en logotipo, `#C93F1A` en botones, `#A8350F` en texto) marca **la acción que hace avanzar** («Elegir foto», «Preparar foto») y el **estado seleccionado** (chips, segmentos, plataformas, navegación activa, en tinte `#FFF3EE`). El verde (`#0E7A4B` / `#E9F6EF`) se reserva para «Descargar foto», el ahorro «Antes → Después» y los checks de garantía; el carmesí (`#C42B23`) solo para errores. Contraste AA verificado: `#C93F1A` sobre blanco 4,99:1; `#A8350F` sobre `#FFF3EE` 6,4:1; `#7A716A` sobre papel 4,51:1.
3. **Logotipo («marco desplazado»):** cuadrado naranja con un marco blanco tenue (la foto original) y una tarjeta de foto blanca desplazada abajo a la derecha (la foto ya formateada). Se lee a 16 px en la pestaña y en los resultados de Google. Fuente única: `public/mark.svg`; derivados: `favicon.ico` (16/32/48), `apple-touch-icon.png` (180, a sangre), `icon-192.png` / `icon-512.png` (manifiesto, `maskable`), `logo.png` (512, Organization en JSON-LD) y `og-image.jpg` (1200×630).
4. **Logotipo tipográfico bicolor:** «Foto» en tinta + «Formato» en naranja (`.brand-word`), peso 760, tracking −0,035em. Sin fuentes web: se usa la fuente del sistema para no penalizar LCP.
5. **Etiqueta de formato (`.format-ticket`):** elemento firma de la página de inicio de cada herramienta. Muestra qué entra y qué sale en esa URL concreta (`JPG · PNG · HEIC → Máx. 200 KB`, `HEIC → JPG`, `Tu foto → 400 × 400 px`). Se define por página en `site/pages.js` (`ticket: [entrada, salida]`). Confirma en un segundo que la página resuelve la búsqueda con la que llegó el usuario.
6. **Fila de garantías (`#trust-row`):** exactamente tres promesas verificables bajo la zona de subida: «Tus fotos no salen de tu dispositivo», «Gratis y sin registro», «Sin marca de agua». Se oculta al cargar una foto. No añadir promesas que puedan dejar de ser ciertas (p. ej. «sin anuncios» o «sin cookies», ya que la fase 3 de monetización puede introducirlos).
7. **La herramienta es la primera pantalla, cero cajas anidadas:** sin subtítulos redundantes ni textos explicativos alrededor de la herramienta. La zona de subida (`.dropzone`) y el escenario (`.stage-panel`) son superficies únicas directas, y `.workbench` ocupa al menos el alto de la ventana cuando la página tiene guía.
8. **La guía vive debajo, en `.page-guide` (`<article id="guide">`, `.ff-container-narrow`):** texto de lectura en `--ink-secondary`, `<h2>` en tinta, enlaces en `--brand-ink` subrayados, tablas comparativas limpias (con scroll horizontal en móvil) y FAQs como `<details class="faq-item">` separados por una línea. Sin tarjetas, iconos ni ilustraciones: solo texto útil (decisión D-2026-12-06-01).
9. **Guías de encuadre:** las fotos de perfil usan el círculo (`#circle-guide`); las de documento, un óvalo discontinuo blanco (`#face-guide`) cuyo alto es la proporción de cabeza del preset (`face`). Con varias fotos, `.batch-note` (fondo `--selected-bg`) bajo el nombre de la foto explica que los ajustes se aplican a todas; el botón principal pasa a «Preparar N fotos» y la descarga a «Descargar ZIP (N fotos)» / «Descargar PDF (N páginas)». «Foto completa» (`.crop-whole`: casilla `#fit-whole` y selector `#fill`) va bajo el zoom de la vista previa y solo se ve cuando hay recorte. «Cambiar tamaño» (`#resize-action`) es un desplegable del inspector con los mismos chips que «Peso máximo» (`.size-choices`), ancho × alto en `.resize-grid` y la casilla «Mantener proporción»; se oculta con presets. El selector «Página» del PDF (`#pdf-page-field`, A4 / Carta) solo se muestra cuando el formato de salida es PDF, bajo el selector de formato. La lámina para imprimir es un botón secundario (`#print-sheet`, `.ff-btn-secondary`) bajo «Descargar foto», visible solo con presets que tienen tamaño de impresión.
10. **Silencio por defecto:** solo se muestran avisos cuando hay una consecuencia real (pérdida de transparencia en JPG/BMP, AVIF lento).
10. **Rendimiento sin fricción:** CSS nativo en 3 capas, fuentes del sistema y carga diferida de decodificadores WASM y fotos de ejemplo hasta que el usuario interactúa.

## 2. Arquitectura en capas (`src/styles/`)

`src/style.css` importa las tres capas en orden estricto (compartido entre `src/main.js` y `src/plain.js`):

```css
@import './styles/tokens.css';
@import './styles/primitives.css';
@import './styles/workspace.css';
```

### Capa 1 — `src/styles/tokens.css`
- **Paleta:** `--ff-p-white`, `--ff-p-paper`, `--ff-p-well`, `--ff-p-hover`, `--ff-p-border`, `--ff-p-border-strong`, tintas `--ff-p-ink-950` a `--ff-p-ink-400`, marca `--ff-p-brand-*`, verde `--ff-p-emerald-*` y rojo `--ff-p-red-*`.
- **Escala tipográfica y radios:** `--ff-text-xs` (`0.75rem`) a `--ff-text-title`, radios utilitarios (`6px`, `10px`, `14px`) y elevación mínima.
- **Tokens semánticos:** `--surface-*`, `--ink-*`, `--border-*`, `--brand*`, `--action-primary-*` (naranja), `--selected-*` (tinte naranja para estados elegidos), `--action-success-*`, `--status-success-*`, `--status-error-*`, `--focus-ring` (naranja).

### Capa 2 — `src/styles/primitives.css` (10 primitivos explícitos)
1. **Contenedores:** `.ff-container` (`64rem`) y `.ff-container-narrow` (`46rem`).
2. **Tarjetas:** `.ff-card` (superficie blanca con borde y sombra ligera).
3. **Pocillos:** `.ff-well` (superficie rebajada `#EFEFEC` para el visor de foto).
4. **Botones:** `.ff-btn` con variantes `.ff-btn-primary`, `.ff-btn-success`, `.ff-btn-secondary`, `.ff-btn-ghost` y `.ff-btn-sm`.
5. **Control segmentado:** `.ff-segmented` + `.ff-segment` (usado en el selector de formato con `Auto (XXX)` dinámico).
6. **Chips:** `.ff-chip` (selección de límites de peso y formatos secundarios) y `.ff-chip-link` (atajos entre subpáginas).
7. **Controles de formulario:** `.ff-label`, `.ff-hint`, `.ff-input`, `.ff-select`, `.ff-input-group`, `.ff-range`.
8. **Indicadores:** `.ff-badge` (`.ff-badge-neutral`, `.ff-badge-success`) con `tabular-nums`.
9. **Desplegables:** `.ff-disclosure` (secciones opcionales del inspector y posición exacta del recorte).
10. **Alertas:** `.ff-alert` (`.ff-alert-error`), oculto automáticamente cuando está vacío.

### Capa 3 — `src/styles/workspace.css`
Compone el taller de una sola pantalla sobre los 10 primitivos: barra superior (`.app-bar` con `.app-nav` siempre visible en móvil y escritorio, 6 verticales en ES y 5 en PT), zona de trabajo centrada en la primera pantalla (`.workbench`, `.dropzone` con `.format-ticket`, `.trust-row`, `.quick-links` también en portadas `/` y `/pt/`), mesa de edición en 2 columnas en escritorio y 1 en móvil con barra `.output` sticky abajo en móvil cuando hay foto cargada (`.editor-grid`, `.stage-panel`, `.crop-bar`, `.inspector`, `.preset-spec`, `.preset-banner`, `.result-card`, `.face-guide`), guía bajo la primera pantalla (`.site-main`, `.page-guide`, `.guide-section`, tablas de `.page-guide`, `.faq-item`) y pie compacto con marca (`.site-footer`, `.footer-brand`).

---

## 3. Invariantes obligatorios

- Conservar un único `<h1>` por página (sin `<h2>` dentro del editor oculto).
- No cargar imágenes de ejemplo ni codecs WASM hasta que el usuario pulse «Probar ejemplo» o elija un archivo.
- Cada página de herramienta define su `ticket` en `site/pages.js`; la fila de garantías mantiene 3 elementos.
- Cualquier cambio del logotipo se hace en `public/mark.svg` y se regeneran todos sus derivados (favicon, iconos, `logo.png`, `og-image.jpg`).
- Mantener los IDs y etiquetas accesibles estables (`#choose`, `#sample`, `#replace`, `#prepare`, `#download`, `#export-status`, `#limit`, `#size-unit`, etc.).
- Verificar siempre `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium` tras cualquier cambio.
