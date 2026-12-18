# MyMavuno — Mobile Homepage Concept & Layout Comparison

A self-contained, high-fidelity UI/UX mock of the **MyMavuno** member home screen (Mavuno Church), plus a side-by-side **layout comparison** page with three page-order variants. Built as static HTML/CSS/JS — no build step, no dependencies except the Poppins webfont from Google Fonts and YouTube thumbnails.

**Live (single link):** https://seanwambua.github.io/mavuno-homepage-mock/ → redirects to the comparison page
**Comparison:** https://seanwambua.github.io/mavuno-homepage-mock/homepage-compare.html
**Repo (source of truth):** https://github.com/seanwambua/mavuno-homepage-mock

---

## Pages

| File | What it is |
| --- | --- |
| `homepage-compare.html` | Side-by-side comparison of **Version 1, 2 and 3**. Each version is an iframe of `homepage-concept.html` with a `?layout=` query, framed in the same 372 × 760 rounded phone outline as the full mock (34 px radius, 1 px ring, soft shadow, dark-mode variant). |
| `homepage-concept.html` | The full phone mock (372 × 760 frame) with all interactions, overlays, themes and states. Default = Version 1. |

### Layout versions

| Version | Query | Order inside the phone (below the header) |
| --- | --- | --- |
| **1** | `?layout=1` (default) | Today deck → Verse of the day → Quick-action tiles → Resources → Explore Mavuno |
| **2** | `?layout=2` | Verse of the day → Quick-action tiles → Today deck (beneath **Events**) → Resources → Explore Mavuno |
| **3** | `?layout=3` | Today deck (top) → Quick-action tiles → Verse of the day (after **Events**) → Resources → Explore Mavuno |

Add `&nw=1` to skip the welcome overlay (used by the comparison page), `&theme=dark` to force dark mode and `&tz=<IANA zone>` to override the timezone used for the time-of-day greeting (defaults to `Africa/Nairobi`).

Comparison page extras: one shared page loader, an eye toggle beside each version title to hide/show its preview (hidden versions drop to a chip row below so the remaining phones stay side by side), theme synced across all three phones, and mobile-only sticky version labels that hide on scroll-down and return on scroll-up.

---

## UI / UX guide

### 1. Visual language

- **Brand orange** `#F04E23`; deep ink `#1B1614`; paper `#FAF7F4`.
- **Typography:** Poppins. Wordmark 32 px/800 with an orange-to-white `Mavuno`; section titles 14 px/700 with a 3 px orange bar; eyebrows 9.5 px/700 uppercase + 0.09em tracking; verse text in a serif face.
- **Header:** curved orange gradient (`#D8461B → #C73B13`) with a gold bottom line, static `MyMavuno` wordmark (gold sheen animation on "Mavuno"), pulsing gold Star of Bethlehem button, tagline below.
- **Top row (340 px):** hamburger · Member/Admin segmented switch · notification bell with gold unread dot · profile chip (`SW` avatar + **Ngong Road**, no location pin).
- **Bottom nav:** Home · Services · raised orange **Give** circle (white heart-in-hands) · Inbox · Prayer.
- **Dark mode:** `html.dark-page` page backdrop + `.phone.dark` token overrides (ink/paper/line/muted, cards, nav, toast, tiles). Triggered by the sun/moon button in the header; persisted in `localStorage` under `mymavuno-theme`; shared across every embedded phone **and** the host page (storage-event sync) so the background always matches.

### 2. Today deck (card slider)

- Five cards, one job each: **Community · Morning prayers** (blue), **Family night** (amber), **Bible plan** (Canonical Bible Reading 2026), **21 Days of Fasting** (plum/orange), **Did you know?** (black).
- 92 % card width, scroll-snap, 22 px radius, 340 × 138 px, share icon top-right on every card.
- **Dot/arrow navigator** under the deck: 38 px circular prev/next chevrons plus five dots (active dot stretches to a 22 × 8 px orange pill). Arrows disable at the ends.
- Auto-advances every 10 s, pauses while the user interacts, and holds on a card that is **Live now**.
- Card taps open a **story-board sequence**; the share button shares; the **Read** pill on the Bible card opens the reading (not the story). Inside a sequence you can swipe left/right (touch or mouse drag), click the left third to go back or the right two-thirds to go forward, or use ← / → keys; Esc or × closes.
- **21 Days of Fasting** — eyebrow `8 to 28 December`, title **21 Days of Fasting**, line `Day 11 of 21 · N days prayed`, progress bar and **Open** pill. Tapping the card opens the full-phone Journey overlay mirroring staging `/journey`: hero (plum-to-orange, "seek God, stand for those around us, and be sent", progress bar, `Day 11 of 21` / `N days prayed`), the 3-week day grid (Week 1 Seek / Week 2 Stand / Week 3 Send) with staging day states — `is-done` (orange tick), `is-grace` (green), `is-today` (ring), `is-skipped` (dashed), `is-future` (muted) — plus the legend, today's prayer card (Day 11 · Fri 18 Dec, 5 min, **Our work**, Colossians 3:23 KJV, three toggle prayer points), **Amen · I prayed today** (records the day: the cell becomes a tick, bar/meta update, counts move 0→1, points lock, button becomes "Prayed today. See you tomorrow."), the counts-only "Praying together" tiles and the 21 Days badge card (18 of 21 rule). State persists in `localStorage` key `mavuno-journey` and the home card line/bar mirror it.
- **Did you know** — black card, eyebrow **Topic: MyMavuno**, white title **Did you know?**, foot "Daily" + **Open**; title and Open launch a 5-slide story of things you can do in the app (join a DG, pick a serving team, kids check-in, daily rhythm, watch in the app).
- **Morning prayers** — Join unlocks weekdays 4:25–5:30 AM with a countdown to 4:30 AM; outside the season the foot reads **Next season 2027** and Join is disabled.
- **Family night** — live Wednesdays 5:25–6:30 PM (countdown to 5:30 PM, Join enabled from 5:25 PM); otherwise the button becomes **Watch previous** and plays the last episode in the in-app YouTube player. Live state shows "Live now" plus a pulsing red dot.

### 3. Verse of the day

- White card with eyebrow, two-state dot indicator, date, serif verse text, reference and two actions: solid orange **Read** then outline **Devotional**.
- Switches between today's verse (Colossians 4:2) and the Canonical Reading verse; share icon top-right.
- Christmas mode swaps the verse to Luke 2:11.

### 4. Quick-action tiles (match staging.mavuno.church)

- Full-width 340 × 54 px tiles, 16 px radius, vertical gradients sampled from the live staging home: Connect `#ED5D1E→#D54116`, Reflection `#CD3668→#A92351`, FIC `#475463→#313C49`, Events `#6F5085→#543B6B`.
- Layout: white line icon → translucent 1 px divider → title (16.5 px/700) + subtitle (11 px/500) → chevron. **Events** carries a bold "Coming soon" line and is 64 px tall.
- Copy: "Your Mavuno community", "Bible, devotion, journal and prayer", "Fearless Investment Co-operative", "Discover events and register to attend · Coming soon".

### 5. Resources & Explore

- **Resources:** minimized YouTube card (*It's Really Merry* — Pst. Kevin Kilonzi) that plays an in-app embed (with a graceful link-out fallback).
- **Explore Mavuno:** link rows (Visit MavunoChurch.org, WhatsApp channel, Spotify) with coloured icon chips, social buttons, chevrons.

### 6. Overlays & delight

- **Getting started tour:** anchored 8-step coach-mark tour over the home screen — a dimmed backdrop with the current area highlighted, a pointer arrow and a short tip card. Steps point at real controls: menu button → Member/Admin switch → notifications bell → campus chip (profile) → Today cards / Verse of the day / Connect tile (ordered top-down from the live page, so layouts 2 and 3 walk their own card order) → bottom bar. Next / Back / Skip buttons, Esc closes, ← / → keys step, no auto-advance. Remembered in `localStorage` (`mavuno-welcomed`); replayed from the "Getting started" link under the tagline. The page behind is inert while the tour is open.
- **Member portal interfaces (staging parity):** four full-phone overlays inside the 372 × 760 frame, each `role="dialog" aria-modal="true"`, closed with ×, Esc, or a backdrop click (menu); opening one replaces any other, starts on its default view/tab, inerts the page behind it and traps Tab inside, then returns focus to the trigger on close.  They stay blocked while the getting-started tour is open.
  - **Connect** (opens from the Connect tile `.qpills .q1`, or the menu's Membership → Connect): *My Groups* with **Discipleship Groups / Associate Groups** tabs. Discipleship shows *Groups I am in* (MoroMoro, New Genesis with a "You lead" chip, Chezacheza MC First Family), **Add me to my DG** with a live search box that filters the group list (and shows the staging "No DG has that name…" empty line), the **Can't find my DG** card (name → toast, clears input) and the **I want to join a DG** card (area → toast, clears input). Associate Groups lists the serving-team chips (tap to choose/withdraw with a toast) and a **I want to join a serving team** request form.
  - **Give** (opens from the bottom-nav Give circle, or the pledge's Give pill deep-link): *My Giving · Ngong Road campus* with the 2 Corinthians 9:7 verse card, **Pledges / Give now / History** tabs and a **Giving help** pill. Pledges has the **My pledges / Make a pledge** sub-toggle, Active (1) / Fulfilled (0) chips, the First Fruits pledge row (masked amount, 0 % bar, Give pill → switches to Give now with the fund preselected) and a Make a pledge form (fund, amount, installments → toast). Give now has the fund select, amount, campus select (Ngong Road default), anonymity checkbox, M-PESA / Card channel cards (Card stays unselected and toasts "not available yet"), **SEND M-PESA PROMPT** (validates amount, toasts, clears) and the record-a-gift help note. History renders the 11 staging gifts (19 Nov 2026 First Fruits 181,802.00 FAILED in red; the rest PAID in green), the GIVING TREND (PAID) mini bars, and filters by type + From/To date with FILTER / Clear and Download yearly statement.
  - **Connect tour** and **Give tour:** each overlay has its own anchored coach-mark tour with a **Tour** pill in its top bar (replays any time) and a first-open auto-run remembered in `localStorage` (`mavuno-tour-connect`, `mavuno-tour-give`). Connect walks tabs → groups list → search → Can't find my DG → join a DG; Give walks the verse/tabs → Pledges toggle → pledge row → Give now fund → M-PESA prompt → History filters → history table, switching tabs as it moves and restoring the tab you were on when it closes. Esc closes the tour first, not the overlay.
  - **Menu drawer** (opens from the hamburger `.hero-menu`): slides in from the left over a dim scrim with Sean Wambua's avatar/name/Ngong Road campus header. Contains the **Me** group (Me, Today's verse and devotion, Kids drop-off, Serving rota, Event Tickets, All services, Dark mode toggle wired to the real theme switch), then accordion sections exactly as staging — **Membership** (open by default: Connect, Serving, Mavuno Kids, Reflection, Resources, Polls & Surveys, Calendar), **Events and ticketing**, **Prosperity Unit**, **Programs and experiences**, **Leader**, **Help**, **Staff**. Header clicks toggle sections; nav items toast "Opening …" and close the drawer, while **Me** opens the profile overlay and **Connect** opens the Connect overlay.
  - **User profile** (opens from the header chip `.me`, or Menu → Me): avatar with camera button + "Add a profile picture", eyebrow ME · MY PROFILE, *Sean Wambua*, "Member since 2021 · Ngong Road · New Genesis"; **Your rhythm** card (1 day streak, Read today's devotion, M T W T F S S dots with the orange tick, green grace-day leaf, today ring and pending days, green grace-day note); **3 / Devotions** stat; **Badges** (Joined a DG earned, 21 Days · Demo run Day 11 of 21, Doer of the Word 0 of 4 weeks, 7-day streak pending); **Your pathway** (Attend → Join a DG → **Serve** highlighted → Lead, next-step note, Find a serving team, "Giving is never counted, badged or compared."); detail rows (Personal details, My family, Kids check-in, My groups, Giving statements); roles (HQ Superadmin · Mavuno Church, DG Leader · New Genesis); actions (Edit my details, Password, Sign out); footer Mavuno Church · mavunochurch.org with a Delete my account danger link. Every row, badge, step and link shows a toast.
- **Christmas verse card:** dark starfield card (Luke 2:11 + Isaiah 9:6 + **Amen**) with staged fade-to-black → stars → text; opens from the gold star, closes via Amen/×/Esc. After closing, the gold star pulses a ripple ring for 8 s (no text prompt).
- **Story-board overlay:** full-bleed dark story player with progress segments, serif typography, arrow/× controls, action buttons and auto-advance.
- **Toasts** for every action (share copied, opening verse/devotional/Bible reading, player open, theme switch, and every Connect/Give/Menu/Profile control).

### 7. Motion & accessibility

- Entrance stagger on deck/tiles/section titles (`riseIn`, `slideFade`), sheen/glow on the wordmark and tagline, twinkle on stars, live-pulse ring.
- Everything respects `prefers-reduced-motion: reduce` (animations and transforms disabled, instant scrolls).
- Semantic roles: `navigation`, `dialog` + `aria-modal`, `tablist`, `status` live regions for toasts and tour step announcements, `aria-pressed`/`aria-label` on toggles and share buttons, ≥ 44 px tap targets for primary controls, Esc closes all overlays.
- Keyboard: focus-visible rings on pills, tiles, cards and dialogs; Enter/Space activates cards.

### 8. Spacing rules

- 16 px outer gutter; 8 px gaps inside tile/rail groups; 16 px block rhythm (14 px added under the Verse of the day and tile sections → 30 px visible breathing room); slider-to-heading gap tightened to 6 px; 44 px minimum target size.

---

## Run locally

```bash
# open directly
start homepage-compare.html

# or serve (needed if you want iframe DOM access / storage sync to behave like production)
python -m http.server 8765
# → http://localhost:8765/homepage-compare.html
```

## Deploying updates (GitHub Pages)

```bash
git add homepage-compare.html homepage-concept.html README.md
git commit -m "Update homepage mock"
git push
```

Pages publishes from `main` at the repository root; the site refreshes within ~1 minute.

## Notes

- Content is grounded in the staging member home (plan names, verses, timings, resource titles) but this is a **static concept** — buttons show toasts or open mock overlays rather than calling the backend.
- Time-dependent states (Morning prayers, Family night) use the visitor's clock; test them with a fake clock or by changing the system date.
