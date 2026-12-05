# Telemetría de FotoFormato

Este documento explica qué medimos, dónde viven los datos y cómo los leen tanto el fundador como los agentes del repositorio. El objetivo es tomar decisiones basadas en hechos sin invadir la privacidad de quien usa la herramienta.

## Principios

- **First-party y sin cookies.** La analítica se sirve desde `fotoformato.com/m/script.js`, no desde un dominio de terceros. Umami no usa cookies ni escribe nada en el dispositivo.
- **Sin contenido de imagen.** Nunca enviamos nombres de archivo, bytes exactos, dimensiones, metadatos ni el contenido de la foto. Solo página, resultado y tramos de tamaño.
- **La IP no se almacena en Umami ni se exporta en snapshots.** Los scripts de telemetría solo extraen conteos agregados (nunca IPs, sesiones individuales ni PII).
- **Mínimo y útil.** Cada evento existe para responder una pregunta concreta del embudo.

## Componentes y acceso para agentes

| Capa | Herramienta | Qué responde | Cómo la leen los agentes |
| --- | --- | --- | --- |
| L1 · Log del servidor | nginx (`/var/log/nginx/fotoformato/access.log*`) + GoAccess | Rastreadores (`Googlebot`, `Bingbot`, IA), `404`s, códigos HTTP, tráfico real | `npm run telemetry:snapshot -- --write` → `docs/data/telemetry-latest.json` |
| L2 · Analítica | Umami self-hosted (`umami-db-1` en el VPS) | Visitantes, origen, dispositivo, país (España vs LATAM vs Tier-1) | `npm run telemetry:snapshot -- --write` → `docs/data/telemetry-latest.json` |
| L3 · Embudo de uso | Eventos en `src/telemetry.js` | `pageview` → `file_selected` → `export_ok` → `download_click` y errores | `npm run telemetry:snapshot -- --write` + `npm run seo:report` |
| L4 · Posicionamiento | Google Search Console (+ Bing Webmaster Tools) | Consultas, impresiones, clics, CTR, posición | GSC MCP (`mcp-gsc`) o CSVs en `docs/data/gsc/` leídos por `npm run seo:report` |
| L5 · Competencia y On-Page | `scripts/seo-audit.mjs` | Cumplimiento SEO de `dist/`, producción y benchmark en vivo de competidores | `npm run seo:audit` / `npm run seo:audit -- --competitors --write` |

> **Comando único para agentes:** `npm run seo:sync` refresca Umami + nginx + competidores y regenera `docs/data/action-board.md` con indicaciones concretas para UX y SEO.

## Esquema de eventos

Todos los eventos llevan `page` (la ruta actual, p. ej. `/heic-a-jpg/`). Umami añade de forma automática la página, el referrer, el dispositivo, el navegador, el idioma y el país.

| Evento | Campos | Cuándo se envía |
| --- | --- | --- |
| `pageview` | (automático) | Al cargar cada página |
| `file_selected` | `format`, `size`, `method` | Se abre una foto correctamente. `method`: `picker`, `drop`, `paste`, `sample` |
| `file_fail` | `reason` | No se pudo abrir la foto (formato no soportado, corrupta, >50 MB) |
| `export_ok` | `format`, `preset`, `size`, `limit`, `ms` | La exportación termina y muestra la descarga |
| `export_fail` | `reason` | La exportación falla |
| `download_click` | `format` | Se pulsa «Descargar foto» |
| `preset_selected` | `preset` | Se elige un destino de perfil (GitHub, LinkedIn…) |
| `lcp` / `inp` / `cls` | `value` | Core Web Vitals (rendimiento) |

**Bandas de tamaño** (`size`): `<100KB`, `100KB-1MB`, `1-5MB`, `5-50MB`, `>50MB`.

**Motivos de fallo** (`reason`): `limit_unreachable`, `dimensions`, `format`, `decode`, `encode`, `other`.

## El embudo (lo único que importa de verdad)

```text
visita ──► file_selected ──► export_ok ──► download_click
                 │                └──► export_fail
                 └──► file_fail
```

La **conversión real es `download_click / visitas` por página**. Las tres preguntas en orden:

1. **¿Me rastrean y me encuentran?** → Logs de bots en nginx + Search Console (impresiones sin marca por página).
2. **¿Me eligen?** → CTR en Search Console. Impresiones altas + CTR bajo = problema de `<title>`/`meta description`/intención.
3. **¿Lo completan?** → `download_click / pageview` en Umami. Clics altos + pocas descargas = problema en el flujo UX/móvil, no en el SEO.

## Acceso visual opcional (paneles web)

Si quieres abrir los paneles visuales desde tu máquina, ambos escuchan solo en local en el VPS vía túnel SSH:

```sh
# Umami (analítica y eventos)
ssh -N -L 3000:127.0.0.1:3001 root@84.247.161.82
# GoAccess (informe del log)
ssh -N -L 7890:127.0.0.1:7890 root@84.247.161.82
```

Abre `http://localhost:3000` (Umami) o `http://localhost:7890` (GoAccess). La contraseña de administrador de Umami está en `/opt/umami/ADMIN_PASSWORD.txt` del VPS.

## Umbrales de lectura (evitar leer ruido)

Con poco tráfico, la posición media y el CTR engañan. No tomes decisiones de optimización sobre muestras por debajo de:

- **~100 impresiones** por consulta/página en Search Console.
- **~30 pageviews o eventos** por página en Umami.

Antes de esos umbrales, solo hay tres señales fiables: **¿rastrean los bots mis URLs (nginx)?**, **¿aparece mi URL en Google?** y **¿se descarga un archivo correcto en un iPhone real?**

## Operación y mantenimiento

- **Log de nginx:** `/var/log/nginx/fotoformato/access.log` (formato combinado + `request_time` + host, rotación diaria, 90 días).
- **Umami:** `/opt/umami/docker-compose.yml` + `.env`.
- **Snapshot automatizado:** `scripts/telemetry-snapshot.mjs` usa SSH en modo solo lectura contra `FOTOFORMATO_VPS` (por defecto `root@84.247.161.82`).
- **GoAccess:** cron diario escribe `/var/www/goaccess/report.html`.
- **Sitio:** la lista de eventos está en `src/telemetry.js`.
