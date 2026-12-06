# Sistema de Diseño — Taller Claro

Guía viva de identidad visual, primitivos CSS y lenguaje de **FotoFormato** (`https://fotoformato.com`). Cualquier agente o desarrollador que añada nuevas capacidades (procesamiento por lotes, redimensionado, modo relleno para WhatsApp, foto carnet/DNI o nuevos idiomas) debe construir sobre estas piezas manteniendo una aplicación de utilidad pura en una sola pantalla.

---

## 1. Principios de identidad («Taller Claro»)

1. **Solo modo claro (`color-scheme: light`):** Superficie base gris papel neutro (`#F6F6F4`), tarjetas blancas (`#FFFFFF`) con borde sutil (`#E3E3DD`), pocillos rebajados (`#EFEFEC`) y tinta casi negra (`#161614`).
2. **Acentos funcionales mínimos:** La fotografía aporta todo el color. El negro tinta (`#161614`) marca controles activos y acción de preparar; el verde esmeralda (`#117A4B` / `#E8F5EE`) se reserva para descarga lista y ahorro «Antes → Después»; el carmesí (`#C42B23`) queda solo para errores.
3. **Utilidad en una pantalla, cero cajas anidadas:** Sin subtítulos redundantes, sin bloques explicativos ni paredes de FAQ debajo de la herramienta. La dropzone (`.dropzone`) y el escenario (`.stage-panel`) son superficies únicas directas (sin tarjeta dentro de tarjeta).
4. **Silencio por defecto:** Sin repetir valores que el usuario ya ve en el control activo ni añadir notas explicativas obvias; solo se muestran avisos cuando hay una consecuencia real (p. ej., pérdida de transparencia al exportar a JPG/BMP o codificación más lenta en AVIF).
5. **Rendimiento sin fricción:** CSS nativo en 3 capas servido por Vite, fuentes del sistema sin descargas externas y carga diferida de decodificadores WASM y fotos de ejemplo hasta que el usuario interactúa.

---

## 2. Arquitectura en capas (`src/styles/`)

`src/style.css` importa las tres capas en orden estricto (compartido entre `src/main.js` y `src/plain.js`):

```css
@import './styles/tokens.css';
@import './styles/primitives.css';
@import './styles/workspace.css';
```

### Capa 1 — `src/styles/tokens.css`
- **Paleta:** `--ff-p-white`, `--ff-p-canvas`, `--ff-p-well`, `--ff-p-hover`, `--ff-p-border`, `--ff-p-border-strong`, tintas `--ff-p-ink-950` a `--ff-p-ink-400`, verde `--ff-p-emerald-*` y rojo `--ff-p-red-*`.
- **Escala tipográfica y radios:** `--ff-text-xs` (`0.75rem`) a `--ff-text-title`, radios utilitarios (`6px`, `10px`, `14px`) y elevación mínima.
- **Tokens semánticos:** `--surface-*`, `--ink-*`, `--border-*`, `--action-primary-*`, `--action-success-*`, `--status-success-*`, `--status-error-*`, `--focus-ring`.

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
Compone el taller de una sola pantalla sobre los 10 primitivos: barra superior (`.app-bar` con `.app-nav` siempre visible en móvil y escritorio), zona de trabajo centrada en la primera pantalla (`.workbench`, `.dropzone`, `.quick-links`), mesa de edición en 2 columnas en escritorio y 1 en móvil (`.editor-grid`, `.stage-panel`, `.crop-bar`, `.inspector`, `.preset-spec`, `.preset-banner`, `.result-card`) y pie compacto (`.site-footer`).

---

## 3. Invariantes obligatorios

- Conservar un único `<h1>` por página (sin `<h2>` dentro del editor oculto).
- No cargar imágenes de ejemplo ni codecs WASM hasta que el usuario pulse «Probar ejemplo» o elija un archivo.
- Mantener los IDs y etiquetas accesibles estables (`#choose`, `#sample`, `#replace`, `#prepare`, `#download`, `#export-status`, `#limit`, `#size-unit`, etc.).
- Verificar siempre `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium` tras cualquier cambio.
