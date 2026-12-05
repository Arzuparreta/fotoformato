# Telemetría de FotoFormato

Este documento explica qué medimos, dónde viven los datos y cómo leerlos. El objetivo
es poder tomar decisiones con datos fiables sin invadir la privacidad de quien usa la
herramienta.

## Principios

- **First-party y sin cookies.** La analítica se sirve desde `fotoformato.com/m/script.js`,
  no desde un dominio de terceros. Umami no usa cookies ni escribe nada en el dispositivo.
- **Sin contenido de imagen.** Nunca enviamos nombres de archivo, bytes exactos, dimensiones,
  metadatos ni el contenido de la foto. Solo página, resultado y tramos de tamaño.
- **La IP no se almacena.** Umami usa la IP para calcular un identificador de sesión con hash
  y para aproximar el país; no la guarda en claro.
- **Mínimo y útil.** Cada evento existe para responder una pregunta concreta del embudo.

## Componentes

| Capa | Herramienta | Qué responde | Dónde se lee |
| --- | --- | --- | --- |
| L1 · Log del servidor | nginx (log dedicado, formato combinado + `request_time`) + GoAccess | Verdad del servidor: peticiones, errores, bots, IPs | Vía túnel SSH |
| L2 · Analítica | Umami self-hosted | Visitantes, origen, dispositivo, país | Vía túnel SSH |
| L3 · Embudo de uso | Eventos en `src/telemetry.js` | Elegir → exportar → descargar | Panel de Umami |
| L4 · Posicionamiento | Google Search Console | Consultas, impresiones, clics, CTR, posición | search.google.com |

Search Console es el único componente que depende de una cuenta de Google y se configura a
mano. El resto está desplegado en el VPS.

## Esquema de eventos

Todos los eventos llevan `page` (la ruta actual, p. ej. `/heic-a-jpg/`). Umami añade de
forma automática la página, el referrer, el dispositivo, el navegador, el idioma y el país.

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
Usamos tramos, no bytes exactos.

**Motivos de fallo** (`reason`): `limit_unreachable`, `dimensions`, `format`, `decode`,
`encode`, `other`. Son códigos estables; el mensaje en español queda en la UI.

## El embudo (lo único que importa de verdad)

```
visita ──► file_selected ──► export_ok ──► download_click
                 │                └──► export_fail
                 └──► file_fail
```

La **conversión real es `download_click / visitas` por página**. Las tres preguntas en orden:

1. **¿Me encuentran?** → Search Console → Impresiones sin marca por página.
2. **¿Me eligen?** → CTR. Impresiones altas + CTR bajo = problema de título/intención.
3. **¿Lo completan?** → `download_click / pageview`. Clics altos + pocas descargas =
   problema en el flujo móvil, no en el SEO.

## Cómo ver los paneles

Ambos paneles escuchan solo en local en el VPS. Se accede por túnel SSH desde tu máquina:

```sh
# Umami (analítica y eventos)
ssh -N -L 3000:127.0.0.1:3001 root@84.247.161.82
# GoAccess (informe del log)
ssh -N -L 7890:127.0.0.1:7890 root@84.247.161.82
```

Abre `http://localhost:3000` (Umami) o `http://localhost:7890` (GoAccess). Deja el terminal
abierto mientras consultas; `Ctrl+C` cierra el túnel.

La contraseña de administrador de Umami está en `/opt/umami/ADMIN_PASSWORD.txt` del VPS.
Cámbiala desde *Settings → Profile* la primera vez que entres.

## Umbrales de lectura (evitar leer ruido)

Con poco tráfico, la posición media y el CTR de Search Console engañan. No tomes ninguna
decisión con menos de:

- ~100 impresiones por consulta en Search Console.
- ~30 eventos por página en Umami (p. ej. `download_click`).

Antes de esos umbrales, solo hay dos señales fiables: **¿aparece mi URL en Google?** y
**¿se descarga un archivo correcto en un iPhone real?**

## Operación y mantenimiento

- **Log de nginx:** `/var/log/nginx/fotoformato/access.log` (formato combinado + `request_time`,
  rotación diaria, 90 días).
- **Umami:** `/opt/umami/docker-compose.yml` + `.env`. Actualizar:
  ```sh
  cd /opt/umami && docker compose pull && docker compose up -d
  ```
- **Backup:** el volumen de Postgres `umami_umami-db-data` contiene los datos de Umami.
- **GoAccess:** cron diario escribe `/var/www/goaccess/report.html`.
- **Sitio:** la lista de eventos está en `src/telemetry.js`. Para añadir un evento nuevo,
  llama a `event('nombre', { ... })` desde el punto del flujo correspondiente.

## Estado de configuración manual

1. **Search Console.** La propiedad `https://fotoformato.com/` ya está registrada y activa. Comprobar que `https://fotoformato.com/sitemap.xml` está enviado y leído sin errores, y solicitar indexación de las rutas nuevas cuando se publiquen.
2. **Correo de contacto.** Verificar que el correo configurado en `site/pages.js` (constante `privacyContent`) sigue siendo el deseado para la política de privacidad.
