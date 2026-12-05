#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { resolve, relative } from 'node:path';

const dryRun = process.argv.includes('--dry-run');

function run(cmd, args, { cwd, allowFail = false } = {}) {
  try {
    return execFileSync(cmd, args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    if (allowFail) return null;
    throw error;
  }
}

function safeRealpath(target) {
  try {
    return realpathSync(target);
  } catch {
    return resolve(target);
  }
}

function overlaps(a, b) {
  const relAB = relative(a, b);
  const relBA = relative(b, a);
  return (
    relAB === '' ||
    (!relAB.startsWith('..') && !relAB.startsWith('/')) ||
    (!relBA.startsWith('..') && !relBA.startsWith('/'))
  );
}

function parseWorktrees(porcelain) {
  const items = [];
  let current = null;
  for (const line of porcelain.split('\n')) {
    if (!line.trim()) {
      if (current) items.push(current);
      current = null;
      continue;
    }
    const space = line.indexOf(' ');
    const key = space === -1 ? line : line.slice(0, space);
    const value = space === -1 ? '' : line.slice(space + 1);
    if (key === 'worktree') {
      if (current) items.push(current);
      current = { path: value, head: '', branch: null, locked: false, prunable: false };
    } else if (current) {
      if (key === 'HEAD') current.head = value;
      else if (key === 'branch') current.branch = value.replace(/^refs\/heads\//, '');
      else if (key === 'locked') current.locked = true;
      else if (key === 'prunable') current.prunable = true;
    }
  }
  if (current) items.push(current);
  return items;
}

function loadPrState(cwd) {
  const openBranches = new Set();
  const mergedHeadOidsByBranch = new Map();

  const openJson = run('gh', ['pr', 'list', '--state', 'open', '--limit', '100', '--json', 'headRefName'], {
    cwd,
    allowFail: true,
  });
  if (openJson) {
    for (const pr of JSON.parse(openJson)) {
      if (pr.headRefName) openBranches.add(pr.headRefName);
    }
  }

  const mergedJson = run(
    'gh',
    ['pr', 'list', '--state', 'merged', '--limit', '100', '--json', 'headRefName,headRefOid,number'],
    { cwd, allowFail: true },
  );
  if (mergedJson) {
    for (const pr of JSON.parse(mergedJson)) {
      if (!pr.headRefName || !pr.headRefOid) continue;
      if (!mergedHeadOidsByBranch.has(pr.headRefName)) {
        mergedHeadOidsByBranch.set(pr.headRefName, new Map());
      }
      mergedHeadOidsByBranch.get(pr.headRefName).set(pr.headRefOid, pr.number);
    }
  }

  return { openBranches, mergedHeadOidsByBranch };
}

function isAncestor(cwd, commit, targetRef) {
  return run('git', ['merge-base', '--is-ancestor', commit, targetRef], { cwd, allowFail: true }) !== null;
}

function main() {
  const cwd = safeRealpath(process.cwd());
  const porcelain = run('git', ['worktree', 'list', '--porcelain'], { cwd });
  const worktrees = parseWorktrees(porcelain);

  if (worktrees.length <= 1) {
    console.log('No secondary worktrees found.');
    return;
  }

  const primaryPath = safeRealpath(worktrees[0].path);

  // Best-effort fetch so origin/main reflects recently merged PRs.
  run('git', ['fetch', 'origin', '--prune'], { cwd: primaryPath, allowFail: true });

  const hasOriginMain =
    run('git', ['rev-parse', '--verify', 'refs/remotes/origin/main'], { cwd: primaryPath, allowFail: true }) !== null;
  const baseRef = hasOriginMain ? 'origin/main' : 'main';

  const { openBranches, mergedHeadOidsByBranch } = loadPrState(primaryPath);

  let removed = 0;
  let kept = 0;

  for (const wt of worktrees.slice(1)) {
    const wtPath = safeRealpath(wt.path);
    const label = `${wt.path} [${wt.branch ?? 'detached'} @ ${wt.head.slice(0, 7)}]`;

    if (wt.branch === 'main') {
      console.log(`KEEP (main branch): ${label}`);
      kept++;
      continue;
    }

    if (overlaps(cwd, wtPath)) {
      console.log(`KEEP (current worktree): ${label}`);
      kept++;
      continue;
    }

    if (wt.locked) {
      console.log(`KEEP (locked): ${label}`);
      kept++;
      continue;
    }

    if (!existsSync(wt.path)) {
      console.log(`${dryRun ? 'WOULD PRUNE' : 'PRUNING'} (missing directory): ${label}`);
      continue;
    }

    if (wt.branch && openBranches.has(wt.branch)) {
      console.log(`KEEP (open PR): ${label}`);
      kept++;
      continue;
    }

    let mergeReason = null;
    if (wt.head && isAncestor(primaryPath, wt.head, baseRef)) {
      mergeReason = `ancestor of ${baseRef}`;
    } else if (wt.branch && wt.head && mergedHeadOidsByBranch.get(wt.branch)?.has(wt.head)) {
      const prNum = mergedHeadOidsByBranch.get(wt.branch).get(wt.head);
      mergeReason = `merged PR #${prNum}`;
    }

    if (!mergeReason) {
      console.log(`KEEP (unmerged): ${label}`);
      kept++;
      continue;
    }

    let status = run('git', ['-C', wt.path, 'status', '--porcelain'], { allowFail: true });
    if (status === null) {
      if (dryRun) {
        console.log(`WOULD REPAIR & CHECK (${mergeReason}, stale gitfile): ${label}`);
        continue;
      }
      run('git', ['worktree', 'repair', wt.path], { cwd: primaryPath, allowFail: true });
      status = run('git', ['-C', wt.path, 'status', '--porcelain'], { allowFail: true });
      if (status === null) {
        console.log(`KEEP (unreadable git status): ${label}`);
        kept++;
        continue;
      }
    }

    if (status.length > 0) {
      console.log(`KEEP (dirty working tree): ${label}`);
      kept++;
      continue;
    }

    if (dryRun) {
      console.log(`WOULD REMOVE (${mergeReason}): ${label}`);
      removed++;
      continue;
    }

    run('git', ['worktree', 'remove', wt.path], { cwd: primaryPath });
    if (wt.branch) {
      run('git', ['branch', '-D', wt.branch], { cwd: primaryPath, allowFail: true });
    }
    console.log(`REMOVED (${mergeReason}): ${label}`);
    removed++;
  }

  if (!dryRun) {
    run('git', ['worktree', 'prune'], { cwd: primaryPath, allowFail: true });
  }

  console.log(
    dryRun
      ? `Dry run complete: ${removed} removable, ${kept} kept.`
      : `Cleanup complete: ${removed} removed, ${kept} kept.`,
  );
}

main();
