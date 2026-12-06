#!/usr/bin/env node
/**
 * IndexNow submission for FotoFormato.
 *
 * Notifies Bing (and through the shared IndexNow network Yandex, Seznam, Naver…)
 * that the indexable URLs changed. Bing's index also feeds Copilot and ChatGPT
 * Search. Google does not use IndexNow; it reads sitemap.xml.
 *
 * The key is public by design: IndexNow verifies ownership by fetching
 * https://fotoformato.com/<key>.txt, which is served from public/.
 *
 * Usage:
 *   node scripts/indexnow.mjs            # submit every indexable URL in site/pages.js
 *   node scripts/indexnow.mjs --dry-run  # print the payload without sending it
 */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitePageDefinitions } from '../site/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'fotoformato.com';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

export function indexNowKey() {
  const file = readdirSync(join(ROOT, 'public')).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (!file) throw new Error('No IndexNow key file (public/<32 hex>.txt) found.');
  const key = readFileSync(join(ROOT, 'public', file), 'utf8').trim();
  if (`${key}.txt` !== file) throw new Error(`IndexNow key file ${file} does not contain its own key.`);
  return key;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const key = indexNowKey();
  const payload = {
    host: HOST,
    key,
    keyLocation: `${ORIGIN}/${key}.txt`,
    urlList: sitePageDefinitions.filter(({ noindex }) => !noindex).map(({ path }) => `${ORIGIN}${path}`),
  };

  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  // 200 = accepted, 202 = accepted while the key is being verified.
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow rejected the submission: HTTP ${response.status} ${await response.text()}`);
  }
  console.log(`IndexNow: submitted ${payload.urlList.length} URLs (HTTP ${response.status}).`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
