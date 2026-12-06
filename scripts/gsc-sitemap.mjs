#!/usr/bin/env node
/**
 * Resubmit https://fotoformato.com/sitemap.xml to Google Search Console.
 *
 * The google-search-console MCP stays read-only (webmasters.readonly). This
 * script uses its own token with the write scope (webmasters), stored apart
 * from the MCP's token, and the only write call it makes is the sitemap PUT.
 *
 * Google cannot be asked to index individual URLs through any API for normal
 * pages (the URL Inspection API is read-only; the Indexing API only accepts
 * JobPosting and BroadcastEvent pages). Resubmitting the sitemap is the only
 * automatable signal.
 *
 * Environment:
 *   GSC_OAUTH_CLIENT_SECRETS_FILE  OAuth "Desktop app" client JSON (default ~/.config/fotoformato/gsc-oauth.json)
 *   GSC_WRITE_TOKEN_FILE           where the write token lives (default ~/.config/fotoformato/gsc-write-token.json)
 *   GSC_SITE_URL                   Search Console property (default sc-domain:fotoformato.com)
 *
 * Usage:
 *   npm run gsc:authorize -- --write           # one-time browser consent that creates the write token
 *   node scripts/gsc-sitemap.mjs               # show Google's view of the sitemap and resubmit it
 *   node scripts/gsc-sitemap.mjs --if-stale    # resubmit only if Google's copy is outdated
 *   node scripts/gsc-sitemap.mjs --dry-run     # decide and print, never submit
 *
 * Without a write token it prints how to create one and exits 0 (1 with --strict).
 */

import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const CONFIG_DIR = join(homedir(), '.config', 'fotoformato');
const CLIENT_FILE = process.env.GSC_OAUTH_CLIENT_SECRETS_FILE || join(CONFIG_DIR, 'gsc-oauth.json');
const TOKEN_FILE = process.env.GSC_WRITE_TOKEN_FILE || join(CONFIG_DIR, 'gsc-write-token.json');
const SITE_URL = process.env.GSC_SITE_URL || 'sc-domain:fotoformato.com';
const SITEMAP_URL = 'https://fotoformato.com/sitemap.xml';
const API = 'https://www.googleapis.com/webmasters/v3';
// A sitemap Google has not read for this long is resubmitted by --if-stale.
const STALE_DAYS = 7;
// After a resubmission, wait this long before resubmitting again.
const RESUBMIT_COOLDOWN_DAYS = 2;

const args = new Set(process.argv.slice(2));
const strict = args.has('--strict');
const dryRun = args.has('--dry-run');
const ifStale = args.has('--if-stale');

function stop(message, code = strict ? 1 : 0) {
  console.warn(`[gsc-sitemap] ${message}`);
  process.exit(code);
}

function readClient() {
  if (!existsSync(CLIENT_FILE)) stop(`No OAuth client at ${CLIENT_FILE}. Set GSC_OAUTH_CLIENT_SECRETS_FILE.`, 1);
  const json = JSON.parse(readFileSync(CLIENT_FILE, 'utf8'));
  const client = json.installed ?? json.web;
  if (!client?.client_id || !client?.client_secret) stop(`${CLIENT_FILE} is not an OAuth client JSON.`, 1);
  return {
    clientId: client.client_id,
    clientSecret: client.client_secret,
    authUri: client.auth_uri || 'https://accounts.google.com/o/oauth2/auth',
    tokenUri: client.token_uri || 'https://oauth2.googleapis.com/token',
  };
}

async function accessToken() {
  if (!existsSync(TOKEN_FILE)) {
    stop(`No write token at ${TOKEN_FILE}. Run once: npm run gsc:authorize -- --write`);
  }
  const client = readClient();
  const saved = JSON.parse(readFileSync(TOKEN_FILE, 'utf8'));
  const response = await fetch(saved.token_uri || client.tokenUri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: saved.refresh_token,
      client_id: client.clientId,
      client_secret: client.clientSecret,
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.access_token) {
    stop(`Token refresh failed (HTTP ${response.status} ${body.error ?? ''}). If it says invalid_grant, the token expired or was revoked: run npm run gsc:authorize -- --write`);
  }
  return body.access_token;
}

async function api(token, method, path) {
  const response = await fetch(`${API}${path}`, { method, headers: { authorization: `Bearer ${token}` } });
  if (response.status === 404 && method === 'GET') return null;
  const text = await response.text();
  const json = text ? JSON.parse(text) : {};
  if (!response.ok) throw new Error(`${method} ${path} → HTTP ${response.status}: ${json.error?.message ?? text}`);
  return json;
}

async function liveUrlCount() {
  const response = await fetch(SITEMAP_URL);
  if (!response.ok) throw new Error(`${SITEMAP_URL} → HTTP ${response.status}`);
  return ((await response.text()).match(/<loc>/g) ?? []).length;
}

function describe(entry) {
  if (!entry) return 'not registered in Search Console';
  const submitted = entry.contents?.find((c) => c.type === 'web')?.submitted ?? '?';
  return `${submitted} URLs in Google's copy, last read ${entry.lastDownloaded ?? 'never'}, last submitted ${entry.lastSubmitted ?? 'never'}, pending ${Boolean(entry.isPending)}, errors ${entry.errors ?? 0}`;
}

const daysSince = (iso) => (iso ? (Date.now() - Date.parse(iso)) / 86_400_000 : Infinity);

function staleReason(entry, liveCount) {
  if (!entry) return 'the sitemap is not registered';
  const googleCount = Number(entry.contents?.find((c) => c.type === 'web')?.submitted ?? 0);
  if (googleCount !== liveCount) return `Google's copy has ${googleCount} URLs and the live sitemap ${liveCount}`;
  if (daysSince(entry.lastDownloaded) > STALE_DAYS) return `Google has not read it for more than ${STALE_DAYS} days`;
  return null;
}

async function main() {
  const token = await accessToken();
  const sitePath = `/sites/${encodeURIComponent(SITE_URL)}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`;
  const [entry, liveCount] = await Promise.all([api(token, 'GET', sitePath), liveUrlCount()]);
  console.log(`Live ${SITEMAP_URL}: ${liveCount} URLs`);
  console.log(`Search Console: ${describe(entry)}`);

  if (ifStale) {
    const reason = staleReason(entry, liveCount);
    if (!reason) {
      console.log('Up to date: not resubmitting.');
      return;
    }
    if (entry?.isPending && daysSince(entry.lastSubmitted) < RESUBMIT_COOLDOWN_DAYS) {
      console.log(`Outdated (${reason}), but it was resubmitted ${entry.lastSubmitted} and Google has not processed it yet: not resubmitting.`);
      return;
    }
    console.log(`Outdated: ${reason}.`);
  }

  if (dryRun) {
    console.log('--dry-run: not submitting.');
    return;
  }
  await api(token, 'PUT', sitePath);
  const after = await api(token, 'GET', sitePath);
  console.log(`Resubmitted. Search Console now: ${describe(after)}`);
}

main().catch((error) => {
  console.error(`[gsc-sitemap] ${error.message}`);
  process.exit(1);
});
