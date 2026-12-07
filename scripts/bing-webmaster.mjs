#!/usr/bin/env node
/**
 * Bing Webmaster Tools for FotoFormato (JSON API, no dependencies).
 *
 * Bing's index also feeds Copilot and ChatGPT Search. New URLs already reach
 * Bing through IndexNow on every deploy (scripts/indexnow.mjs); this script
 * reads what Bing reports back and keeps its copy of the sitemap current.
 *
 * Commands:
 *   snapshot   site data → docs/data/bing-latest.json (with --write): traffic by
 *              day, queries and pages (impressions, clicks, positions), crawl
 *              stats, sitemaps and URL submission quota. Last 28 days.
 *   sitemap    resubmit https://fotoformato.com/sitemap.xml (SubmitFeed).
 *              --if-stale: only when Bing's copy has a different URL count than
 *              the live sitemap or has not been read for 7 days, and not again
 *              while a resubmission of the last 2 days is still unread.
 *   keywords   real weekly Bing impressions for exact queries (GetKeywordStats),
 *              by market. These ARE search volumes, for Bing only (not Google).
 *              --write merges them into docs/data/bing-keywords-latest.json.
 *   urls       submit all indexable URLs to Bing via SubmitUrlbatch (within
 *              GetUrlSubmissionQuota). Supports --dry-run.
 *
 * Key: BING_API_KEY or the file ~/.config/fotoformato/bing-api-key (mode 600),
 * created in Bing Webmaster Tools → Settings (gear) → API access. The key is
 * never printed. Without a key every command warns and exits 0 (1 with --strict).
 *
 * Usage:
 *   node scripts/bing-webmaster.mjs snapshot [--write] [--days 28]
 *   node scripts/bing-webmaster.mjs sitemap [--if-stale] [--dry-run]
 *   node scripts/bing-webmaster.mjs keywords "comprimir imagen" "foto carnet" [--country es] [--language es-ES] [--write]
 *   node scripts/bing-webmaster.mjs urls [--dry-run]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'docs', 'data');
const KEY_FILE = join(homedir(), '.config', 'fotoformato', 'bing-api-key');
const API = 'https://ssl.bing.com/webmaster/api.svc/json';
const SITE_URL = 'https://fotoformato.com/';
const SITEMAP_URL = 'https://fotoformato.com/sitemap.xml';
const STALE_DAYS = 7;
const RESUBMIT_COOLDOWN_DAYS = 2;

const argv = process.argv.slice(2);
const command = argv[0];
const flags = new Set(argv.filter((a) => a.startsWith('--')));
const strict = flags.has('--strict');
const option = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};

function stop(message, code = strict ? 1 : 0) {
  console.warn(`[bing-webmaster] ${message}`);
  process.exit(code);
}

function apiKey() {
  const key = process.env.BING_API_KEY || (existsSync(KEY_FILE) ? readFileSync(KEY_FILE, 'utf8').trim() : '');
  if (!key) stop(`No Bing API key. Create one in Bing Webmaster Tools → Settings → API access and save it to ${KEY_FILE} (chmod 600) or BING_API_KEY.`);
  return key;
}

// Errors never include the request URL, which carries the key.
async function call(key, method, params = {}, body) {
  const url = new URL(`${API}/${method}`);
  url.search = new URLSearchParams({ apikey: key, ...params }).toString();
  const response = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'content-type': 'application/json; charset=utf-8' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    // non-JSON error page
  }
  if (!response.ok) throw new Error(`Bing ${method} → HTTP ${response.status}: ${json.Message ?? json.ErrorCode ?? text.slice(0, 200)}`);
  return json.d;
}

// "/Date(1781308800000)/" or "/Date(1781308800000-0700)/" → Date
const bingDate = (value) => {
  const ms = Number(String(value ?? '').match(/-?\d{10,}/)?.[0]);
  return Number.isFinite(ms) ? new Date(ms) : null;
};
const isoDay = (date) => (date ? date.toISOString().slice(0, 10) : null);
const daysSince = (date) => (date ? (Date.now() - date.getTime()) / 86_400_000 : Infinity);

function aggregate(rows, since) {
  const map = new Map();
  for (const row of rows ?? []) {
    const date = bingDate(row.Date);
    if (date && date < since) continue;
    const entry = map.get(row.Query) ?? { key: row.Query, impressions: 0, clicks: 0, weightedPosition: 0 };
    entry.impressions += row.Impressions ?? 0;
    entry.clicks += row.Clicks ?? 0;
    entry.weightedPosition += (row.AvgImpressionPosition ?? 0) * (row.Impressions ?? 0);
    map.set(row.Query, entry);
  }
  return [...map.values()]
    .map(({ weightedPosition, ...e }) => ({
      ...e,
      ctr: e.impressions ? Number((e.clicks / e.impressions).toFixed(4)) : 0,
      position: e.impressions ? Number((weightedPosition / e.impressions).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.impressions - a.impressions);
}

function describeFeed(feed) {
  if (!feed) return 'not registered in Bing';
  return `${feed.UrlCount ?? '?'} URLs in Bing's copy, last read ${isoDay(bingDate(feed.LastCrawled)) ?? 'never'}, last submitted ${isoDay(bingDate(feed.Submitted)) ?? 'never'}, status ${feed.Status ?? '?'}`;
}

async function liveUrlCount() {
  const response = await fetch(SITEMAP_URL);
  if (!response.ok) throw new Error(`${SITEMAP_URL} → HTTP ${response.status}`);
  return ((await response.text()).match(/<loc>/g) ?? []).length;
}

async function snapshot(key) {
  const days = Math.max(1, Number(option('--days', 28)) || 28);
  const since = new Date(Date.now() - days * 86_400_000);
  const site = { siteUrl: SITE_URL };
  const [traffic, queryRows, pageRows, crawlRows, feeds, quota] = await Promise.all([
    call(key, 'GetRankAndTrafficStats', site),
    call(key, 'GetQueryStats', site),
    call(key, 'GetPageStats', site),
    call(key, 'GetCrawlStats', site),
    call(key, 'GetFeeds', site),
    call(key, 'GetUrlSubmissionQuota', site),
  ]);

  const byDate = (traffic ?? [])
    .map((r) => ({ date: isoDay(bingDate(r.Date)), impressions: r.Impressions ?? 0, clicks: r.Clicks ?? 0 }))
    .filter((r) => r.date && r.date >= isoDay(since))
    .sort((a, b) => a.date.localeCompare(b.date));
  const crawl = (crawlRows ?? [])
    .map((r) => ({
      date: isoDay(bingDate(r.Date)),
      crawledPages: r.CrawledPages ?? 0,
      inIndex: r.InIndex ?? 0,
      crawlErrors: r.CrawlErrors ?? 0,
      code4xx: r.Code4xx ?? 0,
      code5xx: r.Code5xx ?? 0,
      blockedByRobotsTxt: r.BlockedByRobotsTxt ?? 0,
    }))
    .filter((r) => r.date)
    .sort((a, b) => a.date.localeCompare(b.date));

  const data = {
    capturedAt: new Date().toISOString(),
    source: `Bing Webmaster Tools API (scripts/bing-webmaster.mjs), site ${SITE_URL}`,
    startDate: isoDay(since),
    endDate: isoDay(new Date()),
    totals: {
      impressions: byDate.reduce((a, r) => a + r.impressions, 0),
      clicks: byDate.reduce((a, r) => a + r.clicks, 0),
    },
    queries: aggregate(queryRows, since).slice(0, 200),
    pages: aggregate(pageRows, since).slice(0, 200),
    byDate,
    crawl: {
      latest: crawl.at(-1) ?? null,
      crawledPages: crawl.filter((r) => r.date >= isoDay(since)).reduce((a, r) => a + r.crawledPages, 0),
      crawlErrors: crawl.filter((r) => r.date >= isoDay(since)).reduce((a, r) => a + r.crawlErrors, 0),
    },
    sitemaps: (feeds ?? []).map((f) => ({
      path: f.Url,
      urlCount: f.UrlCount ?? 0,
      lastCrawled: isoDay(bingDate(f.LastCrawled)),
      submitted: isoDay(bingDate(f.Submitted)),
      status: f.Status ?? '',
    })),
    quota: { daily: quota?.DailyQuota ?? null, monthly: quota?.MonthlyQuota ?? null },
  };

  console.log(`Bing ${SITE_URL} · ${data.startDate} → ${data.endDate}`);
  console.log(`  ${data.totals.impressions} impresiones, ${data.totals.clicks} clics · ${data.queries.length} consultas, ${data.pages.length} páginas`);
  console.log(`  Rastreo: ${data.crawl.crawledPages} páginas rastreadas, ${data.crawl.crawlErrors} errores · en índice (último día): ${data.crawl.latest?.inIndex ?? '—'}`);
  for (const s of data.sitemaps) console.log(`  Sitemap ${s.path}: ${s.urlCount} URLs, leído ${s.lastCrawled ?? '—'}, ${s.status}`);
  console.log(`  Cuota de envío de URLs: ${data.quota.daily}/día, ${data.quota.monthly}/mes`);

  if (flags.has('--write')) {
    const out = join(DATA_DIR, 'bing-latest.json');
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(out, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    console.log(`Saved ${out}`);
  }
}

async function sitemap(key) {
  const [feeds, liveCount] = await Promise.all([call(key, 'GetFeeds', { siteUrl: SITE_URL }), liveUrlCount()]);
  const feed = (feeds ?? []).find((f) => f.Url === SITEMAP_URL);
  console.log(`Live ${SITEMAP_URL}: ${liveCount} URLs`);
  console.log(`Bing: ${describeFeed(feed)}`);

  if (flags.has('--if-stale')) {
    const lastCrawled = bingDate(feed?.LastCrawled);
    const submitted = bingDate(feed?.Submitted);
    let reason = null;
    if (!feed) reason = 'the sitemap is not registered';
    else if (Number(feed.UrlCount ?? 0) !== liveCount) reason = `Bing's copy has ${feed.UrlCount} URLs and the live sitemap ${liveCount}`;
    else if (daysSince(lastCrawled) > STALE_DAYS) reason = `Bing has not read it for more than ${STALE_DAYS} days`;
    if (!reason) {
      console.log('Up to date: not resubmitting.');
      return;
    }
    // Bing stamps "submitted" a few ms after "last crawled" when both happen at
    // once (e.g. the import from Search Console): only a later submission counts.
    const pending = submitted && (!lastCrawled || submitted - lastCrawled > 3_600_000);
    if (pending && daysSince(submitted) < RESUBMIT_COOLDOWN_DAYS) {
      console.log(`Outdated (${reason}), but it was resubmitted ${isoDay(submitted)} and Bing has not read it yet: not resubmitting.`);
      return;
    }
    console.log(`Outdated: ${reason}.`);
  }
  if (flags.has('--dry-run')) {
    console.log('--dry-run: not submitting.');
    return;
  }
  await call(key, 'SubmitFeed', {}, { siteUrl: SITE_URL, feedUrl: SITEMAP_URL });
  const after = (await call(key, 'GetFeeds', { siteUrl: SITE_URL }) ?? []).find((f) => f.Url === SITEMAP_URL);
  console.log(`Resubmitted. Bing now: ${describeFeed(after)}`);
}

async function keywords(key) {
  const queries = argv.slice(1).filter((a, i, all) => !a.startsWith('--') && !['--country', '--language'].includes(all[i - 1]));
  if (!queries.length) stop('Usage: keywords "query one" "query two" [--country es] [--language es-ES] [--write]', 1);
  const country = option('--country', 'es');
  const language = option('--language', 'es-ES');
  const results = [];
  for (const q of queries) {
    const weeks = (await call(key, 'GetKeywordStats', { q, country, language }) ?? [])
      .map((r) => ({ week: isoDay(bingDate(r.Date)), impressions: r.Impressions ?? 0, broad: r.BroadImpressions ?? 0 }))
      .filter((r) => r.week)
      .sort((a, b) => a.week.localeCompare(b.week));
    const last4 = weeks.slice(-4);
    const avg = (rows) => (rows.length ? Math.round(rows.reduce((a, r) => a + r.impressions, 0) / rows.length) : 0);
    const row = {
      query: q,
      country,
      language,
      weeks: weeks.length,
      lastWeek: weeks.at(-1)?.week ?? null,
      lastWeekImpressions: weeks.at(-1)?.impressions ?? 0,
      avgWeeklyLast4: avg(last4),
      avgWeeklyAll: avg(weeks),
      series: weeks,
    };
    results.push(row);
    console.log(`«${q}» (${country}, ${language}): ${row.lastWeekImpressions} impresiones la semana del ${row.lastWeek ?? '—'} · media últimas 4 semanas ${row.avgWeeklyLast4} · media de ${row.weeks} semanas ${row.avgWeeklyAll}`);
  }

  if (flags.has('--write')) {
    const out = join(DATA_DIR, 'bing-keywords-latest.json');
    const previous = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { keywords: [] };
    const merged = new Map(previous.keywords.map((k) => [`${k.country}|${k.language}|${k.query}`, k]));
    const capturedAt = new Date().toISOString();
    for (const r of results) merged.set(`${r.country}|${r.language}|${r.query}`, { ...r, capturedAt });
    const data = {
      note: 'Bing Webmaster Tools GetKeywordStats: weekly Bing impressions for the exact query in that market. Real search volume for Bing only; Google volume is not derivable from it.',
      updatedAt: capturedAt,
      keywords: [...merged.values()].sort((a, b) => b.avgWeeklyLast4 - a.avgWeeklyLast4),
    };
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(out, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    console.log(`Saved ${out}`);
  }
}

async function urls(key) {
  const origin = SITE_URL.replace(/\/+$/, '');
  const indexable = sitePageDefinitions.filter((page) => !page.noindex).map((page) => `${origin}${page.path}`);
  const quota = await call(key, 'GetUrlSubmissionQuota', { siteUrl: SITE_URL });
  const daily = Number(quota?.DailyQuota ?? indexable.length);
  const monthly = Number(quota?.MonthlyQuota ?? indexable.length);
  const allowance = Math.max(0, Math.min(daily, monthly, 500));
  const urlList = indexable.slice(0, allowance);

  console.log(`Indexable URLs: ${indexable.length} · Bing quota: ${daily}/día, ${monthly}/mes`);
  if (flags.has('--dry-run')) {
    console.log(`--dry-run: would submit ${urlList.length} URL(s) via SubmitUrlbatch.`);
    return;
  }
  if (!urlList.length) {
    console.warn('[bing-webmaster] Daily or monthly Bing URL submission quota is exhausted.');
    return;
  }
  await call(key, 'SubmitUrlbatch', {}, { siteUrl: SITE_URL, urlList });
  console.log(`Submitted ${urlList.length} URL(s) to Bing via SubmitUrlbatch.`);
}

const commands = { snapshot, sitemap, keywords, urls };
if (!commands[command]) stop('Usage: node scripts/bing-webmaster.mjs snapshot|sitemap|keywords|urls [options]', 1);
commands[command](apiKey()).catch((error) => {
  console.error(`[bing-webmaster] ${error.message}`);
  process.exit(strict || command !== 'snapshot' ? 1 : 0);
});
