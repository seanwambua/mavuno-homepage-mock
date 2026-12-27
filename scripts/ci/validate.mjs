#!/usr/bin/env node
// Static CI checks for the MyMavuno homepage demo.
// Pure Node (>= 20), no dependencies, no browser. Exits non-zero on any failure.
// Run with: npm run test:static   (or: node scripts/ci/validate.mjs)

import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONTRACT = JSON.parse(readFileSync(path.join(ROOT, 'scripts/ci/contract.json'), 'utf8'));

const CONCEPT = 'homepage-concept.html';
const PAGES = ['index.html', 'homepage-compare.html', 'privacy.html', CONCEPT];
const SCRIPT_FILES = ['homepage-concept.html', 'homepage-compare.html', 'index.html'];

const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

class CheckFailure extends Error {}

function stripCode(html) {
  // Remove comments, <script> bodies and <style> bodies so HTML-only checks see markup only.
  return html
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => m.replace(/[^\n]/g, ' '));
}

/* ------------------------------------------------------------------ */
/* 1. Inline JS syntax                                                 */
/* ------------------------------------------------------------------ */
function checkJsSyntax() {
  const dir = mkdtempSync(path.join(tmpdir(), 'mavuno-ci-'));
  let blocks = 0;
  const errors = [];
  try {
    for (const file of SCRIPT_FILES) {
      const html = read(file);
      const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
      let m;
      let index = 0;
      while ((m = re.exec(html))) {
        index += 1;
        const attrs = m[1] || '';
        if (/\bsrc\s*=/.test(attrs)) continue; // external script: nothing inline to check
        const code = m[2];
        if (!code.trim()) continue;
        blocks += 1;
        const startLine = lineOf(html, m.index);
        const out = path.join(dir, `${file.replace(/[^\w.-]/g, '_')}.block${index}.js`);
        writeFileSync(out, code, 'utf8');
        const res = spawnSync(process.execPath, ['--check', out], { encoding: 'utf8' });
        if (res.status !== 0) {
          const detail = String(res.stderr || res.stdout || '').trim().split('\n').slice(0, 8).join('\n');
          errors.push(`${file}: inline <script> block #${index} (starts at line ${startLine}) failed node --check\n${detail}`);
        }
      }
      if (index === 0) errors.push(`${file}: no inline <script> block found (expected at least one)`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  if (errors.length) throw new CheckFailure(errors.join('\n'));
  return `${blocks} inline script blocks parsed across ${SCRIPT_FILES.length} files`;
}

/* ------------------------------------------------------------------ */
/* 2. Duplicate ids within one HTML file                               */
/* ------------------------------------------------------------------ */
function checkDuplicateIds() {
  const errors = [];
  let total = 0;
  for (const file of PAGES) {
    const html = stripCode(read(file));
    const seen = new Map();
    for (const m of html.matchAll(/\bid\s*=\s*(["'])([^"']+)\1/g)) {
      const id = m[2];
      total += 1;
      if (!seen.has(id)) seen.set(id, []);
      seen.get(id).push(lineOf(html, m.index));
    }
    for (const [id, lines] of seen) {
      if (lines.length > 1) errors.push(`${file}: duplicate id="${id}" (${lines.length}× at lines ${lines.join(', ')})`);
    }
  }
  if (errors.length) throw new CheckFailure(errors.join('\n'));
  return `${total} ids unique across ${PAGES.length} files`;
}

/* ------------------------------------------------------------------ */
/* 3. Required / forbidden contract selectors                          */
/* ------------------------------------------------------------------ */
function classTokens(text) {
  const tokens = new Set();
  for (const m of text.matchAll(/class(?:Name)?\s*=\s*["'`]?([A-Za-z0-9_ -]*)/g)) {
    for (const t of m[1].split(/\s+/)) if (t) tokens.add(t);
  }
  return tokens;
}

function checkContract() {
  const html = read(CONCEPT);
  const markup = stripCode(html);
  const ids = new Set([...stripCode(PAGES.map((f) => read(f)).join('\n')).matchAll(/\bid\s*=\s*(["'])([^"']+)\1/g)].map((m) => m[2]));
  const classes = classTokens(PAGES.map((f) => read(f)).join('\n'));

  const missing = [];
  for (const sel of CONTRACT.required || []) {
    const parts = sel.trim().split(/\s+/);
    for (const part of parts) {
      const idMatch = part.match(/^#([\w-]+)$/);
      if (idMatch) {
        if (!ids.has(idMatch[1])) missing.push(`${sel} (no id="${idMatch[1]}" in ${CONCEPT})`);
        continue;
      }
      const classMatches = part.match(/\.([\w-]+)/g) || [];
      if (!classMatches.length) {
        missing.push(`${sel} (unsupported selector part "${part}")`);
        continue;
      }
      for (const cm of classMatches) {
        const cls = cm.slice(1);
        if (!classes.has(cls)) missing.push(`${sel} (class "${cls}" not used in any served HTML file)`);
      }
    }
  }

  const forbiddenFound = [];
  for (const token of CONTRACT.forbidden || []) {
    const bare = token.replace(/^[#.]/, '');
    const esc = bare.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![\\w-])${esc}(?![\\w-])`, 'g');
    for (const file of PAGES) {
      const text = read(file);
      const hit = re.exec(text);
      if (hit) forbiddenFound.push(`retired "${token}" still present in ${file}:${lineOf(text, hit.index)}`);
    }
  }

  const problems = [...missing.map((m) => `missing required selector ${m}`), ...forbiddenFound];
  if (problems.length) throw new CheckFailure(problems.join('\n'));
  return `${(CONTRACT.required || []).length} required present, ${(CONTRACT.forbidden || []).length} forbidden absent`;
}

/* ------------------------------------------------------------------ */
/* 4. Privacy / storage parity                                         */
/* ------------------------------------------------------------------ */
function extractStorageKeys(file) {
  const src = read(file);
  const consts = new Map();
  for (const m of src.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(['"])([^'"]+)\2/g)) consts.set(m[1], m[3]);
  const keyLiterals = new Set([...src.matchAll(/\bkey\s*:\s*(['"])([^'"]+)\1/g)].map((m) => m[2]));
  const found = [];
  const unresolved = [];
  const re = /\b(localStorage|sessionStorage)\s*\.\s*(getItem|setItem|removeItem)\s*\(\s*([^,)]+)/g;
  for (const m of src.matchAll(re)) {
    const [full, store, op, rawArg] = m;
    const arg = rawArg.trim();
    const at = `${file}:${lineOf(src, m.index)}`;
    let keys = [];
    let lit = arg.match(/^(['"`])([^'"`]+)\1$/);
    if (lit) keys = [lit[2]];
    else if (/^[A-Za-z_$][\w$]*$/.test(arg) && consts.has(arg)) keys = [consts.get(arg)];
    else if (/^[A-Za-z_$][\w$]*\.key$/.test(arg)) keys = [...keyLiterals];
    else {
      const cat = arg.match(/^(['"`])([^'"`]+)\1\s*\+/);
      const exp = cat && (CONTRACT.storageKeyExpansions || {})[cat[2]];
      if (exp) keys = exp.map((s) => cat[2] + s);
      else unresolved.push(`${at}: cannot resolve storage key expression "${arg}" in ${full.slice(0, 60)}`);
    }
    for (const key of keys) found.push({ key, store, op, at });
  }
  return { found, unresolved };
}

function privacyStorageKeys() {
  const html = read('privacy.html');
  const section = html.match(/<h2>\s*What is stored on your device\s*<\/h2>([\s\S]*?)<h2>/i);
  if (!section) throw new CheckFailure('privacy.html: could not find the "What is stored on your device" section');
  const keys = new Set();
  for (const m of section[1].matchAll(/<code>([^<]+)<\/code>/g)) {
    const k = m[1].trim();
    if (/^(?:mymavuno|mavuno)-[a-z0-9-]+$/.test(k)) keys.add(k);
  }
  return keys;
}

function checkStorageParity() {
  const codeKeys = new Map();
  const unresolved = [];
  for (const file of SCRIPT_FILES) {
    const { found, unresolved: u } = extractStorageKeys(file);
    unresolved.push(...u);
    for (const f of found) {
      if (!codeKeys.has(f.key)) codeKeys.set(f.key, { ops: new Set(), where: [] });
      const entry = codeKeys.get(f.key);
      entry.ops.add(f.op);
      entry.where.push(f.at);
    }
  }
  if (unresolved.length) throw new CheckFailure(unresolved.join('\n'));

  const listed = privacyStorageKeys();
  const allow = new Set(CONTRACT.storageAllowlist || []);
  const problems = [];
  for (const [key, info] of codeKeys) {
    if (!listed.has(key)) problems.push(`storage key "${key}" used in ${info.where[0]} is not listed in privacy.html`);
  }
  for (const key of listed) {
    if (!codeKeys.has(key) && !allow.has(key)) {
      problems.push(`privacy.html lists "${key}" but no page script reads or writes it (add to storageAllowlist in contract.json if intentional)`);
    }
  }
  if (problems.length) throw new CheckFailure(problems.join('\n'));
  return `${codeKeys.size} keys in code, ${listed.size} listed in privacy.html`;
}

/* ------------------------------------------------------------------ */
/* 5. Public-repo hygiene (personal data)                              */
/* ------------------------------------------------------------------ */
const HYGIENE_PATTERNS = [
  { name: 'email address', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g },
  { name: 'phone number', re: /(?:\+?254[\s-]?\d[\d\s-]{7,}|\b0[17]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b)/g },
  { name: 'token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b|\bsk-[A-Za-z0-9_-]{20,}\b|\bAKIA[0-9A-Z]{16}\b/g },
];

function publishedFiles() {
  const files = [];
  for (const name of readdirSync(ROOT)) {
    if (/\.(html|md)$/i.test(name)) files.push(name);
  }
  const docs = path.join(ROOT, 'docs');
  if (existsSync(docs) && statSync(docs).isDirectory()) {
    for (const name of readdirSync(docs)) if (/\.md$/i.test(name)) files.push(`docs/${name}`);
  }
  return files.sort();
}

function checkHygiene() {
  const allow = (CONTRACT.hygiene && CONTRACT.hygiene.allow) || [];
  const problems = [];
  let scanned = 0;
  for (const file of publishedFiles()) {
    const text = read(file);
    scanned += 1;
    for (const { name, re } of HYGIENE_PATTERNS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text))) {
        const line = lineOf(text, m.index);
        const lineText = text.split('\n')[line - 1] || '';
        if (allow.some((a) => lineText.includes(a) || m[0].includes(a))) continue;
        problems.push(`${file}:${line}: personal data pattern (${name}) "${m[0].slice(0, 40)}"`);
      }
    }
  }
  if (problems.length) throw new CheckFailure(problems.join('\n'));
  return `${scanned} published files clean`;
}

/* ------------------------------------------------------------------ */
/* 6. Relative link check                                              */
/* ------------------------------------------------------------------ */
function checkLinks() {
  const problems = [];
  let checked = 0;
  for (const file of PAGES) {
    const text = read(file);
    for (const m of text.matchAll(/\b(?:href|src)\s*=\s*(["'])([^"']+)\1/g)) {
      const raw = m[2].replace(/&amp;/g, '&').trim();
      if (!raw || raw.startsWith('#')) continue;
      if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('//')) continue; // external / data / about:
      const clean = raw.split('#')[0].split('?')[0];
      if (!clean) continue;
      checked += 1;
      const target = clean.startsWith('/') ? path.join(ROOT, clean) : path.join(ROOT, clean.replace(/^\.\//, ''));
      if (!existsSync(target) || !statSync(target).isFile()) {
        problems.push(`${file}:${lineOf(text, m.index)}: link "${raw}" points at missing file "${path.relative(ROOT, target).replace(/\\/g, '/')}"`);
      }
    }
  }
  if (problems.length) throw new CheckFailure(problems.join('\n'));
  return `${checked} relative links resolve`;
}

/* ------------------------------------------------------------------ */
/* runner                                                              */
/* ------------------------------------------------------------------ */
const checks = [
  ['js-syntax', checkJsSyntax],
  ['duplicate-ids', checkDuplicateIds],
  ['contract-selectors', checkContract],
  ['storage-privacy-parity', checkStorageParity],
  ['hygiene-personal-data', checkHygiene],
  ['relative-links', checkLinks],
];

let failed = 0;
for (const [name, fn] of checks) {
  try {
    const detail = fn();
    console.log(`PASS  ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failed += 1;
    const msg = err instanceof CheckFailure ? err.message : (err && err.stack) || String(err);
    console.error(`FAIL  ${name}\n${msg.split('\n').map((l) => `      ${l}`).join('\n')}`);
  }
}

if (failed) {
  console.error(`\n${failed} of ${checks.length} static checks failed.`);
  process.exit(1);
}
console.log(`\nAll ${checks.length} static checks passed.`);
