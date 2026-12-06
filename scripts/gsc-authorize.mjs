#!/usr/bin/env node
/**
 * One-time Google OAuth consent for the Search Console tokens FotoFormato uses.
 *
 *   --write     scope webmasters, for scripts/gsc-sitemap.mjs
 *               → ~/.config/fotoformato/gsc-write-token.json (GSC_WRITE_TOKEN_FILE)
 *   --readonly  scope webmasters.readonly, for the google-search-console MCP and
 *               scripts/gsc-snapshot.mjs, in the MCP's own token format
 *               → ~/.config/mcp-gsc/token.json (GSC_TOKEN_FILE)
 *
 * The MCP's own `reauthenticate` tool needs to open a browser from the MCP
 * process, which fails when that process has no display. This script prints the
 * consent URL (and tries xdg-open), then waits up to 15 minutes for Google to
 * redirect back to a loopback server on 127.0.0.1. When the browser is on
 * another computer, that redirect fails there: copy the address it ends on
 * (http://127.0.0.1:<port>/?state=…&code=…) and `curl` it on this computer.
 * PKCE protects the exchange: the code is useless without this process.
 * Token files are written with mode 600; an existing file is only replaced once
 * the new token has been obtained.
 *
 * Client: OAuth "Desktop app" JSON at GSC_OAUTH_CLIENT_SECRETS_FILE
 * (default ~/.config/fotoformato/gsc-oauth.json). The OAuth app must be
 * published ("In production"): in "Testing", refresh tokens expire after 7 days.
 *
 * Usage:
 *   npm run gsc:authorize -- --write
 *   npm run gsc:authorize -- --readonly
 */

import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const CONFIG_DIR = join(homedir(), '.config', 'fotoformato');
const CLIENT_FILE = process.env.GSC_OAUTH_CLIENT_SECRETS_FILE || join(CONFIG_DIR, 'gsc-oauth.json');
const MODES = {
  write: {
    scope: 'https://www.googleapis.com/auth/webmasters',
    file: process.env.GSC_WRITE_TOKEN_FILE || join(CONFIG_DIR, 'gsc-write-token.json'),
  },
  readonly: {
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    file: process.env.GSC_TOKEN_FILE || join(homedir(), '.config', 'mcp-gsc', 'token.json'),
  },
};

const args = new Set(process.argv.slice(2));
const modeName = args.has('--write') ? 'write' : args.has('--readonly') ? 'readonly' : null;
if (!modeName) {
  console.error('Usage: npm run gsc:authorize -- --write | --readonly');
  process.exit(1);
}
const mode = MODES[modeName];

export function readClient() {
  if (!existsSync(CLIENT_FILE)) throw new Error(`No OAuth client at ${CLIENT_FILE}. Set GSC_OAUTH_CLIENT_SECRETS_FILE.`);
  const json = JSON.parse(readFileSync(CLIENT_FILE, 'utf8'));
  const client = json.installed ?? json.web;
  if (!client?.client_id || !client?.client_secret) throw new Error(`${CLIENT_FILE} is not an OAuth client JSON.`);
  return {
    clientId: client.client_id,
    clientSecret: client.client_secret,
    authUri: client.auth_uri || 'https://accounts.google.com/o/oauth2/auth',
    tokenUri: client.token_uri || 'https://oauth2.googleapis.com/token',
  };
}

const base64url = (buffer) => buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function main() {
  const client = readClient();
  const verifier = base64url(randomBytes(48));
  const challenge = base64url(createHash('sha256').update(verifier).digest());
  const state = base64url(randomBytes(16));

  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const redirectUri = `http://127.0.0.1:${server.address().port}/`;

  const url = new URL(client.authUri);
  url.search = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: mode.scope,
    access_type: 'offline',
    prompt: 'consent',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString();

  console.log(`[${modeName}] Open this URL in a browser on this computer, sign in with the Search Console owner account and accept:\n`);
  console.log(`  ${url}\n`);
  console.log('If the browser runs on another computer, Google redirects it to 127.0.0.1 and the page fails to load:');
  console.log(`copy the full address it ends on and, on this computer, run: curl '<that address>'`);
  console.log('Waiting up to 15 minutes for the answer…');
  try {
    spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url.toString()], { stdio: 'ignore', detached: true })
      .on('error', () => {})
      .unref();
  } catch {
    // no browser opener: the printed URL is enough
  }

  const code = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('No answer from the browser in 15 minutes.')), 15 * 60 * 1000);
    server.on('request', (req, res) => {
      const params = new URL(req.url, redirectUri).searchParams;
      if (!params.has('code') && !params.has('error')) {
        res.writeHead(404).end();
        return;
      }
      const ok = params.get('state') === state && params.has('code');
      res.writeHead(ok ? 200 : 400, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(ok ? 'FotoFormato: autorización recibida. Puedes cerrar esta pestaña.' : `Error: ${params.get('error') ?? 'state mismatch'}`);
      clearTimeout(timer);
      if (ok) resolve(params.get('code'));
      else reject(new Error(`Authorization failed: ${params.get('error') ?? 'state mismatch'}`));
    });
  }).finally(() => server.close());

  const response = await fetch(client.tokenUri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      code_verifier: verifier,
      redirect_uri: redirectUri,
      client_id: client.clientId,
      client_secret: client.clientSecret,
    }),
  });
  const token = await response.json();
  if (!response.ok || !token.refresh_token) {
    throw new Error(`Token exchange failed (HTTP ${response.status}): ${token.error ?? ''} ${token.error_description ?? 'no refresh_token returned'}`);
  }
  const granted = String(token.scope ?? '').split(' ');
  if (!granted.includes(mode.scope)) {
    throw new Error(`Google granted "${token.scope}" instead of ${mode.scope}. Tick the Search Console permission on the consent screen.`);
  }

  const expiry = new Date(Date.now() + Number(token.expires_in ?? 3600) * 1000).toISOString();
  const content = modeName === 'readonly'
    // google-auth `Credentials.to_json()` format, which the MCP loads.
    ? {
        token: token.access_token,
        refresh_token: token.refresh_token,
        token_uri: client.tokenUri,
        client_id: client.clientId,
        client_secret: client.clientSecret,
        scopes: [mode.scope],
        universe_domain: 'googleapis.com',
        account: '',
        expiry,
      }
    : {
        refresh_token: token.refresh_token,
        scope: mode.scope,
        token_uri: client.tokenUri,
        created: new Date().toISOString(),
      };
  mkdirSync(dirname(mode.file), { recursive: true });
  writeFileSync(mode.file, `${JSON.stringify(content, null, 2)}\n`, { mode: 0o600 });
  console.log(`Saved ${modeName} token to ${mode.file} (mode 600).`);
}

main().catch((error) => {
  console.error(`[gsc-authorize] ${error.message}`);
  process.exit(1);
});
