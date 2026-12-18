# MyMavuno — Mobile Homepage Concept & Layout Comparison

A static, self-contained HTML/CSS/JS mock of the **MyMavuno** member home screen (Mavuno Church) with a side-by-side layout comparison page (three page-order variants). No build step; only external requests are the Poppins webfont (Google Fonts) and YouTube thumbnails.

- **Live (single link):** https://seanwambua.github.io/mavuno-homepage-mock/
- **Comparison page:** https://seanwambua.github.io/mavuno-homepage-mock/homepage-compare.html
- **Single view (one version, no compare chrome):** `homepage-concept.html?layout=1|2|3&nw=1` — also linked from the comparison page's top bar
- **Privacy & DPA notice:** https://seanwambua.github.io/mavuno-homepage-mock/privacy.html
- **Repo:** https://github.com/seanwambua/mavuno-homepage-mock

## Pages

| File | What it is |
| --- | --- |
| `homepage-compare.html` | Versions 1, 2 and 3 side by side. Each version is an iframe of `homepage-concept.html` with `?layout=`, framed in a 372 × 760 phone outline. |
| `homepage-concept.html` | The full phone mock (372 × 760) with all interactions, overlays, themes and states. Default = Version 1. |
| `privacy.html` | Published privacy & DPA notice for the demo site (demo data only, no collection, no transmission, `localStorage` list, third parties). Linked from the comparison page top bar and footer. |
| `index.html` | Redirects the root URL to `homepage-compare.html`; fallback links to comparison, single view and privacy notice. |

### Layout versions

| Version | Query | Order inside the phone (below the header) |
| --- | --- | --- |
| **1** | `?layout=1` (default) | Today deck (top) → Quick-action tiles → Verse of the day (after **Events**) → Resources → Explore Mavuno |
| **2** | `?layout=2` | Today deck → Verse of the day → Quick-action tiles → Resources → Explore Mavuno |
| **3** | `?layout=3` | Verse of the day → Quick-action tiles → Today deck (beneath **Events**) → Resources → Explore Mavuno |

Flags: `&nw=1` skips the getting-started tour (the comparison page uses it), `&theme=dark` forces dark mode, `&tz=<IANA zone>` overrides the greeting timezone (default `Africa/Nairobi`).

Comparison page extras: one shared page loader, an eye toggle beside each version title to hide/show a preview (hidden versions move to a chip row so the rest stay side by side), theme synced across all three phones and the host page, and mobile-only sticky labels that hide on scroll-down and return on scroll-up.

## UI / UX guide

### 1. Visual language

- **Palette:** brand orange `#F04E23`, ink `#1B1614`, paper `#FAF7F4`; page backdrop `#E7E5E4` so the paper phone frame reads clearly (dark: `#0B0A09`).
- **Type:** Poppins. Wordmark 32 px/800; section titles 14 px/700 with a 3 px orange bar; eyebrows 9.5 px/700 uppercase; verse copy in serif.
- **Header:** curved orange gradient (`#D8461B → #C73B13`) with a gold bottom line, static `MyMavuno` wordmark, pulsing gold Star of Bethlehem button, tagline, and a "Getting started" link.
- **Top row (340 px):** hamburger · Member/Admin switch · notification bell with unread dot · profile chip (initials avatar + campus name).
- **Bottom nav:** Home · Services · raised orange **Give** circle · Inbox · Prayer.
- **Dark mode:** `html.dark-page` backdrop plus `.phone.dark` token overrides; triggered from the header sun/moon button, stored in `localStorage` (`mymavuno-theme`) and synced to every embedded phone and the host page.

### 2. Today deck (card slider)

- Five cards: **Community · Morning prayers**, **Community · Family night**, **Bible plan** (Canonical Bible Reading 2026), **21 Days of Fasting** (with the Journey overlay), **Did you know?**.
- 92 % card width, scroll-snap, 22 px radius, 138 px tall, share icon top-right, subtle "Tap here" hint with a tapping-finger cue.
- **Dot/arrow navigator:** side chevrons over 5 dots (active dot stretches to an orange pill); arrows disable at the ends. Auto-advances every 10 s, pauses on interaction, and holds on a card that is **Live now**.
- Card body taps open a **story-board sequence** (swipe or drag left/right, tap the left third to go back, right two-thirds to advance, ←/→ keys, Esc or × to close). Share shares; the Bible card's **Read** pill opens the reading instead of the story.
- **Morning prayers** — Join unlocks weekdays 4:25–5:30 AM with a countdown to 4:30 AM; off-season it reads **Next season 2027** and Join is disabled.
- **Family night** — live Wednesdays 5:25–6:30 PM (countdown to 5:30 PM, Join from 5:25 PM); otherwise **Watch previous** opens the last episode in the in-app player. Live state shows "Live now" with a pulsing red dot.
- **21 Days of Fasting** — eyebrow `8 to 28 December`, line `Day 11 of 21 · N days prayed`, progress bar, **Open** pill. Opens the full-phone **Journey overlay** (mirrors the staging `/journey` page): hero copy and progress, the 3-week day grid (Seek / Stand / Send) with day states done / grace / today / missed / future, today's prayer card with three toggle points, **Amen · I prayed today** (marks the day done, updates bar, counts and locks the points), counts-only "Praying together" tiles, and the 21-day badge rule (18 days). State persists in `localStorage` (`mavuno-journey`).
- **Did you know?** — black card, eyebrow `Topic: MyMavuno`, foot `Daily` + **Open**; opens a 5-slide story of things members can do in the app.

### 3. Verse of the day

White card with eyebrow, two-state dot indicator, date, serif verse, reference, **Read** then outline **Devotional**; rotates between today's verse and the Canonical Reading verse (18 s). Christmas mode shows Luke 2:11.

### 4. Quick-action tiles

Full-width 340 × 54 px tiles, 16 px radius, gradients sampled from the staging home: **Connect**, **Reflection**, **FIC**, **Events** (with "Coming soon", 64 px). Layout: icon → divider → title + subtitle → chevron.

### 5. Resources & Explore

- **Resources:** minimized YouTube card for the latest Sunday message; opens an in-app player sheet (with link-out fallback).
- **Explore Mavuno:** link rows (website, WhatsApp channel, Spotify) and social buttons with coloured icon chips.

### 6. Overlays, tours & delight

- **Getting started tour** (replay from the header link): anchored coach-mark tour over the home screen — dimmed backdrop, highlighted target, pointer and tip card. Steps walk the real controls (menu, then for a leader with pending requests a "New members waiting for approval" step, then a step that opens the menu drawer and spotlights Approve Disciples — the Member/Admin switch step is leader-only — then bell, profile chip, the top-down sections for the active layout (the Connect step opens the Connect page and highlights your groups), then the home FIC tile and Give in the bottom bar); the menu button carries a pending count badge and Shepherding → Approve Disciples shows the same count. Next / Back / Skip, Esc closes, ←/→ step; remembered in `localStorage` (`mavuno-welcomed`); the page behind is inert while open.
- **First-run auto-advance:** a tour that opens automatically on a first visit (page tour, Connect tour, Give tour) advances itself on a total budget of about 28 s (`GS_AUTO_TOTAL_MS`) so the whole first-run tour, load delay included, closes within 30 s: the per-step dwell is the budget ÷ steps (capped at 10 s, `GS_DWELL_MS`), finishing on the last step like **Done**. A thin timer bar along the foot of the tip card shows the dwell. Any interaction with the tour (Next / Back / Skip, Esc, ←/→, tapping the tip card) stops auto-advance for the rest of that tour; closing the tour clears the timer; a hidden tab pauses the countdown and resumes on return. Replays (Getting started link, the **Tour** pill in Connect/Give) stay manual, and `prefers-reduced-motion: reduce` disables auto-advance and the timer bar.
- **Portal overlays (staging parity):** full-phone dialogs with ×, Esc and focus return — **Connect** (My Groups tabs, group list, DG search, join requests), **Give** (pledges, give now, history; demo data), **Menu drawer** and **User profile**. Each is `role="dialog" aria-modal="true"`; opening one replaces others and traps Tab.
- **Connect tour / Give tour:** anchored coach-mark tours with a replay **Tour** pill; first run remembered per overlay (`mavuno-tour-connect`, `mavuno-tour-give`), and the first run auto-advances like the page tour.
- **Menu drawer accordion order:** Shepherding, Discipleship, Prosperity Unit, Help — Shepherding is listed first (above Discipleship), rendered as a flat list with no dropdown (Approve Disciples, Attendance, Prayer Requests — Goals removed); any section with a single item is also rendered flat with no dropdown (Prosperity Unit, Help), while Discipleship keeps its dropdown and starts expanded. Top quick links are Today's Canonical Reading and Notifications, then Dark mode, then My Profile (no Kids drop-off, Serving rota or All services); Discipleship lists Connect, Reflection, Resources and Calendar (no Mavuno Kids, Serving or Polls & Surveys); there is no Events and ticketing or Programs and experiences section. Terminology: Mavuno calls its leaders Discipler/Shepherd and the people they lead their disciples.
- **Christmas verse card:** staged fade-to-black starfield card (Luke 2:11, Isaiah 9:6, **Amen**) from the gold star; after closing, the star ripples for 8 s. Christmas mode (`?xmas=1`, 25 Dec, or five wordmark taps) adds snow, gold accents and the seasonal verse.
- **Toasts** confirm every action (share, opening a section, player, theme switch, form submits).

### 7. Motion & accessibility

- Entrance stagger (`riseIn`, `slideFade`), twinkle on stars, live-pulse ring, countdown ticks.
- `prefers-reduced-motion: reduce` disables animations and transforms.
- Roles and labels: `navigation`, `dialog`/`aria-modal`, `tablist`, live regions, `aria-pressed`, focus-visible rings, Enter/Space on cards, 44 px minimum targets, Esc closes overlays.

### 8. Spacing

16 px outer gutter; 8 px gaps inside groups; 16 px block rhythm (30 px visual breathing room under the Verse of the day and tile sections); slider-to-heading gap 6 px; 44 px minimum tap target.

## Data, privacy & DPA (Kenya Data Protection Act, 2019)

This is a **static design prototype**; it is not connected to any backend.

- **Minimisation:** the mock ships only placeholder demo content — a generic member name and role labels, a demo campus, sample group names, sample gift rows and sample counts. No real member names, emails, phone numbers, giving records or IDs are included.
- **No collection:** the prototype sets no analytics, cookies or tracking; there is no server. The only data written is UI state in the visitor's own browser `localStorage` (`mymavuno-theme`, `mavuno-welcomed`, `mavuno-journey`, `mavuno-tour-*`), which never leaves the device.
- **No transmission:** no data is sent anywhere. Third-party requests are limited to Google Fonts (Poppins), the Resources card YouTube thumbnail (`i.ytimg.com`, loaded with the page), and the YouTube video embed when a player is opened.
- **Public repo hygiene:** documentation describes behaviour and structure only; it does not quote staging member records or real personal data.
- **If you adapt this for production:** replace demo content with live data only through an authenticated, consent-aware API; give members a way to view, correct and delete their data; do not log sensitive giving or pastoral detail; and keep any real content out of public previews and repos.

## Run locally

```bash
start homepage-compare.html
# or serve for full iframe DOM / storage sync behaviour
python -m http.server 8765
# → http://localhost:8765/homepage-compare.html
```

## Deploying updates (GitHub Pages)

```bash
git add index.html homepage-compare.html homepage-concept.html privacy.html README.md
git commit -m "Update homepage mock"
git push
```

Pages publishes from `main` at the repository root and refreshes in about a minute.

## Notes

- Structure and copy are grounded in the staging member home and portal (plan names, timings, labels), but all behaviour is simulated: buttons show toasts or open mock overlays instead of calling a service.
- Time-dependent states (Morning prayers, Family night, countdowns) use the visitor's clock; use a fake clock or change the system date to test them.
