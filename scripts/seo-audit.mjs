#!/usr/bin/env node
/**
 * SEO Audit & Competitor Benchmark tool for FotoFormato agents.
 *
 * Usage:
 *   node scripts/seo-audit.mjs                        # Audit local dist/ build
 *   node scripts/seo-audit.mjs --live                 # Also verify live production URLs
 *   node scripts/seo-audit.mjs --competitors --write  # Fetch live competitor snapshots -> docs/data/competitors-latest.json
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const DATA_DIR = join(ROOT, 'docs', 'data');
const ORIGIN = 'https://fotoformato.com';

const args = new Set(process.argv.slice(2));
const checkLive = args.has('--live');
const checkCompetitors = args.has('--competitors');
const shouldWrite = args.has('--write');

const COMPETITOR_BENCHMARK = [
  { id: 'iloveimg-compress', cluster: 'compress-generic', url: 'https://www.iloveimg.com/es/comprimir-imagen' },
  { id: 'iloveimg-jpg', cluster: 'heic-jpg', url: 'https://www.iloveimg.com/es/convertir-a-jpg' },
  { id: 'resizepixel-kb', cluster: 'kb-exact', url: 'https://www.resizepixel.com/es/reduce-image-in-kb/' },
  { id: '11zon-200kb', cluster: 'kb-exact', url: 'https://imagecompressor.11zon.com/es/compress-jpeg/compress-jpeg-to-200kb' },
  { id: 'imgsmaller-200kb', cluster: 'kb-exact', url: 'https://www.imgsmaller.com/es/compress-image-to-200kb' },
  { id: 'pi7-200kb', cluster: 'kb-exact', url: 'https://image.pi7.org/compress-image-to-200kb' },
  { id: 'bulkpictools', cluster: 'client-batch', url: 'https://bulkpictools.com/' },
  { id: 'compressimage-io', cluster: 'client-local', url: 'https://compressimage.io/' },
  { id: 'comprimirtodo', cluster: 'client-local-es', url: 'https://comprimirtodo.com/' },
  { id: 'compress2go', cluster: 'compress-generic', url: 'https://www.compress2go.com/es/comprimir-imagen' },
  { id: 'heic-digital', cluster: 'heic-jpg', url: 'https://heic.digital/es/' },
  { id: 'convertio-heic', cluster: 'heic-jpg', url: 'https://convertio.co/es/heic-jpg/' },
  { id: 'tinypng', cluster: 'compress-saas', url: 'https://tinypng.com/' },
  { id: 'imageresizer', cluster: 'resize-generic', url: 'https://imageresizer.com/' },
  { id: 'document-photo', cluster: 'id-photo-es', url: 'https://document-photo.com/es/' },
  { id: 'reducirfotos', cluster: 'resize-es', url: 'https://www.reducirfotos.com/' },
];

const AD_SIGNALS = {
  adsense: /googlesyndication|adsbygoogle/i,
  gam: /doubleclick\.net|googletag/i,
  publift: /publift|fusetag/i,
  ezoic: /ezoic|ezodn/i,
  prebid: /prebid|pbjs/i,
  freestar: /freestar|pubfig/i,
  snigel: /snigelweb/i,
  pricing: /\b(pricing|premium|upgrade|suscrip|precios|pro)\b/i,
};

function stripTags(html) {
  return String(html ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html, nameOrProp) {
  const escaped = nameOrProp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re1 = new RegExp(`<meta[^>]+(?:name|property)=["']${escaped}["'][^>]+content=["']([^"']*)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${escaped}["']`, 'i');
  const match = html.match(re1) || html.match(re2);
  return match ? stripTags(match[1]) : '';
}

function extractSchemaTypes(html) {
  const types = [];
  for (const match of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(match[1]);
      const visit = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(visit);
          return;
        }
        if (node['@type']) {
          if (Array.isArray(node['@type'])) types.push(...node['@type']);
          else types.push(String(node['@type']));
        }
        Object.values(node).forEach(visit);
      };
      visit(parsed);
    } catch {
      types.push('JSON_LD_PARSE_ERROR');
    }
  }
  return [...new Set(types)];
}

const MIN_GUIDE_WORDS = 120;
const MAX_GUIDE_SIMILARITY = 0.35;

function extractGuide(html) {
  const match = html.match(/<article[^>]+id=["']guide["'][^>]*>([\s\S]*?)<\/article>/i);
  if (!match) return null;
  const faqs = [...match[1].matchAll(/<details class="faq-item"><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/gi)]
    .map((m) => ({ q: stripTags(m[1]), a: stripTags(m[2]) }));
  const text = stripTags(match[1]);
  return { text, words: text.split(/\s+/).filter(Boolean).length, faqs };
}

function extractFaqSchema(html) {
  for (const match of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const graph = JSON.parse(match[1])['@graph'] ?? [];
      const faq = graph.find((node) => node['@type'] === 'FAQPage');
      if (faq) return faq.mainEntity.map((q) => ({ q: q.name, a: q.acceptedAnswer?.text ?? '' }));
    } catch {
      // Reported by extractSchemaTypes.
    }
  }
  return [];
}

// 5-word shingles: catches cloned pages that only swap a number.
function shingles(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const set = new Set();
  for (let i = 0; i + 5 <= words.length; i += 1) set.add(words.slice(i, i + 5).join(' '));
  return set;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const item of a) if (b.has(item)) shared += 1;
  return shared / (a.size + b.size - shared);
}

function analyzeHtml(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : '';
  const description = extractMeta(html, 'description');
  const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1] : '';
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));
  const h2s = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1]));
  const ogCount = (html.match(/property=["']og:/gi) || []).length;
  const hreflangCount = (html.match(/hreflang=/gi) || []).length;
  const schemaTypes = extractSchemaTypes(html);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const words = stripTags(bodyMatch ? bodyMatch[1] : html).split(/\s+/).filter(Boolean).length;
  const monetization = Object.entries(AD_SIGNALS)
    .filter(([, re]) => re.test(html))
    .map(([key]) => key);

  return {
    title,
    titleLen: title.length,
    description,
    descLen: description.length,
    canonical,
    h1s,
    h2s,
    ogCount,
    hreflangCount,
    schemaTypes,
    words,
    monetization,
    hasOnline: /\b(online|en línea)\b/i.test(`${title} ${description}`),
    hasGratis: /(gr[aá]tis|gratuit|free)/i.test(`${title} ${description}`),
  };
}

function auditLocalBuild() {
  if (!existsSync(DIST)) {
    throw new Error(`dist/ not found at ${DIST}. Run "npm run build" first.`);
  }
  const sitemapPath = join(DIST, 'sitemap.xml');
  const robotsPath = join(DIST, 'robots.txt');
  const sitemap = existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : '';
  const robots = existsSync(robotsPath) ? readFileSync(robotsPath, 'utf8') : '';

  const errors = [];
  const warnings = [];
  const pagesReport = [];

  if (!sitemap) errors.push('Missing dist/sitemap.xml');
  if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) errors.push('dist/robots.txt missing Sitemap directive');

  const indexablePages = sitePageDefinitions.filter((p) => !p.noindex);
  const guides = [];
  const sitemapLocs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  if (sitemapLocs.length !== indexablePages.length) {
    errors.push(`sitemap.xml URL count (${sitemapLocs.length}) != indexable pages (${indexablePages.length})`);
  }

  for (const def of indexablePages) {
    const htmlPath = join(DIST, def.path.replace(/^\//, ''), 'index.html');
    if (!existsSync(htmlPath)) {
      errors.push(`Missing built HTML for ${def.path}`);
      continue;
    }
    const html = readFileSync(htmlPath, 'utf8');
    const info = analyzeHtml(html);
    const expectedCanonical = `${ORIGIN}${def.path}`;

    if (!info.title) errors.push(`${def.path}: missing <title>`);
    if (info.titleLen > 62) warnings.push(`${def.path}: <title> length ${info.titleLen}c (> 62c risks Google rewrite)`);
    if (info.titleLen < 25) warnings.push(`${def.path}: <title> length ${info.titleLen}c (too short)`);
    if (!/(online|gr[aá]tis|free)/i.test(info.title)) warnings.push(`${def.path}: <title> lacks "online", "gratis" or "free"`);
    if (info.descLen < 110 || info.descLen > 165) {
      warnings.push(`${def.path}: meta description length ${info.descLen}c (ideal 120–160c)`);
    }
    if (info.canonical !== expectedCanonical) {
      errors.push(`${def.path}: canonical "${info.canonical}" != "${expectedCanonical}"`);
    }
    if (info.h1s.length !== 1) errors.push(`${def.path}: expected 1 <h1>, found ${info.h1s.length}`);
    if (info.h2s[0] === 'Vista previa del recorte') {
      errors.push(`${def.path}: hidden crop preview still uses <h2>`);
    }
    if (info.ogCount < 5) errors.push(`${def.path}: missing Open Graph tags (${info.ogCount})`);
    if (info.schemaTypes.includes('JSON_LD_PARSE_ERROR')) errors.push(`${def.path}: invalid JSON-LD`);
    if (!info.schemaTypes.includes('WebApplication')) errors.push(`${def.path}: missing WebApplication schema`);
    const lang = def.lang === 'pt' ? 'pt-BR' : def.lang === 'en' ? 'en' : 'es';
    const isHome = def.path === '/' || def.path === '/pt/' || def.path === '/en/';
    if (!new RegExp(`<html lang="${lang}"`).test(html)) errors.push(`${def.path}: <html lang> is not "${lang}"`);
    for (const [hreflang, path] of Object.entries(def.versions ?? {})) {
      const code = hreflang === 'pt' ? 'pt-BR' : hreflang;
      if (!html.includes(`<link rel="alternate" hreflang="${code}" href="${ORIGIN}${path}">`)) {
        errors.push(`${def.path}: missing hreflang ${code} → ${path}`);
      }
    }
    if (!isHome && !info.schemaTypes.includes('BreadcrumbList')) {
      errors.push(`${def.path}: missing BreadcrumbList schema`);
    }
    if (!sitemapLocs.includes(expectedCanonical)) errors.push(`${def.path}: missing from sitemap.xml`);

    const guide = extractGuide(html);
    if (!guide) {
      errors.push(`${def.path}: missing page guide (<article id="guide">) below the editor`);
    } else {
      if (guide.words < MIN_GUIDE_WORDS) {
        errors.push(`${def.path}: page guide has ${guide.words} words (< ${MIN_GUIDE_WORDS}); write specific, useful content`);
      }
      const schemaFaqs = extractFaqSchema(html);
      if (guide.faqs.length && !info.schemaTypes.includes('FAQPage')) {
        errors.push(`${def.path}: visible FAQs without FAQPage JSON-LD`);
      }
      if (JSON.stringify(schemaFaqs) !== JSON.stringify(guide.faqs)) {
        errors.push(`${def.path}: FAQPage JSON-LD does not match the visible FAQs`);
      }
      guides.push({ path: def.path, shingles: shingles(guide.text) });
    }

    pagesReport.push({
      path: def.path,
      title: info.title,
      titleLen: info.titleLen,
      descLen: info.descLen,
      h1: info.h1s[0] ?? '',
      h2Count: info.h2s.length,
      ogCount: info.ogCount,
      schemaTypes: info.schemaTypes,
      words: info.words,
      guideWords: guide?.words ?? 0,
    });
  }

  for (let i = 0; i < guides.length; i += 1) {
    for (let j = i + 1; j < guides.length; j += 1) {
      const similarity = jaccard(guides[i].shingles, guides[j].shingles);
      if (similarity > MAX_GUIDE_SIMILARITY) {
        errors.push(`${guides[i].path} and ${guides[j].path}: guides are ${(similarity * 100).toFixed(0)}% identical (> ${MAX_GUIDE_SIMILARITY * 100}%); near-duplicate pages compete with each other`);
      }
    }
  }

  return { pagesReport, errors, warnings };
}

async function fetchText(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36',
        'accept-language': 'es-ES,es;q=0.9,en;q=0.8',
      },
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, finalUrl: res.url, text };
  } catch (err) {
    return { ok: false, status: 0, finalUrl: url, error: String(err.message ?? err) };
  } finally {
    clearTimeout(timeout);
  }
}

async function auditLiveProduction() {
  const indexablePages = sitePageDefinitions.filter((p) => !p.noindex);
  const results = [];
  for (const def of indexablePages) {
    const url = `${ORIGIN}${def.path}`;
    const res = await fetchText(url);
    const info = res.ok ? analyzeHtml(res.text) : null;
    results.push({
      path: def.path,
      status: res.status,
      finalUrl: res.finalUrl,
      title: info?.title ?? null,
      words: info?.words ?? null,
      ogCount: info?.ogCount ?? null,
      schemaTypes: info?.schemaTypes ?? [],
      error: res.error ?? null,
    });
  }
  const legacy = await fetchText(`${ORIGIN}/compress-image/`);
  const www = await fetchText('https://www.fotoformato.com/');
  return {
    checkedAt: new Date().toISOString(),
    pages: results,
    redirects: {
      legacyCompress: { status: legacy.status, finalUrl: legacy.finalUrl },
      wwwToApex: { status: www.status, finalUrl: www.finalUrl },
    },
  };
}

async function auditCompetitors() {
  const results = [];
  for (const item of COMPETITOR_BENCHMARK) {
    const res = await fetchText(item.url);
    if (!res.ok) {
      results.push({ ...item, status: res.status, error: res.error ?? `HTTP ${res.status}` });
      continue;
    }
    const info = analyzeHtml(res.text);
    results.push({
      ...item,
      status: res.status,
      finalUrl: res.finalUrl,
      title: info.title,
      titleLen: info.titleLen,
      descLen: info.descLen,
      h1: info.h1s[0] ?? '',
      hreflangCount: info.hreflangCount,
      ogCount: info.ogCount,
      words: info.words,
      schemaTypes: info.schemaTypes,
      monetization: info.monetization,
      hasOnline: info.hasOnline,
      hasGratis: info.hasGratis,
    });
  }
  return {
    capturedAt: new Date().toISOString(),
    count: results.length,
    competitors: results,
  };
}

async function main() {
  const local = auditLocalBuild();
  console.log(`\n=== FotoFormato SEO Audit (local dist/) ===`);
  for (const p of local.pagesReport) {
    console.log(
      `  ${p.path.padEnd(28)} title=${String(p.titleLen).padStart(2)}c  desc=${String(p.descLen).padStart(3)}c  words=~${String(p.words).padStart(3)}  guide=${String(p.guideWords).padStart(3)}  OG=${p.ogCount}  schema=[${p.schemaTypes.join(', ')}]`,
    );
  }
  if (local.warnings.length) {
    console.log('\nWarnings:');
    local.warnings.forEach((w) => console.log(`  - ${w}`));
  }
  if (local.errors.length) {
    console.error('\nErrors:');
    local.errors.forEach((e) => console.error(`  - ${e}`));
  } else {
    console.log(`\nOK: All ${local.pagesReport.length} indexable pages pass SEO invariants.`);
  }

  if (checkLive) {
    console.log('\n=== Live Production Check (https://fotoformato.com) ===');
    const live = await auditLiveProduction();
    for (const p of live.pages) {
      console.log(`  ${p.path.padEnd(28)} HTTP ${p.status}  words=~${p.words ?? 0}  OG=${p.ogCount ?? 0}  title="${p.title ?? ''}"`);
    }
    console.log(`  Redirect /compress-image/ -> ${live.redirects.legacyCompress.finalUrl} (${live.redirects.legacyCompress.status})`);
    console.log(`  Redirect www -> ${live.redirects.wwwToApex.finalUrl} (${live.redirects.wwwToApex.status})`);
  }

  if (checkCompetitors) {
    console.log('\n=== Competitor Benchmark Snapshot ===');
    const comp = await auditCompetitors();
    for (const c of comp.competitors) {
      if (c.error) {
        console.log(`  ${c.id.padEnd(20)} ERROR: ${c.error}`);
      } else {
        console.log(
          `  ${c.id.padEnd(20)} langs=${String(c.hreflangCount).padStart(2)}  words=~${String(c.words).padStart(4)}  monet=[${c.monetization.join(',')}]  title="${c.title.slice(0, 62)}"`,
        );
      }
    }
    if (shouldWrite) {
      mkdirSync(DATA_DIR, { recursive: true });
      const outPath = join(DATA_DIR, 'competitors-latest.json');
      writeFileSync(outPath, `${JSON.stringify(comp, null, 2)}\n`, 'utf8');
      console.log(`\nSaved competitor snapshot to ${outPath}`);
    }
  }

  if (local.errors.length) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
