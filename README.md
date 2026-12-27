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
- **Bottom nav (staging `mm-tabbar` parity):** Home · Services · raised **Give** circle · Inbox · Prayer — five equal columns with the staging Lucide icons (`home`, `layout-grid`, `heart-handshake`, `inbox`, `hand-heart`; 20 px, stroke 2, 24 px white inside Give), 10.56 px/600 labels, inactive `#78716C`, active `#C83A13` with a 17.6 × 2 px underline, white bar with `#ECECEC` top border and soft shadow; the 54.4 px Give circle (`#D44016`, 3 px white border, orange shadow) is pulled up −22.4 px so it protrudes about 14 px above the bar. Tabs are real `<button>`s with `aria-current="page"` on the active one; dark mode uses `#1F1F1F` bar, `#A8A29C` labels and `#FFB79A` active state. The bar sits above every page view (z-index 59, above `.ov` overlays and the drawer) so the raised **Give** circle is always on top and unclipped; the bottom-nav buttons stay clickable while an overlay is open (Home/Services close it, Inbox/Prayer/Give open their views). Overlays add bottom padding so their content and composers clear the bar, and the immersive views (Devotion reader, 21 Days journey, storyboards, YouTube sheet — z-index 61) still cover it. `phone-toast` sits at z-index 62, bottom 94 px, clear of the Give circle.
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
- **Portal overlays (staging parity):** full-phone dialogs with ×, Esc and focus return — **Connect** (My Groups tabs, group list, DG search, join requests), **Give** (pledges, give now, history; demo data), **Notifications** (the bell and Menu → Notifications open the notification list: All / Unread tabs, Today and Earlier groups, unread highlights and a bell dot, tap an item to mark it read — the join request opens Connect, Giving received opens Giving History and the prayer request opens Reflection → Prayer; 21 Days and Events confirm with a toast — and **Mark all read**; read state kept in `localStorage` `mavuno-notif-read`), **Inbox** (opens as a page **under the MyMavuno header** above the bottom nav, styled after the Reflection / Prayer pages: back chevron + "Inbox" title with ＋ New message on the right, then `rfl-h1` "Messages" title, sub-line and a 3-part segmented filter with Lucide icons and counts — All / Groups / Members; chat rows are white 16 px rounded cards with avatar, Group/Member chip, preview, time and unread badge, unread cards tinted orange; tap a chat for the conversation with a white-card header — back chevron, avatar, name, meta and Group/Member chip — message bubbles (received white, yours orange gradient) and a working pill composer that appends your reply; in **group** chats, sending triggers a typing indicator and replies from two different members, rotating through the group, while member chats stay one-to-one; a message sent while replies are still arriving is queued and answered in its own turn; ＋ New message filters the list to Members; each row has a pin button and the thread header has **Pin** and **Archive** actions — pinned chats move into a **Pinned** section above **Conversations**, the pin button fills orange when pinned (also mirrored in the thread header, with a "Chat pinned"/"Chat unpinned" toast); archiving hides a chat from the active list (filter counts exclude it) into an **Archived** section at the bottom with a dimmed row and an Archived chip — archiving from the thread returns to the list with a "Chat archived" toast, opening an archived chat shows the Archived tag and the archive button becomes **Restore chat** ("Chat restored"); archived chats show on the All filter only; pin/archive state is held in memory for the session), **Menu drawer** and **User profile**. Each is `role="dialog" aria-modal="true"`; opening one replaces others and traps Tab.
- **Immersive group page (Connect → pick a group):** choosing a group opens a full-phone group view instead of a toast — an animated cover (group colour, monogram, type, campus · day/time · members, and a "You lead this group" pill for groups you lead), a sticky tab bar with **Messages · Members · Prayer · Calendar**, and Messages as the default. The wall encourages engagement: an **RSVP** strip for the next meeting (I'm going / Can't, counts update), **Question of the week** with one-tap answer chips that post your answer to the feed, **Love / Amen** reactions and **Reply** (pre-fills the composer) on other members' messages, and **Polls & Surveys** with live percentage bars at the foot of the wall. Group leaders get a **poll button** beside the composer: an **Ask the group** builder to post a **Poll** (one answer each) or **Survey** (pick all that apply) with a question and up to five options, validated for a question and at least two options; members see the new poll at once, vote (single-choice polls re-vote, surveys submit all picks), and a leader-posted poll carries an owner tag, a **Close / Reopen** control that locks voting, and "by you" attribution. Non-leaders do not see the builder button, and the wall has a **Group wall** heading; the group notice and working composer sit at the top and bottom. Posting (or answering the question) triggers a typing indicator and replies from two different group members so the wall feels alive; rapid consecutive posts are queued so each gets its own replies. Members lists roles (Leader / Apprentice / Member) with an **Encourage** action; Prayer is a prayer wall with a toggling **I prayed** count; Calendar shows the next meeting (tap to add) and upcoming agenda; **⋯** shows group options and **‹** returns to Connect. Each group keeps its own posts, RSVPs, polls, votes and prayers for the session.
- **Connect tour / Give tour:** anchored coach-mark tours with a replay **Tour** pill; first run remembered per overlay (`mavuno-tour-connect`, `mavuno-tour-give`), and the first run auto-advances like the page tour.
- **Reflection (staging `/reflection` parity — Verse of the day Read pill, Reflection tile, Menu → Reflection, storyboard / reading-plan journal actions):** the **Reflection** page opens **under the MyMavuno header** — the orange home header stays visible above it and the bottom nav stays visible below it (`positionReflection()` offsets the panel to the content area between `.hero` and `.bnav`; header and bottom-nav buttons stay clickable, Home closes the page, and overlays opened from it — menu, bell, profile — return to the same Reflection tab on close). A round **back-chevron** button (not a plain ×) at the top-left returns to home. It has a 3-tab segmented bar **Bible · Journal · Prayer** (Lucide icons, active tab white with orange icon, dark-mode variant). **Bible** (the default tab) is lean: **Open Bible** first (icon search field `John 3:16` + Open, **Old Testament / New Testament** tabs with a tidy two-column book list showing chapter counts → 5-column chapter grid → reader), then a **Plans** label, the **Canonical Bible Reading 2026** card (Day 360, **Read** opens 1 John 3 in the in-app reader) and Your progress. The Devotion card, Recent devotions, December month list, quick-reading chips and the How you read / Your groups cards (and their dead JS data) were removed. Verse-of-the-day **Read**, Menu → Today's verse and devotion / Reflection all open this merged tab. **Journal** (staging `/journal`): Private line, Today form (Title (optional), Your entry 0 / 5,000 counter, Link to today's devotion / reading checkboxes, Save entry) and the December 2026 month card with the staging empty state ("Nothing written in December 2026 yet.") that fills with saved entries. **Prayer** (staging `/prayer`) is detailed below.
- **Prayer tab (staging `/prayer` — bottom-nav Prayer, Menu → Prayer Requests, the Prayer request notification):** titled **Prayer and testimonies** with the staging sub-line and three cards in staging's mobile order: **Share something** (Prayer request / Testimony switch that swaps the hint, placeholder and submit label; textarea with live `0 / 2000` counter; **Who may see it?** dropdown — **Anonymous (default)**, **With my name**, **Only my pastors**, **Personal**, **My group** — with a hint line describing the chosen option and the MoroMoro / New Genesis select shown when My group is chosen; the routed-to line updating per option; Send request / Save to journal / Share testimony button disabled until text and purple for a testimony), **Pray for those you lead** (empty state); the **History** card is hidden (kept in the DOM with `style="display:none"`, not an HTML `hidden` attribute since `.ov-card` sets `display:flex`); posts still file under Shared / Personal journal for the session when submitted.
- **Devotion reader (staging `/devotion` — Verse of the day Devotional pill, Menu → Today's verse and devotion, Profile → Read today's devotion, "Read devotion" storyboard action, Reflection → Read today's devotion):** the full-phone dark 7-step story reader — × close, 7 progress bars, verse step (Verse of the day, Colossians 3:23 NIV, serif verse, Share → "Verse copied"), title/paragraph steps in serif on dark, the "Today:" and "Prayer:" steps, then **Take a moment to pray** with the full-width orange **Amen · Done** button (returns to Reflection → Devotion). Tap the right/left zones or use ←/→ to step; the staging Previous/Next nav stays visually hidden on the phone width.
- **YouVersion in-app Bible reader (`#yvOv`, `.yv-*`, modelled on the YouVersion mobile app):** every scripture link and the Bible tab's **Open Bible** component opens a full-phone YouVersion-branded reader — dark bar with back chevron, "YouVersion" eyebrow + current book/chapter title (`#yvBarTitle`), a **version pill** (`#yvVer`, opens a popover to switch NIV bundled / BSB via YouVersion API / WEB fallback) and close; serif passage with orange verse numbers; **tap a verse to highlight** (Enter/Space too, `YV_HL` per passage, "Verse highlighted" toast); side **chapter arrows** (`#yvPrev`/`#yvNext`) and ←/→ keys step through chapters across books; bottom toolbar Save / Share (copies highlighted verses if any, else the passage) / Listen / Open app. It reads **any** verse, chapter or range: `parseScriptureRef()` accepts book names/abbreviations, chapter only, single verse and verse ranges validated against a 66-book chapter table (e.g. `John 3:16`, `Psalm 23`, `1 cor 13:4-7`) and builds USFM ids like `JHN.3.16`/`1CO.13.4-7`. Resolution order: (1) the 16 bundled NIV passages render instantly with NIV attribution; (2) if a YouVersion Platform App Key is configured — via `?yvp=KEY`, `<meta name="yvp-app-key">`, `window.YVP_APP_KEY` or `localStorage` `mavuno-yvp-key` — it calls `GET https://api.youversion.com/v1/bibles/3034/passages/{USFM}?format=text` with `X-YVP-App-Key` and the BSB attribution from `/v1/bibles/3034`, handling 404/429/401-403; (3) otherwise (or if the key is rejected/offline) it falls back to `https://bible-api.com/{ref}?translation=web` (World English Bible, public domain, CORS-enabled) so any verse still loads, with a note explaining the fallback and CORS-checked. Loading skeleton, inline validation errors, reader error + Try again state, and Esc/back returning to the previous app screen (Reflection keeps its tab; the reader returns to the Devotion reader).
- **Menu drawer accordion order:** Shepherding, Discipleship, Prosperity Unit, Help — Shepherding is listed first (above Discipleship), rendered as a flat list with no dropdown (Approve Disciples, Attendance, Prayer Requests); any section with a single item is also rendered flat with no dropdown (Prosperity Unit, Help), while Discipleship keeps its dropdown and starts expanded. Top quick links are Today's verse and devotion (opens the Devotion reader), Notifications and Inbox, then Dark mode, then My Profile (no Kids drop-off, Serving rota or All services); Discipleship lists Connect, Reflection (opens Reflection → Devotion), Resources and Calendar (no Mavuno Kids, Serving or Polls & Surveys); Prayer Requests opens Reflection → Prayer. There is no Events and ticketing or Programs and experiences section. Terminology: Mavuno calls its leaders Discipler/Shepherd and the people they lead their disciples.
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
- **No collection:** the prototype sets no analytics, cookies or tracking; there is no server. The only data written is UI state in the visitor's own browser `localStorage` (`mymavuno-theme`, `mavuno-welcomed`, `mavuno-journey`, `mavuno-notif-read`, `mavuno-tour-*`), which never leaves the device.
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
