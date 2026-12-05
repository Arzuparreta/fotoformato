#!/usr/bin/env node
/**
 * Unified UX <-> SEO Decision Board generator for FotoFormato agents.
 *
 * Reads:
 *   - docs/data/telemetry-latest.json   (from `npm run telemetry:snapshot -- --write`)
 *   - docs/data/competitors-latest.json (from `npm run seo:audit -- --competitors --write`)
 *   - docs/data/gsc/*.csv               (optional Google Search Console CSV exports, ES or EN)
 *
 * Outputs:
 *   - docs/data/action-board.md         (living prioritized checklist for UX and SEO agents)
 *
 * Usage:
 *   node scripts/seo-report.mjs
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'docs', 'data');
const GSC_DIR = join(DATA_DIR, 'gsc');

const MIN_GSC_IMPRESSIONS = 100;
const MIN_UMAMI_PAGEVIEWS = 30;
const LOW_CTR_THRESHOLD = 0.025; // 2.5%
const LOW_CONVERSION_THRESHOLD = 25; // 25% download_click / pageview
const HIGH_ERROR_RATE_THRESHOLD = 5; // 5%

const TIER1_COUNTRIES = new Set(['US', 'GB', 'CA', 'AU', 'IE', 'NZ', 'DE', 'FR', 'CH', 'NL', 'SE', 'NO']);
const LATAM_COUNTRIES = new Set(['MX', 'CO', 'AR', 'PE', 'CL', 'EC', 'VE', 'GT', 'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY']);

function readJsonIfExists(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur.trim());
  return fields;
}

function parseNumber(raw) {
  const s = String(raw ?? '').trim().replace(/%/g, '').replace(/\s+/g, '');
  if (!s) return 0;
  // Handle European decimals like "1,5" vs thousands like "1.200"
  if (/^\d+\.\d{3}$/.test(s)) return Number(s.replace(/\./g, ''));
  return Number(s.replace(',', '.')) || 0;
}

function loadGscExports() {
  if (!existsSync(GSC_DIR)) return { queries: [], pages: [], files: [] };
  const csvFiles = readdirSync(GSC_DIR).filter((f) => f.toLowerCase().endsWith('.csv'));
  const queries = [];
  const pages = [];

  for (const file of csvFiles) {
    const raw = readFileSync(join(GSC_DIR, file), 'utf8').replace(/^\uFEFF/, '');
    const lines = raw.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) continue;
    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());

    const keyIdx = 0;
    const clicksIdx = headers.findIndex((h) => /clic|click/.test(h));
    const imprIdx = headers.findIndex((h) => /impres/.test(h));
    const ctrIdx = headers.findIndex((h) => /ctr/.test(h));
    const posIdx = headers.findIndex((h) => /pos/.test(h));
    if (imprIdx < 0) continue;

    const isPages = /p[aá]gina|page|url/.test(headers[0]) || /pag/i.test(file);
    const isQueries = /consulta|quer/.test(headers[0]) || /quer|consult/i.test(file);

    for (const line of lines.slice(1)) {
      const cols = parseCsvLine(line);
      const item = {
        key: cols[keyIdx] ?? '',
        clicks: clicksIdx >= 0 ? parseNumber(cols[clicksIdx]) : 0,
        impressions: parseNumber(cols[imprIdx]),
        ctr: ctrIdx >= 0 ? parseNumber(cols[ctrIdx]) / (cols[ctrIdx]?.includes('%') ? 100 : 1) : 0,
        position: posIdx >= 0 ? parseNumber(cols[posIdx]) : 0,
      };
      if (!item.key) continue;
      if (isPages) pages.push(item);
      else if (isQueries) queries.push(item);
    }
  }
  return { queries, pages, files: csvFiles };
}

function buildActionBoard(telemetry, competitors, gsc) {
  const now = new Date().toISOString().slice(0, 10);
  const seoActions = [];
  const uxActions = [];
  const infraActions = [];

  // 1. Telemetry-driven rules (Umami + Nginx)
  if (!telemetry) {
    infraActions.push('Ejecutar `npm run telemetry:snapshot -- --write` para capturar datos en vivo de Umami y rastreadores de nginx.');
  } else {
    const { totals, byPage, failures, countries } = telemetry.umami;
    const googlebot = telemetry.nginx?.crawlers?.Googlebot;
    const bingbot = telemetry.nginx?.crawlers?.Bingbot;

    if (!googlebot || googlebot.totalHits === 0) {
      seoActions.push('**Indexación:** Googlebot aún no aparece en los logs recientes de nginx. Verificar en Google Search Console la solicitud de indexación manual de las 9 URLs y la lectura de `sitemap.xml`.');
    } else {
      const crawledPaths = Object.keys(googlebot.paths || {});
      seoActions.push(`**Rastreo activo:** Googlebot ya ha registrado ${googlebot.totalHits} peticiones (${crawledPaths.slice(0, 6).join(', ') || 'assets'}). Seguir vigilando indexación e impresiones en Search Console.`);
    }

    if (!bingbot || bingbot.totalHits === 0) {
      seoActions.push('**Bing / ChatGPT Search:** Sin rastreo de Bingbot todavía. Dar de alta `fotoformato.com` en Bing Webmaster Tools (gratis) para activar IndexNow y visibilidad en Bing/Copilot/ChatGPT.');
    }

    const totalStarts = Number(totals?.file_selected ?? 0);
    const totalFails = Number(totals?.file_fail ?? 0) + Number(totals?.export_fail ?? 0);
    if (totalStarts >= 20 && (totalFails / totalStarts) * 100 > HIGH_ERROR_RATE_THRESHOLD) {
      uxActions.push(`**Errores de motor elevados:** ${totalFails} fallos sobre ${totalStarts} archivos abiertos (${((totalFails / totalStarts) * 100).toFixed(1)}%). Revisar motivos en \`telemetry-latest.json\`: ${(failures || []).map((f) => `${f.event}:${f.reason}(${f.count})`).join(', ')}.`);
    }

    for (const row of byPage || []) {
      if (row.pageviews >= MIN_UMAMI_PAGEVIEWS && row.conversionRate !== null && row.conversionRate < LOW_CONVERSION_THRESHOLD) {
        uxActions.push(`**Baja conversión UX en \`${row.path}\`:** ${row.pageviews} vistas pero solo ${row.conversionRate}% de descargas (\`download_click / pageview\`). Revisar flujo móvil, claridad del botón principal y tiempos de exportación antes de tocar SEO.`);
      }
    }

    const suspicious404 = (telemetry.nginx?.top404s || [])
      .filter((x) => x.hits >= 3 && !/\.(php|env|git|asp|jsp|xmlrpc|wp-)/i.test(x.path));
    if (suspicious404.length) {
      seoActions.push(`**Rutas 404 legítimas detectadas en nginx:** ${suspicious404.map((x) => `\`${x.path}\` (${x.hits})`).join(', ')}. Evaluar redirección 301 o nueva herramienta.`);
    }

    const totalCountryViews = (countries || []).reduce((acc, c) => acc + Number(c.pageviews || 0), 0);
    if (totalCountryViews >= 100) {
      const esViews = (countries || []).filter((c) => c.country === 'ES').reduce((a, c) => a + Number(c.pageviews), 0);
      const latamViews = (countries || []).filter((c) => LATAM_COUNTRIES.has(c.country)).reduce((a, c) => a + Number(c.pageviews), 0);
      const tier1Views = (countries || []).filter((c) => TIER1_COUNTRIES.has(c.country)).reduce((a, c) => a + Number(c.pageviews), 0);
      seoActions.push(`**Mix geográfico para monetización:** España ${Math.round((esViews / totalCountryViews) * 100)}% · LATAM ${Math.round((latamViews / totalCountryViews) * 100)}% · Tier-1 (EN/EU) ${Math.round((tier1Views / totalCountryViews) * 100)}%.`);
    }
  }

  // 2. GSC-driven rules
  if (gsc.files.length === 0) {
    infraActions.push('**Sin datos de Search Console aún:** cuando haya impresiones, conectar Google Search Console MCP (`mcp-gsc`) o exportar los CSV de *Consultas* y *Páginas* a `docs/data/gsc/` y volver a ejecutar `npm run seo:report`.');
  } else {
    const lowCtrPages = gsc.pages.filter((p) => p.impressions >= MIN_GSC_IMPRESSIONS && p.ctr < LOW_CTR_THRESHOLD && p.position <= 15);
    for (const p of lowCtrPages.slice(0, 5)) {
      seoActions.push(`**CTR bajo en \`${p.key}\`:** ${p.impressions} impresiones (pos. media ${p.position.toFixed(1)}) con CTR ${(p.ctr * 100).toFixed(1)}%. Probar nuevo \`<title>\` y \`meta description\`.`);
    }
    const risingQueries = gsc.queries
      .filter((q) => q.impressions >= MIN_GSC_IMPRESSIONS && q.position > 5 && q.position <= 20)
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 5);
    for (const q of risingQueries) {
      seoActions.push(`**Oportunidad página 1–2 para "${q.key}":** ${q.impressions} impresiones en pos. ${q.position.toFixed(1)}. Revisar si merece sección específica o landing propia.`);
    }
  }

  // 3. Competitor gap signals
  if (competitors?.competitors?.length) {
    const okComps = competitors.competitors.filter((c) => !c.error);
    const multilingualCount = okComps.filter((c) => c.hreflangCount >= 5).length;
    const freeInTitleOrDesc = okComps.filter((c) => c.hasGratis).length;
    const pricingCount = okComps.filter((c) => (c.monetization || []).includes('pricing')).length;
    seoActions.push(
      `**Referencia competitiva (${okComps.length} líderes analizados el ${competitors.capturedAt.slice(0, 10)}):** ${freeInTitleOrDesc}/${okComps.length} destacan «gratis/free», ${multilingualCount}/${okComps.length} operan en múltiples idiomas (\`hreflang\`), y ${pricingCount}/${okComps.length} combinan anuncios con plan de pago/freemium.`,
    );
  }

  // Always include baseline UX priorities while traffic is below statistical threshold
  const totalPvs = Number(telemetry?.umami?.totals?.pageviews ?? 0);
  if (totalPvs < MIN_UMAMI_PAGEVIEWS) {
    uxActions.push(`**Tráfico aún por debajo del umbral estadístico (${totalPvs}/${MIN_UMAMI_PAGEVIEWS} pageviews en Umami):** no optimizar todavía por ruido de conversión; priorizar las capacidades de UX que desbloquean demanda SEO y monetización (1. procesamiento por lotes/batch, 2. redimensionar en píxeles + recortar dedicado, 3. modo «sin recortar con relleno» para WhatsApp, 4. validar foto carnet/DNI).`);
  }

  const lines = [
    '# Tablero de Decisiones UX ↔ SEO (Generado automáticamente)',
    '',
    `> **Última actualización:** ${now} · Generado por \`npm run seo:report\` a partir de datos reales en \`docs/data/\`.`,
    '> Cualquier agente que entre al repositorio debe leer este tablero junto con `docs/seo-strategy.md` y `docs/seo-research.md` antes de proponer trabajo de UX o SEO.',
    '',
    '## 1. Estado de las fuentes de datos',
    '',
    '| Fuente | Estado | Detalle |',
    '| --- | --- | --- |',
    `| Umami + Nginx (VPS) | ${telemetry ? `Activo (${telemetry.capturedAt.slice(0, 10)})` : 'Sin captura'} | ${telemetry ? `${telemetry.umami.totals.pageviews ?? 0} pageviews, ${telemetry.umami.totals.download_click ?? 0} descargas, ${telemetry.nginx.totalRequests ?? 0} reqs nginx` : 'Ejecutar `npm run telemetry:snapshot -- --write`'} |`,
    `| Benchmark competidores | ${competitors ? `Activo (${competitors.capturedAt.slice(0, 10)})` : 'Sin captura'} | ${competitors ? `${competitors.competitors.filter((c) => !c.error).length}/${competitors.count} competidores verificados en vivo` : 'Ejecutar `npm run seo:audit -- --competitors --write`'} |`,
    `| Google Search Console | ${gsc.files.length ? `Activo (${gsc.files.length} CSV)` : 'Pendiente de datos'} | ${gsc.files.length ? `${gsc.queries.length} consultas, ${gsc.pages.length} páginas` : 'Conectar GSC MCP o exportar CSVs a `docs/data/gsc/`'} |`,
    '',
    '## 2. Indicaciones activas para agentes de SEO',
    '',
    ...(seoActions.length ? seoActions.map((a) => `- ${a}`) : ['- Sin alertas SEO activas.']),
    '',
    '## 3. Indicaciones activas para agentes de UX / Producto',
    '',
    ...(uxActions.length ? uxActions.map((a) => `- ${a}`) : ['- Sin alertas UX activas.']),
    '',
    '## 4. Acciones de infraestructura / datos',
    '',
    ...(infraActions.length ? infraActions.map((a) => `- ${a}`) : ['- Todas las fuentes principales conectadas y al día.']),
    '',
  ];

  if (telemetry?.umami?.byPage?.length) {
    lines.push(
      '## 5. Embudo real por página (Umami)',
      '',
      '| Ruta | Pageviews | Visitantes | Archivo abierto | Export OK | Descargas | Conversión |',
      '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
      ...telemetry.umami.byPage.map((r) => `| \`${r.path}\` | ${r.pageviews} | ${r.visitors} | ${r.file_selected} | ${r.export_ok} | ${r.download_click} | ${r.conversionRate ?? 0}% |`),
      '',
    );
  }

  if (telemetry?.nginx?.crawlers && Object.keys(telemetry.nginx.crawlers).length) {
    lines.push(
      '## 6. Rastreadores observados en nginx (señal temprana de indexación)',
      '',
      '| Bot | Peticiones | Rutas rastreadas |',
      '| --- | ---: | --- |',
      ...Object.entries(telemetry.nginx.crawlers).map(([bot, info]) => {
        const paths = Object.entries(info.paths || {}).map(([p, c]) => `\`${p}\` (${c})`).join(', ') || 'solo assets';
        return `| ${bot} | ${info.totalHits} | ${paths} |`;
      }),
      '',
    );
  }

  return `${lines.join('\n')}\n`;
}

function main() {
  mkdirSync(DATA_DIR, { recursive: true });
  const telemetry = readJsonIfExists(join(DATA_DIR, 'telemetry-latest.json'));
  const competitors = readJsonIfExists(join(DATA_DIR, 'competitors-latest.json'));
  const gsc = loadGscExports();

  const md = buildActionBoard(telemetry, competitors, gsc);
  const outPath = join(DATA_DIR, 'action-board.md');
  writeFileSync(outPath, md, 'utf8');
  console.log(`Generated ${outPath}`);
}

main();
