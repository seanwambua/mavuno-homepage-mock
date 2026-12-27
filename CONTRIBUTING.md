# Contributing

This repo is a **static** demo (no build step): `homepage-concept.html` is the MyMavuno phone mock, `homepage-compare.html` shows it in three iframes, `index.html` redirects, and `privacy.html` is the privacy notice. GitHub Pages serves the files from `main` as they are.

## Local checks

Requires Node 20+ (CI uses Node 22).

```bash
npm install                      # once (uses package-lock.json)
npx playwright install chromium  # once: downloads the headless browser for the smoke test
npm test                         # static checks, then the browser smoke test
```

Individual suites:

```bash
npm run test:static   # node scripts/ci/validate.mjs — no browser, ~1s
npm run test:smoke    # node scripts/ci/smoke.mjs — Playwright chromium, ~20s
```

If Playwright's own Chromium cannot be downloaded, point the smoke test at any local Chrome/Chromium:

```bash
CHROMIUM_PATH=/path/to/chrome npm run test:smoke
```

(`npm test` works on Windows git-bash too, as long as `node`/`npm` on PATH are a real Node install, not a shim.)

## What runs

| File | What it does |
| --- | --- |
| `scripts/ci/validate.mjs` | Pure Node static checks: inline `<script>` syntax (`node --check` per block), duplicate `id`s per HTML file, required/forbidden contract selectors, `localStorage`/`sessionStorage` ↔ `privacy.html` parity, personal-data hygiene in published files, relative link check. One `PASS`/`FAIL` line per check. |
| `scripts/ci/smoke.mjs` | Serves the repo on `127.0.0.1` and drives `homepage-concept.html` in headless Chromium: loader, bottom nav, Inbox (rows, chips, FAB, badge, thread, action sheet, new-message sheet), Reflection (tabs, version picker, no Offline Bible card), Connect → group page (header, tabs, composer, send), Getting-started tour, dark theme. Any `console.error`/`pageerror` fails the run; a failing phase writes a screenshot + `.log` to `test-results/`. |
| `scripts/ci/contract.json` | The maintained contract list. |
| `.github/workflows/ci.yml` | Runs both suites on every push to `main`, every pull request, and manually. Uploads `test-results/` on failure. |
| `.github/workflows/pages-check.yml` | After a successful CI run on `main`, fetches the live GitHub Pages `homepage-concept.html` and fails if the app marker (`id="inboxFab"`) is missing (skips if the site is not published yet, 404). |

## The contract list

`scripts/ci/contract.json` is the single place that declares what the app must keep:

- **`required`** — selectors that must exist in the served HTML (e.g. `#inboxFab`, `#inboxActSheet`, `.rfl-tab`, `.ib-chat`). Class selectors are matched against every `class="…"` in the HTML and in inline script templates; ids against the static markup.
- **`forbidden`** — retired ids, classes and identifiers (e.g. `inboxFilters`, `hero-stars`, `grp-cover`) that must not come back.
- **`storageKeyExpansions`** — how dynamic storage-key prefixes (`'mavuno-tour-' + name`) are expanded for the privacy parity check.
- **`storageAllowlist`** — keys `privacy.html` may list without the page writing them (read-only keys such as `mavuno-yvp-key`).
- **`hygiene.allow`** — literal substrings allowed in published files (the public repo owner URL in `README.md`).
- **`smoke.ignoreConsole`** — exact substrings of console messages the smoke test may ignore (keep empty unless a message is genuinely benign and documented).

**When you intentionally add or retire an id/class**, update `contract.json` in the same commit. Never "fix" the checks by deleting entries you did not intend to change.

## CI is a merge gate

A red CI run **blocks merge**: any failed static check or smoke phase, any console/page error, or a missing marker on the published page is a failure. Do not bypass it — fix the page or update the contract deliberately. `test-results/` (screenshots, logs) is uploaded on failure and is git-ignored.
