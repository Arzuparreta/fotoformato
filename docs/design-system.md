# Sistema de Diseño — Papel y Tinta

Guía viva de identidad visual y primitivos CSS de **FotoFormato** (`https://fotoformato.com`). Cualquier agente o desarrollador que añada nuevas capacidades (procesamiento por lotes, redimensionado dedicado, foto carnet/DNI, etc.) debe construir sobre estas capas sin romper la fluidez visual ni introducir dependencias pesadas.

---

## 1. Principios de identidad («Papel y Tinta»)

1. **Solo modo claro (`color-scheme: light`):** La aplicación vive sobre papel alabastro cálido (`#FAF8F5`), piedra suave (`#F3F0EA` / `#EBE7DF`) y tinta obsidiana (`#171614`). No se añade selector de tema oscuro.
2. **La fotografía aporta el color:** La interfaz se mantiene neutra para no contaminar la percepción cromática de la foto del usuario. Se reserva un único verde salvia (`#18794E` sobre `#E6F3EC`) para el indicador de ahorro real de peso (`−XX%`) y carmesí contenido (`#B42D26`) para errores de validación.
3. **Cero cajas anidadas («cero Lego»):** La jerarquía se construye con espacio negativo, contraste tonal entre superficies y líneas capilares (`rgba(23, 22, 20, 0.075)`), evitando rodear cada control o sección con rectángulos con borde.
4. **Estudio orgánico web + móvil:**
   - En escritorio (`≥ 54rem`), el editor activo se divide en **2 columnas**: escenario fotográfico limpio a la izquierda e inspector sereno y sin recuadros a la derecha.
   - En móvil (`< 54rem`), fluye en **1 columna** compacta sin scroll horizontal (`scrollWidth === viewportWidth`) y con controles táctiles amplios (`≥ 44px`).
5. **Rendimiento cero fricción:** CSS modular nativo servido directamente por Vite, fuentes del sistema sin descargas externas y composición CSS pura en la pantalla de entrada para no disparar peticiones antes de que el usuario elija una foto.

---

## 2. Arquitectura en capas (`src/styles/`)

`src/style.css` importa las tres capas en orden estricto (utilizado tanto por `src/main.js` como por `src/plain.js`):

```css
@import './styles/tokens.css';
@import './styles/primitives.css';
@import './styles/workspace.css';
```

### Capa 1 — `src/styles/tokens.css`
Define dos niveles de variables CSS en `:root`:

- **Primitivos (`--ff-p-*` y escalas base):**
  - Neutros cálidos: `--ff-p-paper-0` (`#ffffff`), `--ff-p-paper-50` (`#faf8f5`), `--ff-p-paper-100` (`#f3f0ea`), `--ff-p-paper-150` (`#ebe7df`), `--ff-p-paper-200` (`#e0dbd1`), `--ff-p-paper-300` (`#cbc4b8`).
  - Tintas: `--ff-p-ink-400` (`#8c867d`), `--ff-p-ink-600` (`#5f5a53`), `--ff-p-ink-900` (`#171614`), `--ff-p-ink-950` (`#0c0b0a`).
  - Acentos funcionales: `--ff-p-sage-600` (`#18794e`), `--ff-p-sage-100` (`#e6f3ec`), `--ff-p-crimson-600` (`#b42d26`), `--ff-p-crimson-100` (`#faeae8`).
  - Escala tipográfica fluida (`--ff-text-xs` a `--ff-text-display`), espaciado (`--ff-space-1` a `--ff-space-16`), radios (`--ff-radius-sm` a `--ff-radius-pill`), sombras difusas cálidas (`--ff-shadow-xs`, `--ff-shadow-sm`, `--ff-shadow-md`, `--ff-shadow-cta`, `--ff-shadow-photo`) y curvas de movimiento (`--ff-ease-out`, `--ff-dur-fast`, `--ff-dur-base`).
- **Tokens semánticos (consumidos por componentes):**
  - Superficies: `--surface-canvas`, `--surface-stage`, `--surface-raised`, `--surface-control`, `--surface-control-hover`.
  - Tinta: `--ink-primary`, `--ink-secondary`, `--ink-tertiary`.
  - Separadores: `--border-hairline`, `--border-subtle`, `--border-strong`.
  - Acciones y estado: `--action-primary-bg`, `--action-primary-hover`, `--action-primary-ink`, `--status-success-ink`, `--status-success-bg`, `--status-error-ink`, `--status-error-bg`, `--focus-ring`.

### Capa 2 — `src/styles/primitives.css`
Establece el reset accesible (`prefers-reduced-motion`, `:focus-visible`) y las piezas reutilizables:

- **Layout:** `.ff-shell` (ancho de estudio `62rem`), `.ff-reading` (columna editorial centrada `44rem`), `.ff-stack`, `.ff-cluster`.
- **Superficies y datos:** `.ff-surface-raised`, `.ff-surface-stage`, `.ff-tabular` (`tabular-nums`), `.ff-badge`, `.ff-badge-success`.
- **Controles:** `.button` / `.ff-btn` (variantes `primary` obsidiana en píldora y `secondary` tonal suave), `.text-button`, `.ff-pill` (píldoras de selección rápida que se elevan a blanco con `aria-pressed="true"`), más estilos uniformes para `select`, `.input-unit` y `input[type="range"]`.

### Capa 3 — `src/styles/workspace.css`
Estiliza el flujo completo sobre los primitivos: cabecera sin bordes (`.app-bar`), estado de entrada tipo mesa de luz (`.empty-state`), escenario de foto/recorte (`.editor-media`, `.stage-surface`, `.crop-preview`), inspector derecho (`.inspector`, `.action`, `.presets`) y contenido SEO/legal inferior (`.related-tools`, `.tool-help`, `.faq-list`, `.site-footer`, `.legal`).

---

## 3. Marca e invariantes para futuros cambios

- **Marca:** [public/mark.svg](../public/mark.svg), `public/favicon.ico` (16×16 y 48×48) y `public/og-image.png` (1200×630) comparten la paleta `#FAF8F5` + `#171614` + `#E6F3EC`/`#18794E`.
- **Invariantes de pruebas y SEO:**
  - Conservar un único `<h1>` por página (sin `<h2>` dentro del editor oculto).
  - No cargar imágenes de ejemplo ni codecs WASM hasta que el usuario interactúe con «Probar con un ejemplo» o seleccione un archivo.
  - Mantener intactos los IDs y etiquetas accesibles del editor (`#choose`, `#sample`, `#replace`, `#prepare`, `#download`, `#export-status`, `#format`, `#limit`, `#size-unit`, etc.).
  - Verificar siempre `npm run build`, `npm run seo:audit` y `npm test -- --project=chromium` tras cambios visuales o de plantilla.
