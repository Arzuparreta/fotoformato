#!/usr/bin/env node
/**
 * Google Search Console snapshot for FotoFormato.
 *
 * Writes docs/data/gsc-latest.json in the format documented in
 * docs/review-protocol.md (the one scripts/seo-report.mjs reads), plus a few
 * extra fields: countries, devices, byDate, sitemaps and per-URL indexing.
 *
 * Credentials: reuses the OAuth token of the `google-search-console` MCP server
 * (`mcp-search-console`, scope webmasters.readonly). The access token is
 * refreshed in memory; the token file is never rewritten. No dependencies: the
 * Search Console REST API is called with fetch.
 *
 * Environment:
 *   GSC_TOKEN_FILE  OAuth token JSON (default ~/.config/mcp-gsc/token.json) with
 *                   refresh_token, client_id, client_secret and token_uri.
 *   GSC_SITE_URL    Search Console property (default sc-domain:fotoformato.com).
 *
 * Usage:
 *   node scripts/gsc-snapshot.mjs                 # print a summary
 *   node scripts/gsc-snapshot.mjs --write         # also save docs/data/gsc-latest.json
 *   node scripts/gsc-snapshot.mjs --days 7        # shorter window (default 28)
 *   node scripts/gsc-snapshot.mjs --final         # confirmed data only (2-3 day lag)
 *   node scripts/gsc-snapshot.mjs --no-inspect    # skip URL Inspection (25 API calls)
 *   node scripts/gsc-snapshot.mjs --strict        # exit 1 instead of warning on errors
 *
 * Without credentials, or if the API fails, it prints a warning, keeps the
 * previous docs/data/gsc-latest.json and exits 0 so `npm run seo:sync` goes on
 * (unless --strict).
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs', 'data', 'gsc-latest.json');
const ORIGIN = 'https://fotoformato.com';

const argv = process.argv.slice(2);
const args = new Set(argv);
const write = args.has('--write');
const strict = args.has('--strict');
const inspect = !args.has('--no-inspect');
const finalOnly = args.has('--final');
const daysIdx = argv.indexOf('--days');
const DAYS = daysIdx >= 0 ? Math.max(1, Number(argv[daysIdx + 1]) || 28) : 28;
// Use dataState="all" up to yesterday by default (matches the GSC UI without
// a 3-4 day blind spot); pass --final for confirmed-only data with 3-day lag.
const DATA_STATE = finalOnly ? 'final' : 'all';
const LAG_DAYS = finalOnly ? 3 : 1;

const TOKEN_FILE = process.env.GSC_TOKEN_FILE || join(homedir(), '.config', 'mcp-gsc', 'token.json');
const SITE_URL = process.env.GSC_SITE_URL || 'sc-domain:fotoformato.com';
const API = 'https://www.googleapis.com/webmasters/v3';
const INSPECT_API = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';

function bail(message) {
  console.warn(`[gsc-snapshot] ${message}`);
  console.warn('[gsc-snapshot] docs/data/gsc-latest.json was not modified.');
  process.exit(strict ? 1 : 0);
}

function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

async function accessToken() {
  if (!existsSync(TOKEN_FILE)) {
    bail(`No OAuth token at ${TOKEN_FILE}. Authorize the google-search-console MCP once (it creates this file) or set GSC_TOKEN_FILE.`);
  }
  let saved;
  try {
    saved = JSON.parse(readFileSync(TOKEN_FILE, 'utf8'));
  } catch (error) {
    bail(`Cannot parse ${TOKEN_FILE}: ${error.message}`);
  }
  const { refresh_token: refreshToken, client_id: clientId, client_secret: clientSecret } = saved;
  if (!refreshToken || !clientId || !clientSecret) {
    bail(`${TOKEN_FILE} lacks refresh_token, client_id or client_secret.`);
  }
  const response = await fetch(saved.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.access_token) {
    bail(`Token refresh failed (HTTP ${response.status} ${body.error ?? ''} ${body.error_description ?? ''}). Renew it with: npm run gsc:authorize -- --readonly`);
  }
  return body.access_token;
}

async function api(token, url, body) {
  const response = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${url} → HTTP ${response.status}: ${json.error?.message ?? 'unknown error'}`);
  }
  return json;
}

const round = (value, digits) => Number(Number(value ?? 0).toFixed(digits));

function metrics(row) {
  return {
    clicks: row.clicks ?? 0,
    impressions: row.impressions ?? 0,
    ctr: round(row.ctr, 4),
    position: round(row.position, 1),
  };
}

async function searchAnalytics(token, startDate, endDate, dimensions, rowLimit = 250) {
  const site = encodeURIComponent(SITE_URL);
  const json = await api(token, `${API}/sites/${site}/searchAnalytics/query`, {
    startDate,
    endDate,
    dimensions,
    rowLimit,
    dataState: DATA_STATE,
  });
  return json.rows ?? [];
}

async function inspectUrls(token, urls) {
  const results = [];
  for (const url of urls) {
    try {
      const json = await api(token, INSPECT_API, { inspectionUrl: url, siteUrl: SITE_URL, languageCode: 'es-ES' });
      const status = json.inspectionResult?.indexStatusResult ?? {};
      results.push({
        url,
        verdict: status.verdict ?? 'UNKNOWN',
        coverageState: status.coverageState ?? '',
        lastCrawlTime: status.lastCrawlTime ?? null,
        googleCanonical: status.googleCanonical ?? null,
        userCanonical: status.userCanonical ?? null,
      });
    } catch (error) {
      results.push({ url, verdict: 'ERROR', coverageState: error.message, lastCrawlTime: null });
    }
  }
  return results;
}

async function main() {
  const token = await accessToken();

  const end = new Date();
  end.setUTCDate(end.getUTCDate() - LAG_DAYS);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (DAYS - 1));
  const startDate = isoDay(start);
  const endDate = isoDay(end);

  let totalsRows, queries, pages, queryPages, countries, devices, byDate, sitemaps;
  try {
    [totalsRows, queries, pages, queryPages, countries, devices, byDate, sitemaps] = await Promise.all([
      searchAnalytics(token, startDate, endDate, [], 1),
      searchAnalytics(token, startDate, endDate, ['query'], 200),
      searchAnalytics(token, startDate, endDate, ['page'], 200),
      searchAnalytics(token, startDate, endDate, ['query', 'page'], 500),
      searchAnalytics(token, startDate, endDate, ['country'], 50),
      searchAnalytics(token, startDate, endDate, ['device'], 10),
      searchAnalytics(token, startDate, endDate, ['date'], DAYS),
      api(token, `${API}/sites/${encodeURIComponent(SITE_URL)}/sitemaps`),
    ]);
  } catch (error) {
    bail(`Search Console API error: ${error.message}`);
  }

  const indexableUrls = sitePageDefinitions.filter((page) => !page.noindex).map((page) => ORIGIN + page.path);
  const inspected = inspect ? await inspectUrls(token, indexableUrls) : [];
  const indexedUrls = inspected.filter((r) => r.verdict === 'PASS');
  const lastCrawled = inspected
    .map((r) => r.lastCrawlTime)
    .filter(Boolean)
    .sort()
    .at(-1);

  const sitemapList = (sitemaps.sitemap ?? []).map((s) => ({
    path: s.path,
    lastDownloaded: s.lastDownloaded ?? null,
    isPending: Boolean(s.isPending),
    errors: Number(s.errors ?? 0),
    warnings: Number(s.warnings ?? 0),
    submitted: Number(s.contents?.find((c) => c.type === 'web')?.submitted ?? 0),
  }));

  const snapshot = {
    capturedAt: new Date().toISOString(),
    source: `Search Console API (scripts/gsc-snapshot.mjs), property ${SITE_URL}`,
    dataState: DATA_STATE,
    startDate,
    endDate,
    totals: metrics(totalsRows[0] ?? {}),
    queries: queries.map((r) => ({ key: r.keys[0], ...metrics(r) })),
    pages: pages.map((r) => ({ key: r.keys[0], ...metrics(r) })),
    queryPages: queryPages.map((r) => ({ query: r.keys[0], page: r.keys[1], ...metrics(r) })),
    countries: countries.map((r) => ({ key: r.keys[0].toUpperCase(), ...metrics(r) })),
    devices: devices.map((r) => ({ key: r.keys[0], ...metrics(r) })),
    byDate: byDate.map((r) => ({ date: r.keys[0], ...metrics(r) })),
    sitemaps: sitemapList,
    indexing: inspect
      ? {
          inspected: inspected.length,
          indexed: indexedUrls.length,
          lastCrawled: lastCrawled ? lastCrawled.slice(0, 10) : null,
          notIndexed: inspected
            .filter((r) => r.verdict !== 'PASS')
            .map(({ url, verdict, coverageState }) => ({ url, verdict, coverageState })),
          canonicalMismatches: inspected
            .filter((r) => r.googleCanonical && r.userCanonical && r.googleCanonical !== r.userCanonical)
            .map(({ url, googleCanonical }) => ({ url, googleCanonical })),
          notes: sitemapList.map((s) => `Sitemap ${s.path}: ${s.errors} errores, ${s.warnings} avisos, ${s.submitted} URLs enviadas, última lectura ${s.lastDownloaded ?? '—'}.`).join(' '),
        }
      : null,
  };

  console.log(`Search Console ${SITE_URL} · ${startDate} → ${endDate}`);
  console.log(`  ${snapshot.totals.impressions} impresiones, ${snapshot.totals.clicks} clics, CTR ${(snapshot.totals.ctr * 100).toFixed(1)}%, pos. media ${snapshot.totals.position}`);
  console.log(`  ${snapshot.queries.length} consultas, ${snapshot.pages.length} páginas, ${snapshot.countries.length} países`);
  if (snapshot.indexing) {
    console.log(`  Indexación: ${snapshot.indexing.indexed}/${snapshot.indexing.inspected} URLs indexadas (último rastreo ${snapshot.indexing.lastCrawled ?? '—'})`);
    for (const row of snapshot.indexing.notIndexed) console.log(`    - ${row.url}: ${row.verdict} ${row.coverageState}`);
  }
  for (const s of sitemapList) console.log(`  Sitemap ${s.path}: ${s.errors} errores, ${s.submitted} URLs enviadas`);

  if (write) {
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    console.log(`Saved ${OUT}`);
  }
}

main().catch((error) => bail(error.stack ?? String(error)));
