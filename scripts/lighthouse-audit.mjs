#!/usr/bin/env node
/**
 * Lighthouse lab audit for FotoFormato (mobile, simulated slow 4G).
 *
 * Lab data complements the field Web Vitals that Umami collects
 * (docs/data/telemetry-latest.json): it does not depend on traffic, so it is
 * useful while real visits are below the noise thresholds.
 *
 * Runs Lighthouse on every indexable route of site/pages.js with the Chromium
 * that Playwright already installs (`npx playwright install chromium`).
 *
 * Usage:
 *   node scripts/lighthouse-audit.mjs                        # production, all indexable routes
 *   node scripts/lighthouse-audit.mjs --local                # `vite preview` of dist/ (run `npm run build` first)
 *   node scripts/lighthouse-audit.mjs --routes /,/foto-carnet/
 *   node scripts/lighthouse-audit.mjs --write                # also save docs/data/lighthouse-latest.json
 *
 * Production URLs get `?notrack` so the audit never counts as a visit in Umami.
 */

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs', 'data', 'lighthouse-latest.json');
const PRODUCTION = 'https://fotoformato.com';
const PREVIEW_PORT = 4179;
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const METRICS = {
  fcp: 'first-contentful-paint',
  lcp: 'largest-contentful-paint',
  tbt: 'total-blocking-time',
  cls: 'cumulative-layout-shift',
  si: 'speed-index',
};

const argv = process.argv.slice(2);
const args = new Set(argv);
const write = args.has('--write');
const local = args.has('--local');
const routesIdx = argv.indexOf('--routes');
const routes = routesIdx >= 0
  ? argv[routesIdx + 1].split(',').map((r) => r.trim()).filter(Boolean)
  : sitePageDefinitions.filter((page) => !page.noindex).map((page) => page.path);

async function startPreview() {
  const vite = join(ROOT, 'node_modules', '.bin', 'vite');
  const child = spawn(vite, ['preview', '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: ROOT,
    stdio: 'ignore',
  });
  const base = `http://127.0.0.1:${PREVIEW_PORT}`;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base)).ok) return { base, stop: () => child.kill() };
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  child.kill();
  throw new Error('vite preview did not start (did you run `npm run build`?)');
}

function failedAudits(lhr, categoryId) {
  return lhr.categories[categoryId].auditRefs
    .filter((ref) => ref.weight > 0)
    .map((ref) => lhr.audits[ref.id])
    .filter((audit) => audit.score !== null && audit.score < 1 && audit.scoreDisplayMode !== 'manual')
    .map((audit) => audit.id);
}

function summarize(route, lhr) {
  const scores = Object.fromEntries(CATEGORIES.map((id) => [id, Math.round((lhr.categories[id].score ?? 0) * 100)]));
  const metrics = Object.fromEntries(Object.entries(METRICS).map(([key, id]) => {
    const value = lhr.audits[id].numericValue ?? 0;
    return [key, key === 'cls' ? Number(value.toFixed(3)) : Math.round(value)];
  }));
  return {
    route,
    scores,
    metrics,
    transferKb: Math.round((lhr.audits['total-byte-weight']?.numericValue ?? 0) / 1024),
    failed: {
      seo: failedAudits(lhr, 'seo'),
      accessibility: failedAudits(lhr, 'accessibility'),
      'best-practices': failedAudits(lhr, 'best-practices'),
    },
    runWarnings: lhr.runWarnings ?? [],
  };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 1000) / 1000;
}

async function main() {
  const preview = local ? await startPreview() : null;
  const base = preview?.base ?? PRODUCTION;
  const chrome = await chromeLauncher.launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
  });

  const results = [];
  let lighthouseVersion = '';
  try {
    for (const route of routes) {
      const url = `${base}${route}${local ? '' : '?notrack'}`;
      const runner = await lighthouse(url, {
        port: chrome.port,
        logLevel: 'error',
        output: 'json',
        onlyCategories: CATEGORIES,
      });
      if (!runner?.lhr) throw new Error(`Lighthouse returned no result for ${url}`);
      lighthouseVersion = runner.lhr.lighthouseVersion;
      const row = summarize(route, runner.lhr);
      results.push(row);
      const s = row.scores;
      console.log(`${route.padEnd(34)} perf ${s.performance} · a11y ${s.accessibility} · bp ${s['best-practices']} · seo ${s.seo} · LCP ${row.metrics.lcp} ms · TBT ${row.metrics.tbt} ms · CLS ${row.metrics.cls}`);
    }
  } finally {
    await chrome.kill();
    preview?.stop();
  }

  const summary = {
    routes: results.length,
    median: {
      ...Object.fromEntries(CATEGORIES.map((id) => [id, median(results.map((r) => r.scores[id]))])),
      ...Object.fromEntries(Object.keys(METRICS).map((key) => [key, median(results.map((r) => r.metrics[key]))])),
    },
    worstPerformance: [...results].sort((a, b) => a.scores.performance - b.scores.performance).slice(0, 3).map((r) => r.route),
  };
  console.log(`\nMedian: perf ${summary.median.performance} · a11y ${summary.median.accessibility} · bp ${summary.median['best-practices']} · seo ${summary.median.seo} · LCP ${summary.median.lcp} ms · TBT ${summary.median.tbt} ms · CLS ${summary.median.cls}`);

  if (write) {
    const snapshot = {
      capturedAt: new Date().toISOString(),
      target: local ? 'local (vite preview of dist/)' : PRODUCTION,
      lighthouseVersion,
      formFactor: 'mobile (Lighthouse default: Moto G Power, simulated slow 4G, 4x CPU slowdown)',
      summary,
      results,
    };
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    console.log(`Saved ${OUT}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
