# AGENTS.md

Guía de coordinación para cualquier agente que trabaje en **FotoFormato** (`https://fotoformato.com`), tanto en desarrollo de producto/UX como en posicionamiento SEO y analítica.

## 1. Contexto y filosofía de trabajo

- **Qué es FotoFormato:** Herramienta web gratuita que convierte, comprime y recorta una foto en **un solo paso** dentro del navegador, sin subir imágenes a ningún servidor ni pedir registro. Coste marginal de servidor ~0 € porque todo corre en cliente.
- **Origen del proyecto:** El fundador es desarrollador experimentado con experiencia en open source, pero este es su primer proyecto orientado a negocio/ingresos. Considera la codebase actual mejorable y va a iterar y refactorizar libremente la UX y el código.
- **Dirección maleable, sin contratos rígidos:** No imponer rigideces artificiales sobre arquitectura o UI; el producto está aprendiendo y puede cambiar de enfoque técnico o visual.
- **La única restricción real:** Mantener **coherencia continua entre el desarrollo de UX/producto y el trabajo de posicionamiento SEO**, respaldando siempre las decisiones de SEO con **datos verificables** (nunca inventar volúmenes de búsqueda ni suponer rankings).
- **Comunicación:** Hablar de tú a tú a nivel técnico, pero explicar decisiones de SEO, métricas o monetización en lenguaje claro, directo, sin humo y con números realistas.

## 2. Mapa de documentación (fuentes de verdad)

Antes de proponer cambios importantes, consulta el documento correspondiente:

| Archivo | Qué contiene | Cuándo actualizarlo |
| --- | --- | --- |
| `docs/seo-strategy.md` | Dirección viva de producto, posicionamiento, coherencia UX↔SEO y monetización. | Cuando cambie la dirección del producto, el enfoque de monetización o las guías UX↔SEO. |
| `docs/seo-research.md` | **Registro vivo con fecha y datos verificables:** indexación, competidores reales en SERPs, backlog de páginas de entrada y revisiones con Search Console / Umami. | Cada vez que se investiguen SERPs/keywords, entren datos de Search Console/Umami o se lance/cambie una página de entrada. |
| `docs/telemetry.md` | Arquitectura de analítica (Umami first-party sin cookies, nginx + GoAccess), esquema de eventos, embudo y umbrales de lectura. | Cuando cambien eventos en `src/telemetry.js` o la infraestructura de medición. |
| `README.md` | Descripción técnica de capacidades actuales, formatos, arquitectura y ejecución local. | Cuando cambie de forma relevante el motor, los formatos soportados o cómo se ejecuta/testea el repo. |

## 3. Cómo se orquestan UX y SEO (sin fricción)

### Si trabajas en UX, UI o refactor del código
Tienes libertad para mejorar o reescribir el editor, pero ten presentes estos puntos para no desalinearte del SEO:
1. **Revisa `docs/seo-research.md` antes de crear o cambiar rutas:** ahí está qué páginas existen, qué intención ataca cada una y qué mejoras de UX desbloquean nuevas oportunidades SEO (p. ej. el modo «sin recortar con relleno» para WhatsApp).
2. **Mantén las URLs públicas coherentes:** si renombras o eliminas una ruta ya publicada (ver listado completo en `docs/seo-research.md`, además de `/privacidad/` y `/compress-image/`), añade redirección adecuada y actualiza `sitemap.xml` y la documentación.
3. **Conserva la base indexable en HTML estático:** cada página pública debe seguir entregando en el HTML inicial su `<title>`, `<meta description>`, `<link rel="canonical">`, `<h1>`, texto breve útil para esa intención y enlaces internos.
4. **Precarga real por página:** si una ruta existe para una tarea concreta (p. ej. «comprimir a 200 KB» o «foto para LinkedIn»), la UX debe abrirse preparada para esa tarea.
5. **No rompas la privacidad ni el embudo mínimo:** nunca subir fotos a servidor ni enviar nombres de archivo, metadatos o bytes exactos en telemetría; conservar los eventos clave (`file_selected`, `export_ok`, `download_click`) para poder medir si la nueva UX convierte mejor.

### Si trabajas en SEO, keywords o analítica
1. **Solo datos verificables:** usa búsquedas reales de SERP, el CSV/datos de Google Search Console que aporte el fundador, datos de Umami y documentación oficial de plataformas. Deja explícito qué está verificado y qué es una hipótesis por medir.
2. **Mantén al día `docs/seo-research.md`:** cada investigación o revisión debe quedar registrada con fecha, fuentes observadas y estado actualizado del backlog.
3. **Alinea el backlog SEO con la UX real:** no propongas ni lances páginas para intenciones que el editor todavía no resuelve bien; si falta una función de UX (p. ej. relleno sin recortar), anótala como prerequisito para el desarrollo de UX.
4. **Cero spam / cero páginas clónicas:** priorizar huecos reales con competencia batible (long-tail) donde la UX en un paso aporte una ventaja clara frente a los resultados actuales.
5. **Respetar los umbrales de datos:** no sacar conclusiones prematuras con tráfico mínimo (ver umbrales en `docs/telemetry.md`).

## 4. Flujo de trabajo con worktrees y PRs (trabajo en paralelo)

La codebase se desarrolla principalmente con agentes y **las Pull Requests son el «working tree» del proyecto**: varios agentes pueden trabajar en paralelo y abrir PRs en paralelo sin pisarse entre sí.

1. **Siempre en un worktree aparte desde el último `main`:**
   - Antes de iniciar cualquier tarea, actualiza referencias (`git fetch origin --prune`) y trabaja en un **git worktree dedicado** creado desde `origin/main` (ya sea el worktree que cree el orquestador/T3 Code o creando uno con `git worktree add`).
   - **No hagas ediciones directamente en el checkout principal de `main`** salvo que el fundador lo pida expresamente.
   - Usa una rama descriptiva por tarea (`ux/...`, `feat/...`, `fix/...`, `seo/...`, `docs/...`).
2. **Entrega vía Pull Request:**
   - Verifica `npm run build` y `npm test -- --project=chromium` dentro de tu worktree, haz push de tu rama y abre una **PR contra `main`** (`gh pr create`) describiendo claramente qué cambia y cómo se verificó.
   - Si la tarea también implica despliegue o afecta a rutas/SEO, indícalo claramente en la PR.
3. **Limpieza automática de worktrees locales (obligatoria):**
   - Para evitar que se acumulen worktrees viejos y `node_modules` en disco, **todo agente debe ejecutar `npm run worktree:clean` al empezar su tarea** (y opcionalmente al cerrarla si acaba de mergear una PR).
   - El script `scripts/cleanup-worktrees.mjs` es seguro para trabajo en paralelo: **nunca** borra el checkout principal (`main`), ni el worktree actual del agente, ni worktrees bloqueados (`locked`), ni worktrees con cambios sin commitear o archivos sin trackear, ni ramas con PR abierta o sin mergear. Solo elimina worktrees limpios cuyo commit `HEAD` exacto ya esté mergeado en `origin/main` (por ancestro git o por PR `MERGED` en GitHub), borra su rama local ya mergeada y ejecuta `git worktree prune`.
   - Para previsualizar sin borrar nada: `npm run worktree:clean -- --dry-run`.

## 5. Estado actual de producción

- **Sitio en vivo:** `https://fotoformato.com` desplegado en VPS propio (`root@84.247.161.82`) con `nginx`. Los despliegues siguen releases atómicos en `/var/www/fotoformato/releases/<release>` apuntados por el symlink `/var/www/fotoformato/current`.
- **Google Search Console:** Registrado y activo para `https://fotoformato.com/` (`sitemap.xml` enviado en verde).
- **Analítica:** Umami self-hosted first-party (`fotoformato.com/m/script.js`), sin cookies + GoAccess sobre logs de nginx.

## 6. Arquitectura actual y comandos

*(Esta estructura puede cambiar conforme el fundador refactorice la codebase; actualizar esta sección si cambia significativamente).*

- `site/pages.js` y `site/page.html`: Generación de páginas estáticas, metadatos SEO, enlaces de navegación y `dist/sitemap.xml`.
- `src/presets.js`: Presets de foto de perfil (GitHub, Instagram, LinkedIn, Discord, X, Facebook, TikTok, YouTube, WhatsApp, Telegram).
- `src/engine/`: Motor de decodificación/codificación en cliente (`image-engine.js`, `formats.js`, `encoding.js`, `geometry.js`, `heif.js`, workers).
- `src/ui/` y `src/main.js`: Interfaz del editor y flujo de descarga.
- `src/telemetry.js`: Eventos de Umami y Web Vitals.
- `scripts/cleanup-worktrees.mjs`: Limpieza segura de worktrees locales ya mergeados.
- `tests/photo-tools.spec.js`: Suite E2E con Playwright.

Requiere Node.js `^20.19.0` o `>=22.12.0`:

```sh
npm run dev                     # Servidor local (puerto 5174)
npm run build                   # Build estático y sitemap.xml en dist/
npm run preview                 # Previsualización de dist/
npm test                        # Suite Playwright completa
npm test -- --project=chromium  # Suite rápida en Chromium
npm run worktree:clean          # Limpia worktrees locales ya mergeados (-- --dry-run para previsualizar)
```

Tras cambios en rutas, páginas públicas, motor o UI, verificar con `npm run build` (comprobando `dist/sitemap.xml` y rutas generadas) y ejecutar `npm test` (o `--project=chromium`).
