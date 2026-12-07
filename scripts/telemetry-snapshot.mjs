#!/usr/bin/env node
/**
 * Privacy-safe live telemetry & crawler snapshot for FotoFormato agents.
 *
 * Reads ONLY aggregated counts (zero IPs, zero PII, zero filenames) from:
 *   1. Umami PostgreSQL (umami-db-1) on the VPS via read-only SQL over SSH.
 *   2. Nginx access logs (/var/log/nginx/fotoformato/access.log*) filtered to fotoformato.com.
 *
 * Usage:
 *   node scripts/telemetry-snapshot.mjs              # Print summary (last 30 days)
 *   node scripts/telemetry-snapshot.mjs --write      # Also save to docs/data/telemetry-latest.json
 *   node scripts/telemetry-snapshot.mjs --days 7     # Custom lookback window
 *
 * Env:
 *   FOTOFORMATO_VPS  SSH target (or ~/.config/fotoformato/vps-host)
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WEBSITE_ID } from '../src/telemetry.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'docs', 'data');

function resolveVpsTarget() {
  const fromEnv = process.env.FOTOFORMATO_VPS?.trim();
  if (fromEnv) return fromEnv;
  const hostFile = join(homedir(), '.config', 'fotoformato', 'vps-host');
  if (existsSync(hostFile)) {
    const firstLine = readFileSync(hostFile, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean);
    if (firstLine) return firstLine;
  }
  console.error('Missing VPS SSH target. Set FOTOFORMATO_VPS=user@host or save it in ~/.config/fotoformato/vps-host (chmod 600).');
  process.exit(1);
}

const VPS = resolveVpsTarget();

const argv = process.argv.slice(2);
const shouldWrite = argv.includes('--write');
const daysIdx = argv.indexOf('--days');
const days = daysIdx >= 0 && Number.isFinite(Number(argv[daysIdx + 1]))
  ? Math.max(1, Math.min(365, Math.floor(Number(argv[daysIdx + 1]))))
  : 30;

function sshRun(remoteCommand, stdinText = undefined) {
  return execFileSync(
    'ssh',
    ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=8', VPS, remoteCommand],
    { encoding: 'utf8', input: stdinText, maxBuffer: 10 * 1024 * 1024 },
  );
}

function queryUmamiJson(sql) {
  const wrapped = `SELECT COALESCE(json_agg(t), '[]'::json) FROM (${sql}) t;\n`;
  const out = sshRun(
    'docker exec -i umami-db-1 psql -U umami -d umami -t -A',
    wrapped,
  ).trim();
  return JSON.parse(out || '[]');
}

function collectUmami(windowDays) {
  const w = `'${WEBSITE_ID}'`;
  const since = `NOW() - INTERVAL '${windowDays} days'`;

  const totals = queryUmamiJson(`
    SELECT
      COUNT(*) FILTER (WHERE event_type = 1) AS pageviews,
      COUNT(DISTINCT session_id) FILTER (WHERE event_type = 1) AS visitors,
      COUNT(*) FILTER (WHERE event_name = 'file_selected') AS file_selected,
      COUNT(*) FILTER (WHERE event_name = 'export_ok') AS export_ok,
      COUNT(*) FILTER (WHERE event_name = 'download_click') AS download_click,
      COUNT(*) FILTER (WHERE event_name = 'share_click') AS share_click,
      COUNT(*) FILTER (WHERE event_name = 'file_fail') AS file_fail,
      COUNT(*) FILTER (WHERE event_name = 'export_fail') AS export_fail
    FROM website_event
    WHERE website_id = ${w} AND created_at >= ${since}
  `)[0] ?? {};

  const byPage = queryUmamiJson(`
    SELECT
      url_path AS path,
      COUNT(*) FILTER (WHERE event_type = 1) AS pageviews,
      COUNT(DISTINCT session_id) FILTER (WHERE event_type = 1) AS visitors,
      COUNT(*) FILTER (WHERE event_name = 'file_selected') AS file_selected,
      COUNT(*) FILTER (WHERE event_name = 'export_ok') AS export_ok,
      COUNT(*) FILTER (WHERE event_name = 'download_click') AS download_click,
      COUNT(*) FILTER (WHERE event_name = 'share_click') AS share_click,
      COUNT(*) FILTER (WHERE event_name = 'file_fail') AS file_fail,
      COUNT(*) FILTER (WHERE event_name = 'export_fail') AS export_fail
    FROM website_event
    WHERE website_id = ${w} AND created_at >= ${since}
    GROUP BY url_path
    ORDER BY pageviews DESC, download_click DESC
    LIMIT 30
  `).map((row) => ({
    ...row,
    conversionRate: row.pageviews > 0
      ? Number((((row.download_click + row.share_click) / row.pageviews) * 100).toFixed(1))
      : null,
  }));

  const countries = queryUmamiJson(`
    SELECT
      COALESCE(NULLIF(TRIM(s.country), ''), 'unknown') AS country,
      COUNT(*) AS pageviews,
      COUNT(DISTINCT e.session_id) AS visitors
    FROM website_event e
    JOIN session s ON s.session_id = e.session_id
    WHERE e.website_id = ${w} AND e.event_type = 1 AND e.created_at >= ${since}
    GROUP BY 1
    ORDER BY pageviews DESC
    LIMIT 20
  `);

  const devices = queryUmamiJson(`
    SELECT
      COALESCE(NULLIF(TRIM(s.device), ''), 'unknown') AS device,
      COUNT(*) AS pageviews,
      COUNT(DISTINCT e.session_id) AS visitors
    FROM website_event e
    JOIN session s ON s.session_id = e.session_id
    WHERE e.website_id = ${w} AND e.event_type = 1 AND e.created_at >= ${since}
    GROUP BY 1
    ORDER BY pageviews DESC
  `);

  const referrers = queryUmamiJson(`
    SELECT
      COALESCE(NULLIF(TRIM(referrer_domain), ''), '(direct)') AS referrer,
      COUNT(*) AS pageviews
    FROM website_event
    WHERE website_id = ${w} AND event_type = 1 AND created_at >= ${since}
    GROUP BY 1
    ORDER BY pageviews DESC
    LIMIT 20
  `);

  // Organic search is the only traffic that measures SEO. Direct visits in an
  // early-stage site are mostly the founder, agents and automated browsers.
  const organicByPage = queryUmamiJson(`
    SELECT
      url_path AS path,
      COALESCE(NULLIF(TRIM(referrer_domain), ''), '(direct)') AS referrer,
      COUNT(*) AS pageviews,
      COUNT(DISTINCT session_id) AS visitors
    FROM website_event
    WHERE website_id = ${w} AND event_type = 1 AND created_at >= ${since}
      AND referrer_domain ~* '(^|\\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|qwant|brave|startpage|chatgpt|openai|perplexity|copilot)\\.'
    GROUP BY 1, 2
    ORDER BY pageviews DESC
    LIMIT 50
  `);

  const failures = queryUmamiJson(`
    SELECT
      e.event_name AS event,
      COALESCE(d.string_value, 'unknown') AS reason,
      COUNT(*) AS count
    FROM website_event e
    LEFT JOIN event_data d ON d.website_event_id = e.event_id AND d.data_key = 'reason'
    WHERE e.website_id = ${w}
      AND e.event_name IN ('file_fail', 'export_fail')
      AND e.created_at >= ${since}
    GROUP BY 1, 2
    ORDER BY count DESC
    LIMIT 20
  `);

  const presets = queryUmamiJson(`
    SELECT
      COALESCE(d.string_value, 'unknown') AS preset,
      COUNT(*) AS count
    FROM website_event e
    JOIN event_data d ON d.website_event_id = e.event_id AND d.data_key = 'preset'
    WHERE e.website_id = ${w}
      AND e.event_name IN ('preset_selected', 'export_ok')
      AND e.created_at >= ${since}
    GROUP BY 1
    ORDER BY count DESC
    LIMIT 20
  `);

  const inputFormats = queryUmamiJson(`
    SELECT
      COALESCE(d.string_value, 'unknown') AS format,
      COUNT(*) AS count
    FROM website_event e
    JOIN event_data d ON d.website_event_id = e.event_id AND d.data_key = 'format'
    WHERE e.website_id = ${w}
      AND e.event_name = 'file_selected'
      AND e.created_at >= ${since}
    GROUP BY 1
    ORDER BY count DESC
    LIMIT 20
  `);

  const outputFormats = queryUmamiJson(`
    SELECT
      COALESCE(d.string_value, 'unknown') AS format,
      COUNT(*) AS count
    FROM website_event e
    JOIN event_data d ON d.website_event_id = e.event_id AND d.data_key = 'format'
    WHERE e.website_id = ${w}
      AND e.event_name = 'export_ok'
      AND e.created_at >= ${since}
    GROUP BY 1
    ORDER BY count DESC
    LIMIT 20
  `);

  const webVitals = queryUmamiJson(`
    SELECT
      e.event_name AS metric,
      COUNT(*) AS samples,
      ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY d.number_value)::numeric, 1) AS p50,
      ROUND(PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY d.number_value)::numeric, 1) AS p75
    FROM website_event e
    JOIN event_data d ON d.website_event_id = e.event_id AND d.data_key = 'value'
    WHERE e.website_id = ${w}
      AND e.event_name IN ('lcp', 'inp', 'cls')
      AND d.number_value IS NOT NULL
      AND e.created_at >= ${since}
    GROUP BY 1
    ORDER BY 1
  `);

  totals.organic_pageviews = organicByPage.reduce((sum, row) => sum + Number(row.pageviews || 0), 0);
  return {
    totals, byPage, organicByPage, countries, devices, referrers,
    failures, presets, inputFormats, outputFormats, webVitals,
  };
}

function collectNginxLogs() {
  const py = `
import glob, gzip, json, re
from collections import Counter, defaultdict

line_re = re.compile(r'^\\S+ \\S+ \\S+ \\[[^\\]]+\\] "(\\S+) (\\S+) [^"]+" (\\d{3}) \\d+ "[^"]*" "([^"]*)" [\\d.]+ (\\S+)')
bot_patterns = [
    ("Googlebot", re.compile(r"Googlebot|Google-InspectionTool|GoogleOther", re.I)),
    ("Bingbot", re.compile(r"bingbot|msnbot", re.I)),
    ("Applebot", re.compile(r"Applebot", re.I)),
    ("OAI-SearchBot/GPTBot", re.compile(r"OAI-SearchBot|GPTBot|ChatGPT-User", re.I)),
    ("PerplexityBot", re.compile(r"PerplexityBot", re.I)),
    ("ClaudeBot", re.compile(r"ClaudeBot|anthropic-ai", re.I)),
    ("AhrefsBot", re.compile(r"AhrefsBot", re.I)),
    ("SemrushBot", re.compile(r"SemrushBot", re.I)),
    ("YandexBot", re.compile(r"YandexBot", re.I)),
]

status_counts = Counter()
not_found_paths = Counter()
bot_hits = Counter()
bot_paths = defaultdict(Counter)
page_hits = Counter()
total_requests = 0

files = sorted(glob.glob("/var/log/nginx/fotoformato/access.log*"))
for path in files:
    opener = gzip.open if path.endswith(".gz") else open
    try:
        with opener(path, "rt", encoding="utf-8", errors="ignore") as f:
            for line in f:
                m = line_re.match(line)
                if not m:
                    continue
                method, req_path, status, ua, host = m.groups()
                if host not in ("fotoformato.com", "www.fotoformato.com"):
                    continue
                total_requests += 1
                clean_path = req_path.split("?", 1)[0]
                status_counts[status[0] + "xx"] += 1
                if status == "404":
                    not_found_paths[clean_path] += 1
                if status == "200" and (clean_path.endswith("/") or clean_path in ("/sitemap.xml", "/robots.txt")):
                    page_hits[clean_path] += 1
                for bot_name, pat in bot_patterns:
                    if pat.search(ua):
                        bot_hits[bot_name] += 1
                        if clean_path.endswith("/") or clean_path in ("/sitemap.xml", "/robots.txt"):
                            bot_paths[bot_name][clean_path] += 1
                        break
    except Exception:
        pass

print(json.dumps({
    "logFilesRead": len(files),
    "totalRequests": total_requests,
    "statusBuckets": dict(status_counts),
    "topDocumentHits": [{"path": k, "hits": v} for k, v in page_hits.most_common(15)],
    "top404s": [{"path": k, "hits": v} for k, v in not_found_paths.most_common(15)],
    "crawlers": {
        name: {
            "totalHits": count,
            "paths": dict(bot_paths[name].most_common(20)),
        }
        for name, count in bot_hits.most_common()
    },
}))
`.trim();

  const out = sshRun('python3 -', `${py}\n`);
  return JSON.parse(out.trim());
}

function main() {
  let umami;
  let nginx;
  try {
    umami = collectUmami(days);
    nginx = collectNginxLogs();
  } catch (err) {
    console.error(`Unable to pull live telemetry from ${VPS}: ${err.message}`);
    console.error('Make sure your SSH key can reach the VPS (check FOTOFORMATO_VPS or ~/.config/fotoformato/vps-host).');
    process.exit(1);
  }

  const snapshot = {
    capturedAt: new Date().toISOString(),
    windowDays: days,
    source: { umamiWebsiteId: WEBSITE_ID, vpsHost: VPS.replace(/^[^@]+@/, '') },
    umami,
    nginx,
  };

  console.log(`\n=== FotoFormato Live Telemetry Snapshot (last ${days} days) ===`);
  console.log(`  Captured: ${snapshot.capturedAt}`);
  console.log(
    `  Umami Totals: pageviews=${umami.totals.pageviews ?? 0}, visitors=${umami.totals.visitors ?? 0}, file_selected=${umami.totals.file_selected ?? 0}, export_ok=${umami.totals.export_ok ?? 0}, download_click=${umami.totals.download_click ?? 0}, share_click=${umami.totals.share_click ?? 0}, fails=${(umami.totals.file_fail ?? 0) + (umami.totals.export_fail ?? 0)}`,
  );
  console.log(`  Organic search pageviews (Google, Bing, DuckDuckGo, AI search…): ${umami.totals.organic_pageviews ?? 0}`);
  console.log(`  Nginx Requests (fotoformato.com): ${nginx.totalRequests} across ${nginx.logFilesRead} log file(s)`);
  const crawlerNames = Object.keys(nginx.crawlers);
  if (crawlerNames.length) {
    console.log('  Search/AI Crawlers observed:');
    for (const [name, info] of Object.entries(nginx.crawlers)) {
      console.log(`    - ${name}: ${info.totalHits} hits (${Object.keys(info.paths).join(', ') || 'assets'})`);
    }
  } else {
    console.log('  Search/AI Crawlers observed: none in current nginx logs yet.');
  }

  if (shouldWrite) {
    mkdirSync(DATA_DIR, { recursive: true });
    const outPath = join(DATA_DIR, 'telemetry-latest.json');
    writeFileSync(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    console.log(`\nSaved telemetry snapshot to ${outPath}`);
  }
}

main();
