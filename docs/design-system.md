# Sistema de Diseño — Taller Claro

Guía viva de identidad visual, primitivos CSS y lenguaje de **FotoFormato** (`https://fotoformato.com`). Cualquier agente o desarrollador que añada nuevas capacidades (procesamiento por lotes, redimensionado, modo relleno para WhatsApp, foto carnet/DNI o nuevos idiomas) debe construir sobre estas piezas manteniendo una interfaz de utilidad directa, sin jerga ni relleno visual.

---

## 1. Principios de identidad («Taller Claro»)

1. **Solo modo claro (`color-scheme: light`):** Superficie base gris papel neutro (`#F6F6F4`), tarjetas de trabajo blancas (`#FFFFFF`) con borde sutil (`#E3E3DD`), pocillos rebajados (`#EFEFEC`) y tinta casi negra (`#161614`) con contraste alto.
2. **Acentos funcionales mínimos:** Toda la cromática la aporta la foto del usuario. El negro tinta (`#161614`) marca los controles activos y la acción de preparar; el verde esmeralda (`#117A4B` / `#E8F5EE`) se reserva exclusivamente para el botón de descarga lista y la tarjeta de ahorro «Antes → Después»; el carmesí (`#C42B23`) queda solo para errores.
3. **Utilidad directa sobre landing de marketing:** Cabecera compacta siempre visible en escritorio y móvil, entrada rápida centrada en la tarea y controles clave (`Peso máximo` y `Formato`) visibles al instante al cargar una foto, sin acordeones innecesarios ni cajas decorativas.
4. **Lenguaje claro para cualquier persona:** Cero jerga técnica en títulos, controles o ayudas (evitar tecnicismos como `EXIF`, `CSS`, `decimales/binarios`, `lado más largo` o párrafos largos). El flujo se entiende leyendo un máximo de 3–5 palabras por control.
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
- **Paleta:** `--ff-p-white` (`#ffffff`), `--ff-p-canvas` (`#f6f6f4`), `--ff-p-well` (`#efefec`), `--ff-p-hover` (`#e7e7e2`), `--ff-p-border` (`#e3e3dd`), `--ff-p-border-strong` (`#cfcfc7`), tintas `--ff-p-ink-950` a `--ff-p-ink-400`, verde `--ff-p-emerald-*` y rojo `--ff-p-red-*`.
- **Escala tipográfica y radios:** `--ff-text-xs` (`0.75rem`) a `--ff-text-title`, radios utilitarios (`6px`, `10px`, `14px`) y elevación mínima (`--ff-shadow-card`, `--ff-shadow-sm`, `--ff-shadow-photo`).
- **Tokens semánticos:** `--surface-*`, `--ink-*`, `--border-*`, `--action-primary-*`, `--action-success-*`, `--status-success-*`, `--status-error-*`, `--focus-ring`.

### Capa 2 — `src/styles/primitives.css` (10 primitivos explícitos)
1. **Contenedores:** `.ff-container` (`64rem`) y `.ff-container-narrow` (`46rem`).
2. **Tarjetas:** `.ff-card` (superficie blanca con borde y sombra ligera).
3. **Pocillos:** `.ff-well` (superficie rebajada `#EFEFEC` para el visor de foto o bloques internos).
4. **Botones:** `.ff-btn` con variantes `.ff-btn-primary`, `.ff-btn-success`, `.ff-btn-secondary`, `.ff-btn-ghost` y `.ff-btn-sm`.
5. **Control segmentado:** `.ff-segmented` + `.ff-segment` (usado en el selector de formato con estado activo en tinta sólida).
6. **Chips:** `.ff-chip` (selección de límites de peso o formatos secundarios) y `.ff-chip-link` (atajos rápidos).
7. **Controles de formulario:** `.ff-label`, `.ff-hint`, `.ff-input`, `.ff-select`, `.ff-input-group`, `.ff-range`.
8. **Indicadores:** `.ff-badge` (`.ff-badge-neutral`, `.ff-badge-success`) con `tabular-nums`.
9. **Desplegables:** `.ff-disclosure` (secciones opcionales del inspector, ajuste fino de encuadre y dudas frecuentes).
10. **Alertas:** `.ff-alert` (`.ff-alert-error`), oculto automáticamente cuando está vacío.

### Capa 3 — `src/styles/workspace.css`
Compone el taller sobre los 10 primitivos: barra superior (`.app-bar` con `.app-nav` visible en móvil y escritorio), zona de entrada (`.dropzone`, `.quick-links`), mesa de edición en 2 columnas en escritorio y 1 en móvil (`.editor-grid`, `.stage-card`, `.crop-bar`, `.inspector`, `.preset-banner`, `.result-card`) y guía inferior discreta (`.tool-guide`, `.site-footer`, `.legal`).

---

## 3. Cómo extender sobre este sistema (hoja de ruta)

- **Lotes (batch):** Renderizar la cola de archivos como filas compactas dentro de una `.ff-well` bajo `.stage-card`, manteniendo un único `.inspector` a la derecha y reutilizando `.result-card` para el resumen agregado.
- **Redimensionar en px / % y modo «sin recortar con relleno»:** Añadir controles como `.ff-segmented` / `.ff-input-group` dentro de `.inspector-section` o `.crop-bar`.
- **Foto carnet / DNI:** Montar la guía biométrica sobre `.canvas-frame` (similar a `.circle-guide`) y el selector de lámina 10×15 / A6 dentro de `.inspector`.
- **Multiidioma / monetización futura:** El selector de idioma encaja en `.app-bar-inner` junto a `.app-trust`; cualquier bloque futuro de plan Pro o patrocinio debe ir fuera del flujo inmediato entre `.inspector` y el botón de descarga.

---

## 4. Invariantes obligatorios

- Conservar un único `<h1>` por página (sin `<h2>` dentro del editor oculto).
- No cargar imágenes de ejemplo ni codecs WASM hasta que el usuario pulse «Probar con una foto de ejemplo» o elija un archivo.
- Mantener los IDs y etiquetas accesibles estables (`#choose`, `#sample`, `#replace`, `#prepare`, `#download`, `#export-status`, `#limit`, `#size-unit`, etc.).
- Verificar siempre `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium` tras cualquier cambio.
