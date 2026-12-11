#!/usr/bin/env node
/**
 * Unified UX <-> SEO Decision Board generator for FotoFormato agents.
 *
 * Reads:
 *   - docs/data/telemetry-latest.json   (from `npm run telemetry:snapshot -- --write`)
 *   - docs/data/competitors-latest.json (from `npm run seo:audit -- --competitors --write`)
 *   - docs/data/gsc-latest.json         (from `npm run gsc:snapshot -- --write`, Search Console API)
 *   - docs/data/gsc/*.csv               (manual Search Console exports, fallback when there is no gsc-latest.json)
 *   - docs/data/lighthouse-latest.json  (from `npm run perf:audit -- --write`, Lighthouse lab data)
 *   - docs/data/bing-latest.json        (from `npm run bing:snapshot -- --write`, Bing Webmaster Tools)
 *   - docs/data/bing-keywords-latest.json (from `npm run bing:keywords -- … --write`, real Bing volumes)
 *   - docs/data/demand-latest.json      (from `npm run demand:snapshot -- --write`)
 *   - docs/decisions.md                 (decision log: lists decisions whose evaluation date has arrived)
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
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'docs', 'data');
const GSC_DIR = join(DATA_DIR, 'gsc');

const MIN_GSC_IMPRESSIONS = 100;
const MIN_UMAMI_PAGEVIEWS = 30;
const LOW_CTR_THRESHOLD = 0.025; // 2.5%
const LOW_CONVERSION_THRESHOLD = 25; // 25% (download_click + share_click) / pageview
const HIGH_ERROR_RATE_THRESHOLD = 5; // 5%
// Lighthouse lab thresholds (Google's "good" limits for Core Web Vitals).
const LAB_LCP_GOOD_MS = 2500;
const LAB_CLS_GOOD = 0.1;
const LAB_MIN_SCORE = 90;
const ORIGIN = 'https://fotoformato.com';
const shortUrl = (url) => String(url).replace(ORIGIN, '') || '/';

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

// Preferred source: docs/data/gsc-latest.json, written by the review agent from the
// Search Console MCP (format documented in docs/review-protocol.md). CSV exports in
// docs/data/gsc/ remain as a manual fallback.
function loadGscExports() {
  const latest = readJsonIfExists(join(DATA_DIR, 'gsc-latest.json'));
  if (latest) {
    return {
      queries: latest.queries ?? [],
      pages: latest.pages ?? [],
      queryPages: latest.queryPages ?? [],
      files: ['gsc-latest.json'],
      capturedAt: latest.capturedAt,
      totals: latest.totals ?? null,
      indexing: latest.indexing ?? null,
      countries: latest.countries ?? [],
      sitemaps: latest.sitemaps ?? [],
      startDate: latest.startDate,
      endDate: latest.endDate,
    };
  }
  if (!existsSync(GSC_DIR)) return { queries: [], pages: [], queryPages: [], files: [] };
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
  return { queries, pages, queryPages: [], files: csvFiles };
}

function loadDueDecisions(today) {
  const file = join(ROOT, 'docs', 'decisions.md');
  if (!existsSync(file)) return [];
  const text = readFileSync(file, 'utf8');
  return text.split(/^### /m).slice(1).map((block) => {
    const [heading] = block.split('\n');
    const status = block.match(/\*\*Estado:\*\*\s*([^\n]+)/)?.[1]?.trim() ?? '';
    const evaluate = block.match(/\*\*Evaluar:\*\*\s*(\d{4}-\d{2}-\d{2})/)?.[1] ?? '';
    return { heading: heading.trim(), status, evaluate };
  }).filter((d) => d.evaluate && d.evaluate <= today && /pendiente|aplazada/.test(d.status));
}

function buildActionBoard(telemetry, competitors, gsc, demand, dueDecisions, lighthouse, bing, bingKeywords) {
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
      seoActions.push('**Indexación:** Googlebot aún no aparece en los logs recientes de nginx. Verificar en Google Search Console la inspección de URLs y la lectura de `sitemap.xml`.');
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

    // Per-page conversion is only meaningful once search traffic dominates; before
    // that, pageviews are mostly the founder, agents and automated browsers.
    const organicTotal = Number(totals?.organic_pageviews ?? 0);
    for (const row of organicTotal >= MIN_UMAMI_PAGEVIEWS ? byPage || [] : []) {
      if (row.pageviews >= MIN_UMAMI_PAGEVIEWS && row.conversionRate !== null && row.conversionRate < LOW_CONVERSION_THRESHOLD) {
        uxActions.push(`**Baja conversión UX en \`${row.path}\`:** ${row.pageviews} vistas pero solo ${row.conversionRate}% de descargas (\`(download_click + share_click) / pageview\`). Revisar flujo móvil, claridad del botón principal y tiempos de exportación antes de tocar SEO.`);
      }
    }

    const suspicious404 = (telemetry.nginx?.top404s || [])
      .filter((x) => x.hits >= 3 &&
        !/\.(php|env|git|asp|jsp|xmlrpc)|\/\.|__deploy-verify|^\/(auth|config\.(js|json)|login|admin|api)(\/|$)/i.test(x.path) &&
        !/\/wp-(admin|content|includes)(\/|$)/i.test(x.path));
    if (suspicious404.length) {
      seoActions.push(`**Rutas 404 repetidas en nginx:** ${suspicious404.map((x) => `\`${x.path}\` (${x.hits})`).join(', ')}. Comprobar si corresponden a enlaces rotos antes de actuar.`);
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
    infraActions.push('**Sin datos de Search Console:** ejecutar `npm run gsc:snapshot -- --write` (usa el token OAuth del MCP `google-search-console`) o exportar los CSV de *Consultas* y *Páginas* a `docs/data/gsc/`, y volver a ejecutar `npm run seo:report`.');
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
    // Cannibalization: one query answered by several of our URLs (see D-2026-12-06-01).
    const pagesByQuery = new Map();
    for (const row of gsc.queryPages.filter((r) => r.impressions >= 10)) {
      pagesByQuery.set(row.query, [...(pagesByQuery.get(row.query) ?? []), row]);
    }
    for (const [query, rows] of pagesByQuery) {
      if (rows.length < 2) continue;
      seoActions.push(`**Canibalización en "${query}":** ${rows.map((r) => `\`${r.page.replace('https://fotoformato.com', '')}\` (${r.impressions} impr., pos. ${Number(r.position).toFixed(1)})`).join(' y ')}. Diferenciar las guías o enlazar la página secundaria hacia la principal.`);
    }
    // Indexing (URL Inspection API) and sitemap freshness.
    const notIndexed = gsc.indexing?.notIndexed ?? [];
    if (notIndexed.length) {
      seoActions.push(`**${notIndexed.length}/${gsc.indexing.inspected} URLs indexables sin indexar en Google:** ${notIndexed.map((r) => `\`${shortUrl(r.url)}\` (${r.coverageState || r.verdict})`).join(', ')}. Si son páginas recién publicadas, es normal durante unos días; si siguen igual en la próxima revisión, pedir la indexación en Search Console → *Inspección de URLs* (tarea del fundador: ninguna API lo permite para estas páginas).`);
    }
    for (const m of gsc.indexing?.canonicalMismatches ?? []) {
      seoActions.push(`**Canónica distinta en \`${shortUrl(m.url)}\`:** Google elige \`${m.googleCanonical}\`. Revisar contenido duplicado con esa URL.`);
    }
    const indexableCount = gsc.indexing?.inspected ?? 0;
    for (const sm of gsc.sitemaps ?? []) {
      if (sm.errors > 0) {
        seoActions.push(`**Sitemap con errores:** \`${sm.path}\` tiene ${sm.errors} errores en Search Console.`);
      } else if (indexableCount && sm.submitted < indexableCount) {
        seoActions.push(`**Google aún no ha releído el sitemap:** \`${sm.path}\` figura con ${sm.submitted} URLs (última lectura ${sm.lastDownloaded?.slice(0, 10) ?? '—'}) y \`site/pages.js\` tiene ${indexableCount} indexables. Ejecutar \`npm run gsc:sitemap -- --if-stale\` para reenviarlo (necesita el token de escritura, ver \`docs/data/README.md\`).`);
      }
    }
    const mostPageImpressions = Math.max(0, ...gsc.pages.map((p) => p.impressions));
    if (gsc.pages.length && mostPageImpressions < MIN_GSC_IMPRESSIONS) {
      seoActions.push(`**Search Console por debajo del umbral por página:** la URL con más impresiones tiene ${mostPageImpressions}/${MIN_GSC_IMPRESSIONS} en el periodo. Esperar más datos antes de cambiar el título o la descripción para mejorar el CTR.`);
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

  // 4. Demand (Google Autocomplete) signals
  if (!demand) {
    infraActions.push('Ejecutar `npm run demand:snapshot -- --write` para capturar la demanda del autocompletado de Google por mercado.');
  } else {
    const gaps = demand.markets.flatMap((m) => m.seeds.flatMap((seed) => seed.suggestions
      .filter((x) => x.status === 'gap').map((x) => `«${x.query}» (${m.id})`)));
    if (gaps.length) {
      seoActions.push(`**Búsquedas sin decisión (${gaps.length}) en el autocompletado del ${demand.capturedAt.slice(0, 10)}:** ${[...new Set(gaps)].slice(0, 12).join(', ')}. Clasificarlas en \`scripts/demand-snapshot.mjs\` (cubierta, planificada o fuera de alcance) y, si son nuevas intenciones, anotarlas en el backlog de \`docs/seo-research.md\`.`);
    }
    if (demand.changes && (demand.changes.added.length || demand.changes.removed.length)) {
      seoActions.push(`**Cambios en la demanda desde ${demand.changes.since.slice(0, 10)}:** ${demand.changes.added.length} sugerencias nuevas y ${demand.changes.removed.length} desaparecidas. Nuevas: ${demand.changes.added.slice(0, 8).map((k) => `«${k.split('|')[1]}» (${k.split('|')[0]})`).join(', ') || '—'}.`);
    }
  }

  // 4b. Bing Webmaster Tools
  const liveIndexable = sitePageDefinitions.filter((page) => !page.noindex).length;
  if (!bing) {
    infraActions.push('Ejecutar `npm run bing:snapshot -- --write` (clave de API de Bing en `~/.config/fotoformato/bing-api-key`).');
  } else {
    for (const sm of bing.sitemaps ?? []) {
      if (sm.urlCount !== liveIndexable && sm.status !== 'Pending') {
        seoActions.push(`**Bing tiene un sitemap desfasado:** \`${sm.path}\` con ${sm.urlCount} URLs (leído ${sm.lastCrawled ?? '—'}) y \`site/pages.js\` tiene ${liveIndexable} indexables. Ejecutar \`npm run bing:sitemap -- --if-stale\`.`);
      }
    }
    if ((bing.crawl?.crawlErrors ?? 0) > 0) {
      seoActions.push(`**Errores de rastreo en Bing:** ${bing.crawl.crawlErrors} en el periodo (último día: ${bing.crawl.latest?.code4xx ?? 0} 4xx, ${bing.crawl.latest?.code5xx ?? 0} 5xx). Revisar en Bing Webmaster Tools → *Site Scan*.`);
    }
    if ((bing.crawl?.crawledPages ?? 0) === 0 && liveIndexable > 0) {
      seoActions.push(`**Bing Webmaster Tools informa de 0 páginas rastreadas** para ${liveIndexable} rutas indexables. Contrastar nginx y el historial de envíos. Ejecutar \`npm run bing:urls\` solo con rutas nuevas o tras dos revisiones a cero si el lote aún no se ha enviado (regla en \`AGENTS.md\` §3).`);
    }
  }

  // 5. Lighthouse lab data (mobile)
  if (!lighthouse) {
    infraActions.push('Ejecutar `npm run perf:audit -- --write` para capturar Lighthouse (móvil) de las rutas indexables.');
  } else {
    const slow = lighthouse.results.filter((r) => r.scores.performance < LAB_MIN_SCORE || r.metrics.lcp > LAB_LCP_GOOD_MS || r.metrics.cls > LAB_CLS_GOOD);
    if (slow.length) {
      uxActions.push(`**Rendimiento de laboratorio por debajo de lo aceptable (Lighthouse móvil, ${lighthouse.capturedAt.slice(0, 10)}):** ${slow.map((r) => `\`${r.route}\` (perf ${r.scores.performance}, LCP ${r.metrics.lcp} ms, CLS ${r.metrics.cls})`).join(', ')}. Umbrales: rendimiento ≥ ${LAB_MIN_SCORE}, LCP ≤ ${LAB_LCP_GOOD_MS} ms, CLS ≤ ${LAB_CLS_GOOD}.`);
    }
    const seoFails = lighthouse.results.filter((r) => r.failed.seo.length);
    if (seoFails.length) {
      seoActions.push(`**Auditorías SEO de Lighthouse fallidas:** ${seoFails.map((r) => `\`${r.route}\` (${r.failed.seo.join(', ')})`).join('; ')}.`);
    }
    const a11yFails = lighthouse.results.filter((r) => r.failed.accessibility.length || r.failed['best-practices'].length);
    if (a11yFails.length) {
      uxActions.push(`**Accesibilidad / buenas prácticas (Lighthouse):** ${a11yFails.map((r) => `\`${r.route}\` (${[...r.failed.accessibility, ...r.failed['best-practices']].join(', ')})`).join('; ')}.`);
    }
  }

  // Always include baseline UX priorities while organic traffic is below the statistical threshold
  const organicPvs = Number(telemetry?.umami?.totals?.organic_pageviews ?? 0);
  if (organicPvs < MIN_UMAMI_PAGEVIEWS) {
    uxActions.push(`**Tráfico orgánico por debajo del umbral estadístico (${organicPvs}/${MIN_UMAMI_PAGEVIEWS} visitas desde buscadores):** no optimizar conversión por ruido. Capacidades clave de \`D-2026-12-06-07\` y \`/pt/\` ya desplegadas; priorizar distribución/enlaces externos y las decisiones activas en \`docs/decisions.md\`.`);
  }

  const demandSummary = demand?.summary;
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
    `| Umami + Nginx (VPS) | ${telemetry ? `Activo (${telemetry.capturedAt.slice(0, 10)})` : 'Sin captura'} | ${telemetry ? `${telemetry.umami.totals.pageviews ?? 0} pageviews (${telemetry.umami.totals.organic_pageviews ?? 0} desde buscadores), ${telemetry.umami.totals.download_click ?? 0} descargas, ${telemetry.nginx.totalRequests ?? 0} reqs nginx` : 'Ejecutar `npm run telemetry:snapshot -- --write`'} |`,
    `| Benchmark competidores | ${competitors ? `Activo (${competitors.capturedAt.slice(0, 10)})` : 'Sin captura'} | ${competitors ? `${competitors.competitors.filter((c) => !c.error).length}/${competitors.count} competidores verificados en vivo` : 'Ejecutar `npm run seo:audit -- --competitors --write`'} |`,
    `| Demanda (autocompletado Google) | ${demand ? `Activo (${demand.capturedAt.slice(0, 10)})` : 'Sin captura'} | ${demandSummary ? `${demandSummary.suggestions} sugerencias: ${demandSummary.covered} cubiertas, ${demandSummary.planned} planificadas, ${demandSummary.gap} sin decisión` : 'Ejecutar `npm run demand:snapshot -- --write`'} |`,
    `| Lighthouse (laboratorio, móvil) | ${lighthouse ? `Activo (${lighthouse.capturedAt.slice(0, 10)})` : 'Sin captura'} | ${lighthouse ? `${lighthouse.summary.routes} rutas · mediana rendimiento ${lighthouse.summary.median.performance}, SEO ${lighthouse.summary.median.seo}, LCP ${lighthouse.summary.median.lcp} ms, CLS ${lighthouse.summary.median.cls}` : 'Ejecutar `npm run perf:audit -- --write`'} |`,
    `| Bing Webmaster Tools | ${bing ? `Activo (${bing.capturedAt.slice(0, 10)})` : 'Sin captura'} | ${bing ? `${bing.totals.impressions} impresiones, ${bing.totals.clicks} clics · sitemap: ${(bing.sitemaps ?? []).map((s) => `${s.urlCount} URLs (${s.status})`).join(', ') || '—'}${bingKeywords ? ` · ${bingKeywords.keywords.length} volúmenes de Bing en \`bing-keywords-latest.json\`` : ''}` : 'Ejecutar `npm run bing:snapshot -- --write`'} |`,
    `| Google Search Console | ${gsc.capturedAt ? `Activo (${gsc.capturedAt.slice(0, 10)})` : gsc.files.length ? `Activo (${gsc.files.length} CSV)` : 'Pendiente de datos'} | ${gsc.files.length ? `${gsc.totals ? `${gsc.totals.impressions} impresiones, ${gsc.totals.clicks} clics · ` : ''}${gsc.queries.length} consultas, ${gsc.pages.length} páginas${gsc.indexing ? ` · ${gsc.indexing.indexed}/${gsc.indexing.inspected} URLs indexadas` : ''}` : 'Ejecutar `npm run gsc:snapshot -- --write` (ver `docs/review-protocol.md`)'} |`,
    '',
    '## 2. Decisiones con evaluación vencida (`docs/decisions.md`)',
    '',
    ...(dueDecisions.length
      ? dueDecisions.map((d) => `- **${d.heading}** — evaluar desde ${d.evaluate} (estado: ${d.status}).`)
      : ['- Ninguna decisión pendiente de evaluar hoy.']),
    '',
    '## 3. Indicaciones activas para agentes de SEO',
    '',
    ...(seoActions.length ? seoActions.map((a) => `- ${a}`) : ['- Sin alertas SEO activas.']),
    '',
    '## 4. Indicaciones activas para agentes de UX / Producto',
    '',
    ...(uxActions.length ? uxActions.map((a) => `- ${a}`) : ['- Sin alertas UX activas.']),
    '',
    '## 5. Acciones de infraestructura / datos',
    '',
    ...(infraActions.length ? infraActions.map((a) => `- ${a}`) : ['- Todas las fuentes principales conectadas y al día.']),
    '',
  ];

  if (telemetry?.umami?.byPage?.length) {
    lines.push(
      '## 6. Embudo real por página (Umami)',
      '',
      '| Ruta | Pageviews | Visitantes | Archivo abierto | Export OK | Descargas | Compartidos | Conversión |',
      '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
      ...telemetry.umami.byPage.map((r) => `| \`${r.path}\` | ${r.pageviews} | ${r.visitors} | ${r.file_selected} | ${r.export_ok} | ${r.download_click} | ${r.share_click ?? 0} | ${r.conversionRate ?? 0}% |`),
      '',
    );
  }

  if (demandSummary?.byTarget) {
    lines.push(
      '## 7. Demanda por elemento del backlog (autocompletado, sugerencias únicas)',
      '',
      '> Prueba de existencia, no volumen. El conteo depende de las semillas de `scripts/demand-snapshot.mjs`.',
      '',
      '| Elemento | Sugerencias |',
      '| --- | ---: |',
      ...Object.entries(demandSummary.byTarget).map(([target, count]) => `| \`${target}\` | ${count} |`),
      '',
    );
  }

  const searchReferrerRe = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|qwant|brave|startpage|chatgpt|openai|perplexity|copilot)\./i;
  const externalReferrers = (telemetry?.umami?.referrers ?? [])
    .filter((r) => r.referrer && r.referrer !== '(direct)' && r.referrer !== 'fotoformato.com' && !searchReferrerRe.test(r.referrer));
  if (telemetry?.umami?.organicByPage?.length || externalReferrers.length) {
    lines.push('## 8. Orígenes de tráfico (Umami)', '');
    if (telemetry?.umami?.organicByPage?.length) {
      lines.push(
        '### Visitas desde buscadores por página',
        '',
        '| Ruta | Buscador | Pageviews | Visitantes |',
        '| --- | --- | ---: | ---: |',
        ...telemetry.umami.organicByPage.map((r) => `| \`${r.path}\` | ${r.referrer} | ${r.pageviews} | ${r.visitors} |`),
        '',
      );
    }
    if (externalReferrers.length) {
      lines.push(
        '### Canales externos (no buscadores)',
        '',
        '| Origen | Pageviews |',
        '| --- | ---: |',
        ...externalReferrers.map((r) => `| \`${r.referrer}\` | ${r.pageviews} |`),
        '',
      );
    }
  }

  if (gsc.queries.length || gsc.pages.length) {
    const period = gsc.startDate ? ` (${gsc.startDate} → ${gsc.endDate})` : '';
    const row = (key, r) => `| ${key} | ${r.clicks} | ${r.impressions} | ${(r.ctr * 100).toFixed(1)}% | ${Number(r.position).toFixed(1)} |`;
    lines.push(
      `## 9. Search Console${period}`,
      '',
      '### Consultas principales',
      '',
      '| Consulta | Clics | Impresiones | CTR | Posición |',
      '| --- | ---: | ---: | ---: | ---: |',
      ...[...gsc.queries].sort((a, b) => b.impressions - a.impressions).slice(0, 20).map((r) => row(`«${r.key}»`, r)),
      '',
      '### Páginas',
      '',
      '| Página | Clics | Impresiones | CTR | Posición |',
      '| --- | ---: | ---: | ---: | ---: |',
      ...[...gsc.pages].sort((a, b) => b.impressions - a.impressions).map((r) => row(`\`${shortUrl(r.key)}\``, r)),
      '',
      ...(gsc.countries?.length ? [
        '### Países',
        '',
        '| País | Clics | Impresiones | CTR | Posición |',
        '| --- | ---: | ---: | ---: | ---: |',
        ...gsc.countries.slice(0, 10).map((r) => row(r.key, r)),
        '',
      ] : []),
    );
  }

  if (bingKeywords?.keywords?.length) {
    lines.push(
      `## 10b. Volúmenes reales en Bing (\`bing-keywords-latest.json\`, ${bingKeywords.updatedAt.slice(0, 10)})`,
      '',
      '> Impresiones semanales de la consulta exacta en Bing (`GetKeywordStats`). Es volumen real **solo de Bing**: sirve para comparar intenciones y mercados entre sí, no para deducir el volumen de Google. 0 significa por debajo del umbral de Bing, no demanda nula.',
      '',
      '| Consulta | Mercado | Media semanal (4 sem.) | Última semana |',
      '| --- | --- | ---: | ---: |',
      ...bingKeywords.keywords.map((k) => `| «${k.query}» | ${k.country}/${k.language} | ${k.avgWeeklyLast4} | ${k.lastWeekImpressions} |`),
      '',
    );
  }

  if (lighthouse?.results?.length) {
    lines.push(
      `## 10. Lighthouse móvil (${lighthouse.capturedAt.slice(0, 10)}, ${lighthouse.target})`,
      '',
      '> Datos de laboratorio. Los Web Vitals de usuarios reales están en `telemetry-latest.json` (Umami).',
      '',
      '| Ruta | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS | Peso |',
      '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
      ...lighthouse.results.map((r) => `| \`${r.route}\` | ${r.scores.performance} | ${r.scores.accessibility} | ${r.scores['best-practices']} | ${r.scores.seo} | ${r.metrics.lcp} ms | ${r.metrics.tbt} ms | ${r.metrics.cls} | ${r.transferKb} KB |`),
      '',
    );
  }

  if (telemetry?.nginx?.crawlers && Object.keys(telemetry.nginx.crawlers).length) {
    lines.push(
      '## 11. Rastreadores observados en nginx (señal temprana de indexación)',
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
  const demand = readJsonIfExists(join(DATA_DIR, 'demand-latest.json'));
  const dueDecisions = loadDueDecisions(new Date().toISOString().slice(0, 10));
  const lighthouse = readJsonIfExists(join(DATA_DIR, 'lighthouse-latest.json'));
  const bing = readJsonIfExists(join(DATA_DIR, 'bing-latest.json'));
  const bingKeywords = readJsonIfExists(join(DATA_DIR, 'bing-keywords-latest.json'));

  const md = buildActionBoard(telemetry, competitors, gsc, demand, dueDecisions, lighthouse, bing, bingKeywords);
  const outPath = join(DATA_DIR, 'action-board.md');
  writeFileSync(outPath, md, 'utf8');
  console.log(`Generated ${outPath}`);
}

main();
