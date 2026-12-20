#!/usr/bin/env node
/**
 * Demand snapshot from Google Autocomplete, per market.
 *
 * Autocomplete proves that a query is searched often enough for Google to suggest
 * it; it does NOT give a volume. Use it to discover intents and to watch how they
 * change over time. Validate volumes with Keyword Planner / DataForSEO before
 * opening a new vertical or language (docs/seo-strategy.md §4).
 *
 * Each suggestion is classified against what the site already covers:
 *   covered  — an indexable page in site/pages.js answers it
 *   planned  — on the backlog in docs/seo-research.md (needs UX/engine work first)
 *   gap      — nobody has decided anything about it yet: review it
 *   off-topic — not a photo-preparation task (local shops, video, text…)
 *
 * Usage:
 *   node scripts/demand-snapshot.mjs           # print summary
 *   node scripts/demand-snapshot.mjs --write   # also save docs/data/demand-latest.json
 *                                              # (keeps the previous file's diff)
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs', 'data', 'demand-latest.json');

// Seeds are prefixes, not keywords: autocomplete expands them into real queries.
export const MARKETS = [
  {
    id: 'es-ES', hl: 'es', gl: 'es', live: true,
    seeds: [
      'comprimir imagen a', 'comprimir foto', 'reducir tamaño foto', 'reducir peso foto', 'foto para',
      'foto tamaño', 'cambiar tamaño foto', 'redimensionar imagen', 'heic a', 'convertir foto a',
      'foto carnet', 'foto 26x32', 'foto perfil whatsapp', 'foto dni',
    ],
  },
  {
    id: 'es-MX', hl: 'es', gl: 'mx', live: true,
    seeds: ['foto para', 'foto tamaño', 'reducir peso de imagen', 'comprimir imagen a', 'foto infantil'],
  },
  {
    id: 'es-CO', hl: 'es', gl: 'co', live: true,
    seeds: ['foto para', 'foto 3x4', 'comprimir imagen a', 'foto para visa'],
  },
  {
    id: 'es-AR', hl: 'es', gl: 'ar', live: true,
    seeds: ['foto para', 'comprimir imagen a', 'foto 4x4'],
  },
  {
    id: 'pt-BR', hl: 'pt', gl: 'br', live: true, lang: 'pt',
    seeds: ['comprimir imagem para', 'foto 3x4', 'reduzir tamanho de foto', 'foto para', 'converter heic'],
  },
  {
    id: 'en-US', hl: 'en', gl: 'us', live: true, lang: 'en',
    seeds: ['compress image to', 'resize image to', 'photo for', 'heic to'],
  },
];

const livePaths = new Set(sitePageDefinitions.filter(({ noindex }) => !noindex).map(({ path }) => path));
const has = (path) => livePaths.has(path);
// Spanish path → the same page in another language ({ pt: '/pt/foto-3x4/' }).
const versionsOf = new Map(sitePageDefinitions.map(({ path, versions }) => [path, versions ?? {}]));

// Ordered rules: the first match wins. "planned" items must exist in the
// backlog of docs/seo-research.md (section 3) with the same id.
const RULES = [
  {
    re: /compartir|pareja|describir|dibujar|dibujo|desenhar|desenho|manga|anime|caricatura|\bword\b|fondo de pantalla|papel de parede|texto|\bmp4\b|v[ií]deo|cerca de m|perto de mim|near me|precio|valor|forest|baggu|forensics|locket|destacad|grupo|instagram|tiktok|renewal|requirements|requisitos|formats|converter$/,
    off: true,
  },
  // Local intent (a studio or pharmacy in a city), not an online tool.
  { re: /sevilla|granada|huelva|m[aá]laga|nervi[oó]n|dos hermanas|tablada|guadalajara|farmacia|madrid|barcelona|valencia|bogot[aá]|medell[ií]n|cdmx|buenos aires/, off: true },
  { re: /heic (a|para|em|en|to) pdf/, page: '/heic-a-pdf/' },
  { re: /(foto|imagen|imagem|jpe?g|png)s? (a|para|to) pdf/, page: '/foto-a-pdf/' },
  // Other PDF searches (several photos in one PDF, compressing an existing PDF) stay planned.
  { re: /\bpdf\b/, plan: 'pdf-export' },
  // WhatsApp searches about something other than the photo itself.
  { re: /whats ?app.*(bloquead|oto[nñ]o|vacaciones|sin foto|descargar|frases|estado)/, off: true },
  { re: /whats ?app/, page: '/foto-perfil/whatsapp/' },
  { re: /3 ?x ?4/, page: '/foto-3x4/' },
  // Portuguese "reduzir tamanho" is about file size, not pixels.
  { re: /(reduzir|diminuir) (o )?tamanho/, page: '/comprimir-imagen/' },
  { re: /redimensionar|cambiar (el )?tamaño|resize|tamanho/, page: '/redimensionar-imagen/' },
  { re: /visa (americana|de estados unidos|estados unidos|usa|eeuu|ee\.? ?uu)|ds-?160/, page: '/foto-visa-estados-unidos/' },
  { re: /4 ?x ?4/, page: '/foto-4x4/' },
  { re: /infantil/, page: '/foto-tamano-infantil/' },
  { re: /tama[nñ]o (pasaporte|credencial)|para credencial|35 ?x ?45|schengen|visa (canadiense|de canad[aá]|para canad[aá]|espa[nñ]ola)/, page: '/foto-tamano-pasaporte/' },
  // Photo printed on a whole sheet (A5 in es-ES, letter/"carta" in es-MX).
  { re: /\bfoto tama[nñ]o (a5|carta)\b/, plan: 'print-sizes' },
  { re: /carnet|\bdni\b|\btie\b|\bnie\b|26 ?x ?32|32 ?x ?26/, page: '/foto-carnet/' },
  {
    re: /carnet|\bdni\b|pasaporte|passaporte|passport|visa|\btie\b|\bnie\b|3x4|4x4|26x32|infantil|credencial|cartilla|titulo|título|green card|documento|curr[ií]culum|\bcv\b|hoja de vida|imprimir|10x15|postal|cartera|cuartilla|diploma|lattes|tama[nñ]os|tama[nñ]o normal/,
    plan: 'document-photos',
  },
  { re: /linkedin/, page: '/foto-perfil/linkedin/' },
  { re: /github/, page: '/foto-perfil/github/' },
  { re: /heic.*(jpe?g)|^(converter|convertir) heic$/, page: '/heic-a-jpg/' },
  { re: /\bheic\b.*\bpng\b|convertir (foto|imagen) a (jpe?g|png|webp)|(png|webp) a jpe?g|heic a (webp|avif)/, plan: 'format-pages' },
  { re: /perfil/, plan: 'profile-hub' },
];

function sizePage(query, lang) {
  const base = lang === 'pt' ? '/pt/comprimir-imagem' : lang === 'en' ? '/en/compress-image' : '/comprimir-imagen';
  const kb = query.match(/(\d+)\s?(kb|k)\b/);
  if (kb) return `${base}-${Number(kb[1])}-kb/`;
  const mb = query.match(/(\d+)\s?mb\b/);
  if (mb) return `${base}-${Number(mb[1])}-mb/`;
  return null;
}

// A Spanish page answers a query in another market only through its translation.
function pageResult(page, lang) {
  if (!lang) return { status: has(page) ? 'covered' : 'gap', target: page };
  const translated = versionsOf.get(page)?.[lang];
  return translated ? { status: 'covered', target: translated } : { status: 'planned', target: `i18n-${lang} ${page}` };
}

export function classify(query, market) {
  const q = query.toLowerCase();
  if (!market.live) return { status: 'planned', target: `i18n-${market.id}` };
  const size = sizePage(q, market.lang);
  if (size) return has(size) ? { status: 'covered', target: size } : { status: 'planned', target: `size-page ${size}` };
  for (const rule of RULES) {
    if (!rule.re.test(q)) continue;
    if (rule.off) return { status: 'off-topic', target: null };
    if (rule.page) return pageResult(rule.page, market.lang);
    return { status: 'planned', target: rule.plan };
  }
  if (/comprimir|reducir|reduzir|peso|bajar|diminuir|compress|shrink/.test(q)) return pageResult('/comprimir-imagen/', market.lang);
  return { status: 'gap', target: null };
}

async function suggest(seed, { hl, gl }) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${hl}&gl=${gl}&q=${encodeURIComponent(seed)}`;
  const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Firefox/128.0' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const text = new TextDecoder(/charset=utf-8/i.test(response.headers.get('content-type') ?? '') ? 'utf-8' : 'latin1').decode(buffer);
  return JSON.parse(text)[1] ?? [];
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function main() {
  const write = process.argv.includes('--write');
  const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;
  const previousSet = new Set(
    (previous?.markets ?? []).flatMap((m) => m.seeds.flatMap((s) => s.suggestions.map((x) => `${m.id}|${x.query}`))),
  );

  const markets = [];
  for (const market of MARKETS) {
    const seeds = [];
    for (const seed of market.seeds) {
      let suggestions = [];
      let error = null;
      try {
        suggestions = (await suggest(seed, market)).slice(0, 10);
      } catch (err) {
        error = String(err.message ?? err);
      }
      seeds.push({
        seed,
        error,
        suggestions: suggestions.map((query, rank) => ({ query, rank: rank + 1, ...classify(query, market) })),
      });
      await sleep(350);
    }
    markets.push({ id: market.id, live: market.live, seeds });
  }

  const all = markets.flatMap((m) => m.seeds.flatMap((s) => s.suggestions.map((x) => ({ market: m.id, ...x }))));
  const currentSet = new Set(all.map((x) => `${x.market}|${x.query}`));
  // Unique suggestions per backlog item: a rough, comparable demand signal
  // between planned work items (not a volume).
  const byTarget = {};
  for (const key of new Set(all.filter((x) => x.status !== 'off-topic').map((x) => `${x.status}|${x.target ?? '-'}|${x.market}|${x.query}`))) {
    const [status, target] = key.split('|');
    const id = `${status}:${target.replace(/^size-page .*/, 'size-pages')}`;
    byTarget[id] = (byTarget[id] ?? 0) + 1;
  }
  const snapshot = {
    capturedAt: new Date().toISOString(),
    source: 'Google Autocomplete (suggestqueries.google.com, client=firefox)',
    note: 'Autocomplete proves a query exists; it is not a search volume.',
    summary: {
      suggestions: all.length,
      covered: all.filter((x) => x.status === 'covered').length,
      planned: all.filter((x) => x.status === 'planned').length,
      gap: all.filter((x) => x.status === 'gap').length,
      offTopic: all.filter((x) => x.status === 'off-topic').length,
      byTarget: Object.fromEntries(Object.entries(byTarget).sort((a, b) => b[1] - a[1])),
    },
    changes: previous ? {
      since: previous.capturedAt,
      added: [...currentSet].filter((k) => !previousSet.has(k)),
      removed: [...previousSet].filter((k) => !currentSet.has(k)),
    } : null,
    markets,
  };

  console.log(`\n=== Demand snapshot (Google Autocomplete) ${snapshot.capturedAt} ===`);
  console.log(`  ${snapshot.summary.suggestions} suggestions: covered=${snapshot.summary.covered} planned=${snapshot.summary.planned} gap=${snapshot.summary.gap} off-topic=${snapshot.summary.offTopic}`);
  for (const [target, count] of Object.entries(snapshot.summary.byTarget)) console.log(`    ${target.padEnd(36)} ${count}`);
  const gaps = all.filter((x) => x.status === 'gap');
  for (const gap of gaps.slice(0, 25)) {
    console.log(`  GAP [${gap.market}] #${gap.rank} "${gap.query}"${gap.target ? ` -> ${gap.target}` : ''}`);
  }
  const failed = markets.flatMap((m) => m.seeds.filter((s) => s.error).map((s) => `${m.id}:${s.seed} (${s.error})`));
  if (failed.length) console.log(`  Seeds with errors: ${failed.join(', ')}`);
  if (snapshot.changes) {
    console.log(`  Changes since ${snapshot.changes.since}: +${snapshot.changes.added.length} / -${snapshot.changes.removed.length}`);
  }

  if (write) {
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    console.log(`\nSaved ${OUT}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
