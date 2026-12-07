#!/usr/bin/env node
/**
 * Strict live deployment verification for FotoFormato (https://fotoformato.com).
 *
 * Exits with code 0 ONLY if every production check succeeds:
 *   1. Exact deployed release metadata (/release.json) matches --sha / --release (when provided)
 *   2. Every page defined in site/pages.js returns HTTP 200 with valid HTML & SEO invariants
 *   3. Live HTML asset hashes match local dist/index.html (when --dist is present)
 *   4. Every referenced local JS/CSS bundle returns HTTP 200 with expected Content-Type
 *   5. Core static assets (robots.txt, sitemap.xml, favicon, OG image, samples) return HTTP 200
 *   6. Nginx redirects (www -> apex, /compress-image/ -> /comprimir-imagen/?size=200),
 *      custom 404 handling, and first-party Umami proxy (/m/script.js) all behave as expected.
 *
 * Usage:
 *   node scripts/verify-deploy.mjs
 *   node scripts/verify-deploy.mjs --sha <git-sha> --release <release-id> --dist ./dist
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return fallback;
  return process.argv[idx + 1];
}

const ORIGIN = (getArg('--origin', 'https://fotoformato.com') || 'https://fotoformato.com').replace(/\/+$/, '');
const EXPECTED_SHA = getArg('--sha', process.env.EXPECTED_SHA || null);
const EXPECTED_RELEASE = getArg('--release', process.env.EXPECTED_RELEASE || null);
const DIST_DIR = resolve(ROOT, getArg('--dist', 'dist'));
const RETRIES = Math.max(1, Number.parseInt(getArg('--retries', '6'), 10) || 6);
const RETRY_DELAY_MS = 2000;
const REQUEST_TIMEOUT_MS = 12_000;

const USER_AGENT = 'FotoFormato-DeployVerify/1.0 (+https://fotoformato.com)';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchRaw(url, { redirect = 'manual' } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect,
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'user-agent': USER_AGENT,
        'cache-control': 'no-cache, no-store',
        pragma: 'no-cache',
      },
    });
    const buffer = Buffer.from(await res.arrayBuffer());
    return {
      ok: res.ok,
      status: res.status,
      url: res.url,
      location: res.headers.get('location') || '',
      contentType: res.headers.get('content-type') || '',
      bytes: buffer.length,
      text: buffer.toString('utf8'),
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      url,
      location: '',
      contentType: '',
      bytes: 0,
      text: '',
      error: String(err?.message ?? err),
    };
  } finally {
    clearTimeout(timeout);
  }
}

function stripTags(html) {
  return String(html ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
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

function extractLocalAssets(html, pageUrl) {
  const assets = [];
  const originHost = new URL(ORIGIN).origin;

  for (const match of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
    const resolved = new URL(match[1], pageUrl);
    if (resolved.origin === originHost && !resolved.pathname.startsWith('/m/')) {
      assets.push({ url: resolved.href, kind: 'script' });
    }
  }

  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    const isStylesheet = /\brel=["']stylesheet["']/i.test(tag);
    const isModulePreload = /\brel=["']modulepreload["']/i.test(tag);
    if (!isStylesheet && !isModulePreload) continue;
    const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    const resolved = new URL(hrefMatch[1], pageUrl);
    if (resolved.origin === originHost) {
      assets.push({ url: resolved.href, kind: isStylesheet ? 'stylesheet' : 'script' });
    }
  }

  return assets;
}

async function verifyReleaseIdentity(errors) {
  const mustMatch = Boolean(EXPECTED_SHA || EXPECTED_RELEASE);
  let lastReason = 'unknown error';
  let releaseData = null;

  for (let attempt = 1; attempt <= (mustMatch ? RETRIES : 1); attempt += 1) {
    const url = `${ORIGIN}/release.json?verify=${Date.now()}-${attempt}`;
    const res = await fetchRaw(url);

    if (res.status === 200) {
      try {
        const data = JSON.parse(res.text);
        const shaOk = !EXPECTED_SHA || data.sha === EXPECTED_SHA;
        const releaseOk = !EXPECTED_RELEASE || data.release === EXPECTED_RELEASE;
        if (shaOk && releaseOk) {
          releaseData = data;
          break;
        }
        lastReason = `release.json mismatch (got sha=${data.sha ?? 'none'}, release=${data.release ?? 'none'}; expected sha=${EXPECTED_SHA ?? '*'}, release=${EXPECTED_RELEASE ?? '*'})`;
      } catch (err) {
        lastReason = `release.json invalid JSON: ${err.message}`;
      }
    } else {
      lastReason = `GET /release.json returned HTTP ${res.status}${res.error ? ` (${res.error})` : ''}`;
    }

    if (attempt < (mustMatch ? RETRIES : 1)) {
      console.log(`  [wait ${attempt}/${RETRIES}] ${lastReason}; retrying in ${RETRY_DELAY_MS / 1000}s...`);
      await sleep(RETRY_DELAY_MS);
    }
  }

  if (mustMatch && !releaseData) {
    errors.push(`Release identity check failed: ${lastReason}`);
    return null;
  }

  if (releaseData) {
    console.log(`  OK   /release.json -> sha=${releaseData.sha} release=${releaseData.release} builtAt=${releaseData.builtAt ?? 'n/a'}`);
  } else {
    console.log(`  INFO /release.json not enforced (no --sha/--release passed; ${lastReason})`);
  }

  return releaseData;
}

async function verifyPagesAndAssets(errors) {
  const discoveredAssets = new Map();
  let liveRootHtml = '';

  for (const def of sitePageDefinitions) {
    const pageUrl = `${ORIGIN}${def.path}`;
    const res = await fetchRaw(pageUrl);

    if (res.status !== 200) {
      errors.push(`Page ${def.path}: expected HTTP 200, got HTTP ${res.status}${res.location ? ` -> ${res.location}` : ''}${res.error ? ` (${res.error})` : ''}`);
      continue;
    }

    if (!/text\/html/i.test(res.contentType)) {
      errors.push(`Page ${def.path}: unexpected Content-Type "${res.contentType}"`);
    }

    const html = res.text;
    if (def.path === '/') liveRootHtml = html;

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? stripTags(titleMatch[1]) : '';
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));
    const h2s = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1]));
    const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
    const canonical = canonicalMatch ? canonicalMatch[1] : '';
    const ogCount = (html.match(/property=["']og:/gi) || []).length;
    const schemaTypes = extractSchemaTypes(html);

    if (!title) errors.push(`Page ${def.path}: missing <title>`);
    if (h1s.length !== 1) errors.push(`Page ${def.path}: expected 1 <h1>, found ${h1s.length}`);

    if (!def.noindex) {
      const expectedCanonical = `${ORIGIN}${def.path}`;
      if (canonical !== expectedCanonical) {
        errors.push(`Page ${def.path}: canonical "${canonical}" != "${expectedCanonical}"`);
      }
      if (h2s[0] === 'Vista previa del recorte') {
        errors.push(`Page ${def.path}: hidden crop preview still uses <h2>`);
      }
      if (ogCount < 5) {
        errors.push(`Page ${def.path}: missing Open Graph tags (${ogCount})`);
      }
      if (schemaTypes.includes('JSON_LD_PARSE_ERROR')) {
        errors.push(`Page ${def.path}: invalid JSON-LD`);
      }
      if (!schemaTypes.includes('WebApplication')) {
        errors.push(`Page ${def.path}: missing WebApplication schema`);
      }
      if (def.path !== '/' && def.path !== '/pt/' && def.path !== '/en/' && !schemaTypes.includes('BreadcrumbList')) {
        errors.push(`Page ${def.path}: missing BreadcrumbList schema`);
      }
    }

    for (const asset of extractLocalAssets(html, pageUrl)) {
      discoveredAssets.set(asset.url, asset.kind);
    }

    console.log(`  OK   ${def.path.padEnd(28)} HTTP 200 (${res.bytes} B) title="${title.slice(0, 50)}"`);
  }

  // Cross-check live root HTML assets against local dist/index.html when available
  const localRootPath = join(DIST_DIR, 'index.html');
  if (liveRootHtml && existsSync(localRootPath)) {
    const localHtml = readFileSync(localRootPath, 'utf8');
    const localAssets = extractLocalAssets(localHtml, `${ORIGIN}/`).map((a) => a.url);
    const liveAssets = new Set(extractLocalAssets(liveRootHtml, `${ORIGIN}/`).map((a) => a.url));
    const missingFromLive = localAssets.filter((url) => !liveAssets.has(url));
    if (missingFromLive.length > 0) {
      errors.push(`Live / HTML is missing built assets from dist/index.html: ${missingFromLive.join(', ')}`);
    } else if (localAssets.length > 0) {
      console.log(`  OK   dist/index.html asset hashes match live / (${localAssets.length} assets)`);
    }
  }

  // Verify every referenced hashed JS/CSS bundle actually loads
  if (discoveredAssets.size === 0) {
    errors.push('No local JS/CSS bundles discovered in live HTML');
  }
  for (const [assetUrl, kind] of discoveredAssets.entries()) {
    const res = await fetchRaw(assetUrl);
    const pathLabel = new URL(assetUrl).pathname;
    if (res.status !== 200 || res.bytes === 0) {
      errors.push(`Asset ${pathLabel}: expected HTTP 200 non-empty, got HTTP ${res.status} (${res.bytes} B)`);
      continue;
    }
    const expectedType = kind === 'script' ? /javascript|ecmascript/i : /text\/css/i;
    if (!expectedType.test(res.contentType)) {
      errors.push(`Asset ${pathLabel}: unexpected Content-Type "${res.contentType}" for ${kind}`);
      continue;
    }
    console.log(`  OK   ${pathLabel.padEnd(36)} HTTP 200 (${res.bytes} B, ${kind})`);
  }
}

async function verifyStaticAndInfra(errors) {
  // robots.txt
  const robots = await fetchRaw(`${ORIGIN}/robots.txt`);
  if (robots.status !== 200 || !robots.text.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) {
    errors.push(`/robots.txt check failed (HTTP ${robots.status})`);
  } else {
    console.log(`  OK   /robots.txt                     HTTP 200`);
  }

  // sitemap.xml
  const sitemap = await fetchRaw(`${ORIGIN}/sitemap.xml`);
  const indexablePages = sitePageDefinitions.filter((p) => !p.noindex);
  if (sitemap.status !== 200) {
    errors.push(`/sitemap.xml returned HTTP ${sitemap.status}`);
  } else {
    const missingLocs = indexablePages
      .map((p) => `${ORIGIN}${p.path}`)
      .filter((loc) => !sitemap.text.includes(`<loc>${loc}</loc>`));
    if (missingLocs.length > 0) {
      errors.push(`/sitemap.xml missing URLs: ${missingLocs.join(', ')}`);
    } else {
      console.log(`  OK   /sitemap.xml                    HTTP 200 (${indexablePages.length} URLs)`);
    }
  }

  // Core static files
  const coreFiles = [
    '/favicon.ico',
    '/mark.svg',
    '/og-image.jpg',
    '/apple-touch-icon.png',
    '/logo.png',
    '/manifest.webmanifest',
    '/llms.txt',
    '/sw.js',
    '/sample-portrait.heic',
    '/sample-portrait.jpg',
    '/models/selfie_segmenter.tflite',
    '/mediapipe/vision_wasm_internal.js',
    '/mediapipe/vision_wasm_internal.wasm',
    // IndexNow ownership proof (scripts/indexnow.mjs).
    ...readdirSync(join(ROOT, 'public')).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name)).map((name) => `/${name}`),
  ];
  // nginx 1.24 on Ubuntu has no mime type for .webmanifest; the site config sets it explicitly.
  const expectedTypes = { '/manifest.webmanifest': /application\/manifest\+json/i };
  for (const filePath of coreFiles) {
    const res = await fetchRaw(`${ORIGIN}${filePath}`);
    if (res.status !== 200 || res.bytes === 0) {
      errors.push(`Static file ${filePath}: expected HTTP 200 non-empty, got HTTP ${res.status} (${res.bytes} B)`);
    } else if (expectedTypes[filePath] && !expectedTypes[filePath].test(res.contentType)) {
      errors.push(`Static file ${filePath}: unexpected Content-Type "${res.contentType}"`);
    } else {
      console.log(`  OK   ${filePath.padEnd(32)} HTTP 200 (${res.bytes} B)`);
    }
  }

  // Redirect: /compress-image/ -> /comprimir-imagen/?size=200
  const legacy = await fetchRaw(`${ORIGIN}/compress-image/`);
  const expectedLegacyTarget = '/comprimir-imagen/?size=200';
  if (
    legacy.status !== 301 ||
    !(legacy.location === expectedLegacyTarget || legacy.location === `${ORIGIN}${expectedLegacyTarget}`)
  ) {
    errors.push(`Redirect /compress-image/: expected 301 -> ${expectedLegacyTarget}, got HTTP ${legacy.status} -> "${legacy.location}"`);
  } else {
    console.log(`  OK   /compress-image/                HTTP 301 -> ${legacy.location}`);
  }

  // Redirect: www -> apex (only when verifying default production domain)
  const originUrl = new URL(ORIGIN);
  if (originUrl.hostname === 'fotoformato.com') {
    const www = await fetchRaw('https://www.fotoformato.com/');
    if (www.status !== 301 || www.location !== 'https://fotoformato.com/') {
      errors.push(`Redirect www -> apex: expected 301 -> https://fotoformato.com/, got HTTP ${www.status} -> "${www.location}"`);
    } else {
      console.log(`  OK   https://www.fotoformato.com/    HTTP 301 -> ${www.location}`);
    }
  }

  // Custom 404 check
  const notFound = await fetchRaw(`${ORIGIN}/__deploy-verify-nonexistent-404__`);
  if (notFound.status !== 404) {
    errors.push(`404 check: expected HTTP 404, got HTTP ${notFound.status}`);
  } else {
    console.log(`  OK   404 handler                     HTTP 404 (${notFound.bytes} B)`);
  }

  // First-party Umami proxy check
  const umami = await fetchRaw(`${ORIGIN}/m/script.js`);
  if (umami.status !== 200 || umami.bytes < 100) {
    errors.push(`Umami proxy /m/script.js: expected HTTP 200 non-empty, got HTTP ${umami.status} (${umami.bytes} B)`);
  } else {
    console.log(`  OK   /m/script.js (Umami proxy)      HTTP 200 (${umami.bytes} B)`);
  }
}

async function main() {
  console.log(`\n=== FotoFormato Live Deploy Verification (${ORIGIN}) ===`);
  if (EXPECTED_SHA || EXPECTED_RELEASE) {
    console.log(`Expected SHA:     ${EXPECTED_SHA ?? '(any)'}`);
    console.log(`Expected Release: ${EXPECTED_RELEASE ?? '(any)'}`);
  }

  const errors = [];

  console.log('\n1. Release identity');
  await verifyReleaseIdentity(errors);

  console.log('\n2. Pages, SEO invariants & built assets');
  await verifyPagesAndAssets(errors);

  console.log('\n3. Static files, redirects, 404 & Umami proxy');
  await verifyStaticAndInfra(errors);

  if (errors.length > 0) {
    console.error(`\nFAILED: ${errors.length} live verification error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('\nPASSED: Live production deployment verified cleanly.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
