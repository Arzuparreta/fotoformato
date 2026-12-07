# Telemetría de FotoFormato

Este documento explica qué medimos, dónde viven los datos y cómo los leen tanto el fundador como los agentes del repositorio. El objetivo es tomar decisiones basadas en hechos sin invadir la privacidad de quien usa la herramienta.

## Principios

- **First-party y sin cookies.** La analítica se sirve desde `fotoformato.com/m/script.js`, no desde un dominio de terceros. Umami no usa cookies ni escribe nada en el dispositivo.
- **Sin contenido de imagen.** Nunca enviamos nombres de archivo, bytes exactos, dimensiones, metadatos ni el contenido de la foto. Solo página, resultado y tramos de tamaño.
- **La IP no se almacena en Umami ni se exporta en snapshots.** Los scripts de telemetría solo extraen conteos agregados (nunca IPs, sesiones individuales ni PII).
- **Mínimo y útil.** Cada evento existe para responder una pregunta concreta del embudo.
- **Sin tráfico propio.** El script de Umami solo cuenta visitas en `fotoformato.com` (`data-domains`), así que previews, `localhost` y copias no ensucian los datos. Para que tus visitas a producción tampoco cuenten, abre **una vez por navegador** `https://fotoformato.com/?notrack`: guarda `umami.disabled` en ese navegador y deja de enviar eventos. `?track` lo vuelve a activar. Los agentes que abran producción con `preview_*` o Playwright deben empezar por `?notrack` (decisión D-2026-12-06-05).

## Qué cuenta como dato de SEO

En un sitio nuevo, las visitas directas suelen corresponder al fundador, agentes y navegadores automatizados. **La métrica de SEO es `totals.organic_pageviews`** y la tabla `organicByPage` de `docs/data/telemetry-latest.json` (generado solo en local, ignorado por `.gitignore`): visitas cuyo referrer es un buscador (Google, Bing, DuckDuckGo, Yahoo, Ecosia, Yandex, Qwant, Brave, Startpage) o un buscador con IA (ChatGPT, Perplexity, Copilot). El umbral de 30 visitas definido en `docs/seo-strategy.md` (también local) se aplica a estas visitas, no al total.

## Componentes y acceso para agentes

| Capa | Herramienta | Qué responde | Cómo la leen los agentes |
| --- | --- | --- | --- |
| L1 · Log del servidor | nginx (`/var/log/nginx/fotoformato/access.log*`) + GoAccess | Rastreadores (`Googlebot`, `Bingbot`, IA), `404`s, códigos HTTP, tráfico real | `npm run telemetry:snapshot -- --write` → `docs/data/telemetry-latest.json` |
| L2 · Analítica | Umami self-hosted (`umami-db-1` en el VPS) | Visitantes, origen, dispositivo, país (España vs LATAM vs Tier-1) | `npm run telemetry:snapshot -- --write` → `docs/data/telemetry-latest.json` |
| L3 · Embudo de uso | Eventos en `src/telemetry.js` | `pageview` → `file_selected` → `export_ok` → `download_click` y errores | `npm run telemetry:snapshot -- --write` + `npm run seo:report` |
| L4 · Posicionamiento | Google Search Console | Consultas, impresiones, clics, CTR, posición, países, indexación por URL, sitemap | `npm run gsc:snapshot -- --write` → `docs/data/gsc-latest.json` (`dataState: 'all'`, hasta ayer; `--final` para datos confirmados) o CSVs en `docs/data/gsc/` |
| L4 · Bing | Bing Webmaster Tools API (`scripts/bing-webmaster.mjs`) | Impresiones, clics, consultas y páginas en Bing; rastreo y sitemaps; envío en lote (`SubmitUrlbatch`); volúmenes reales de Bing por consulta (`GetKeywordStats`) | `npm run bing:snapshot -- --write` → `docs/data/bing-latest.json`; `npm run bing:urls`; `npm run bing:keywords -- … --write` → `docs/data/bing-keywords-latest.json` |
| L4b · Demanda | Autocompletado de Google por mercado (`scripts/demand-snapshot.mjs`) | Qué búsquedas existen y cuáles cubrimos, planificamos o no hemos decidido | `npm run demand:snapshot -- --write` → `docs/data/demand-latest.json` |
| L4c · Rendimiento de laboratorio | Lighthouse móvil (`scripts/lighthouse-audit.mjs`, Chromium de Playwright) | Rendimiento, LCP, TBT, CLS y auditorías SEO/accesibilidad de cada ruta indexable, sin depender del tráfico | `npm run perf:audit -- --write` → `docs/data/lighthouse-latest.json` |
| L5 · Competencia y On-Page | `scripts/seo-audit.mjs` | Cumplimiento SEO de `dist/`, producción y benchmark en vivo de competidores | `npm run seo:audit` / `npm run seo:audit -- --competitors --write` |

> **Comando único para agentes:** `npm run seo:sync` refresca Umami + nginx + demanda + competidores + Search Console + Lighthouse y regenera `docs/data/action-board.md` con indicaciones concretas para UX y SEO (todo en local, fuera de git).

## Esquema de eventos

Todos los eventos llevan `page` (la ruta actual, p. ej. `/heic-a-jpg/`). Umami añade de forma automática la página, el referrer, el dispositivo, el navegador, el idioma y el país.

| Evento | Campos | Cuándo se envía |
| --- | --- | --- |
| `pageview` | (automático) | Al cargar cada página |
| `file_selected` | `format`, `size`, `method` | Se abre una foto correctamente. `method`: `picker`, `drop`, `paste`, `sample` |
| `file_fail` | `reason` | No se pudo abrir la foto (formato no soportado, corrupta, >50 MB) |
| `export_ok` | `format`, `preset`, `size`, `limit`, `ms` y, cuando aplica, `batch` (`2-5` / `6-10` / `11+`, con `format` `zip` o `pdf`), `failed` (fotos descartadas), `page` (`a4` / `letter`, solo PDF), `resize: true` (medidas exactas), `fill` (`blur` / `white` / `black`, foto completa) y `whiteBg: true` (fondo blanco local) | La exportación termina y muestra la descarga |
| `export_fail` | `reason` | La exportación falla |
| `white_bg_ok` | `ms` | Se completa el fondo blanco local con MediaPipe |
| `white_bg_fail` | `reason` | Falla el cálculo local del fondo blanco |
| `download_click` | `format` | Se pulsa «Descargar foto» |
| `share_click` | `format` | Se comparte la foto exportada desde «Compartir» (Web Share API: AirDrop, Quick Share, «Guardar imagen», apps). Solo se envía si el usuario completa el envío; cancelar el menú no cuenta. El botón solo aparece si el navegador puede compartir ese tipo de archivo. |
| `batch_selected` | `count` (`2-5`, `6-10`, `11+`) | Se eligen varias fotos a la vez |
| `print_sheet` | `preset`, `count` | Se descarga la lámina 10 × 15 cm de una foto de documento (`count` = copias en la lámina). Señal de interés para el futuro pago puntual por lámina. |
| `preset_selected` | `preset` | Se elige un destino de perfil (GitHub, LinkedIn…) |
| `lcp` / `inp` / `cls` | `value` | Core Web Vitals (un único resumen por métrica al ocultarse la página en `visibilitychange`/`pagehide`; INP agrega el máximo por `interactionId` y reporta el p98) |

**Bandas de tamaño** (`size`): `<100KB`, `100KB-1MB`, `1-5MB`, `5-50MB`, `>50MB`.

**Motivos de fallo** (`reason`): `limit_unreachable`, `dimensions`, `format`, `decode`, `encode`, `other`.

## El embudo (lo único que importa de verdad)

```text
visita ──► file_selected ──► export_ok ──► download_click / share_click
                 │                └──► export_fail
                 └──► file_fail
```

La **conversión real es `(download_click + share_click) / visitas` por página**, medida sobre visitas desde buscadores. Las tres preguntas en orden:

1. **¿Me rastrean y me encuentran?** → Logs de bots en nginx + Search Console (impresiones sin marca por página).
2. **¿Me eligen?** → CTR en Search Console. Impresiones altas + CTR bajo = problema de `<title>`/`meta description`/intención.
3. **¿Lo completan?** → `(download_click + share_click) / pageview` en Umami. Clics altos + pocas descargas = problema en el flujo UX/móvil, no en el SEO.

## Acceso visual opcional (paneles web)

Si quieres abrir los paneles visuales desde tu máquina, ambos escuchan solo en local en el VPS vía túnel SSH:

```sh
# Define FOTOFORMATO_VPS (p. ej. export FOTOFORMATO_VPS="$(cat ~/.config/fotoformato/vps-host)")
# Umami (analítica y eventos)
ssh -N -L 3000:127.0.0.1:3001 "$FOTOFORMATO_VPS"
# GoAccess (informe del log)
ssh -N -L 7890:127.0.0.1:7890 "$FOTOFORMATO_VPS"
```

Abre `http://localhost:3000` (Umami) o `http://localhost:7890` (GoAccess).

## Umbrales de lectura (evitar leer ruido)

Con poco tráfico, la posición media y el CTR engañan. No tomes decisiones de optimización sobre muestras por debajo de:

- **~100 impresiones** por consulta/página en Search Console.
- **~30 pageviews o eventos** por página en Umami.

Antes de esos umbrales, solo hay tres señales fiables: **¿rastrean los bots mis URLs (nginx)?**, **¿aparece mi URL en Google?** y **¿se descarga un archivo correcto en un iPhone real?**

## Operación y mantenimiento

- **Log de nginx:** `/var/log/nginx/fotoformato/access.log` (formato combinado + `request_time` + host, rotación diaria, 90 días).
- **Umami:** `/opt/umami/docker-compose.yml` + `.env`.
- **Snapshot automatizado:** `scripts/telemetry-snapshot.mjs` usa SSH en modo solo lectura contra `FOTOFORMATO_VPS` (o `~/.config/fotoformato/vps-host` si la variable de entorno no está definida).
- **GoAccess:** cron diario escribe `/var/www/goaccess/report.html`.
- **Sitio:** la lista de eventos está en `src/telemetry.js`.
