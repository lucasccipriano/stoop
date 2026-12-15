# Stoops prototype — decisions from the Figma UI build (2026-12-09)

Source: Figma file `UI`, fileKey `QsaunIDhEukS4Ac8ru8dp6`, node `7:1606`
("1. Menu"). Screens implemented are listed in the README. Design System
context: `Stoop-Design-System-2.0`, fileKey `YJa67gk9dKKLWLLfkLxPvI`.

## What Figma said vs what was built

### Tokens — the UI file diverges from the Design System brief
- **Font: DM Sans** in the UI file (resolved by `get_variable_defs`);
  the DS brief said Inter, and the older frames (8:1608, 8:2353) use
  Inter. The build follows the new UI file: DM Sans.
- **Page margin 16, gutter 8** in the new screens; the DS brief said
  20 / 12 (the older frames still use 20). The build follows the UI
  file (16 / 8). This also means the 8pt rule is **not** applied to
  these values — Figma's 16px margin and 12px gutter are kept as drawn.
- Colours, tile colours, radii and type scale are taken from the UI
  file's resolved variables (ink `#2A211B`, surface `#F6F3EF`,
  terracotta `#C4552E`, tiles sky/peach/blush/sage/mint/sand/olive/
  apricot/lime). Primary actions are ink, not terracotta; terracotta
  is used only for the active bottom-nav dot, selected-chip borders
  and the second line of the home heading.

### Screens followed / not followed
- Followed: 1a Home (9:2822), 2a Home scrolled (24:3513), 3a See all
  (24:4060), 1b Picks (24:5333), 2b Detail (24:5396), 3b more details
  (34:1007), 1c Chat with Boxie (39:3214), 2c typing (41:3471) and
  thinking (41:3561), 1d Chat list (41:4200), 2d Conversa (41:4480),
  3d AI responde (41:5170), 4d Select days (41:7274), 5e Sending
  (41:7404) and 5e-alt seller reply (41:7564).
- **Not followed:** older frames 1. Home (8:1608), Buy: browse near
  you (8:2353) and D8. Picks (24:5748) — earlier versions of the same
  screens (Inter, 20px margins, different chips/prices). Their lost
  content is noted below.

### Language
- The new screens are in English ("Good finds, near you", "Ask Boxie
  anything", "Your picks", "Make an offer", "Ask seller"); the chat
  list (1d) is in Portuguese ("Chat", "Todos", "Não lidas",
  "Favoritas", "Ainda está disponível"). The build copies each
  screen's language verbatim, so the app is mixed EN/PT exactly as
  drawn. The manual publish form (/publicar) is still in Portuguese
  and was not part of these screens.

## Decisions where Figma was silent (or inconsistent)

1. **2a reflow:** 2a is the same Home scrolled, but its mosaic is
   wider (8px margins) with recomposed rows (lamp moves, promo tile
   widens). Treated as a Figma inconsistency: the build keeps 1a's
   16px margins and tile layout through the whole scroll.
2. **Desktop:** no desktop screens exist. Mobile is the base; on
   wide screens Home/Picks/Boxie/chat stay in a centred phone-width
   column, while the See all results grid expands to 3–4 columns and
   the Detail page becomes a two-column layout (hero left, sheet
   right). The bottom nav stays fixed at the bottom, centred in a
   max-width container.
3. **Detail top bar:** 2b has no top bar (no back button); 3b has
   one. The build shows the 3b top bar from the start — a web page
   needs a back button.
4. **Description overline:** Figma labels the description section
   "Seller" in both 2b and 3b, but the paragraph is the item
   description. Rendered as "Description".
5. **Dimension mismatch (TONSTAD):** description says 120x80 cm,
   Details row says 160 × 45 × 80 cm. The Details row value is used;
   the description text is kept verbatim.
6. **Save button on See all:** Figma defines a 44px heart per card
   but it is clipped out of the render (`right: -116.67px`). The
   build places it visibly top-right over the photo, outline ink when
   unsaved, filled terracotta when saved.
7. **No chip selected on See all:** Figma shows "All" as outline
   like the rest, but the component doc says the active filter is an
   ink chip. The build makes the active chip ink-filled.
8. **Repeated items on See all:** Figma repeats the same 2 items 3×.
   The build shows the real 12 furniture listings instead. The old
   frame's third item (Cherry wood bed) and feature promo ("Got one
   like these? Sell it in 30 seconds") are lost in 3a — not rebuilt.
9. **Picks has no save button per row and no distance** — rows are
   title + "€price · status" only. The Alerts chip has no rows in
   Figma, so it shows an empty state ("No alerts yet").
10. **Boxie thinking:** the thinking indicator's `step` prop
    (default "1") is undefined in Figma — a single thinking step is
    used, shown for ~1.2s before a canned reply. Boxie's replies are
    canned mock text (the AI sell flow C/C2 is not in these screens).
    All three picker subtitles are the same in Figma ("Snap it, I'll
    write the post") — kept verbatim, likely placeholder copy.
11. **Chat chips:** Figma's unselected chips are 36px and selected
    ones 32px. The build uses 36px for both.
12. **"Maker an offer":** the typo in Figma (2d) is kept verbatim.
13. **"You" tab:** no profile screen in this batch (flow L). A
    minimal profile page for Marta was added so the tab works.
14. **Listing photos:** the 4 real Figma photos were downloaded
    (`public/listings/`: TONSTAD desk, oak desk, sage sideboard,
    cherry bed). All other listing photos are picsum placeholders,
    as Figma's remaining tiles are illustrations/photos not supplied
    as assets. Illustration tiles on Home are rendered with photos
    on their pastel tile colours.
15. **Catalogue:** furniture-only, Lisbon (Arroios/Estrela), prices
    in EUR as whole euros, "Free" for €0 — per Figma.

## Accessibility adjustments (DS values changed, not silently)
- **3b top-bar title over the photo:** dark ink text on the photo
  with no scrim fails contrast. Added a soft white gradient scrim
  behind the top bar. Before: no scrim. After: gradient
  white/80 → white/40 → transparent.
- **Tertiary text `#8E8074` (3.5:1)** is used only for secondary
  meta text (distances, placeholders, inactive icons), never for
  body copy, as the DS itself notes.
- **32px small buttons / 44px targets:** the Figma chips are 32px
  high; the build keeps them (they are links, not primary actions)
  but all primary buttons are 48–56px. The 32px size is flagged,
  not silently enlarged, to stay 1:1.

## Still not built
- Login / create account (flows A/A2), transport (H, diagram only),
  post-pickup & reputation (I), manage listings (J), donate (K),
  account/support (L), payments/checkout (no flow anywhere).
- Empty/loading states beyond Boxie's thinking indicator and the
  Picks/See-all empty states added here; dark mode (tokens exist,
  screens are light only).

---

# 1:1 fidelity fixes — round 1 (2026-12-09, after the full audit)

Audit found 100+ divergences across Home/Explore/Picks/Detail,
Boxie/Messages/Profile and /publicar; most were new, not recorded
above. Fixed in this round; build + lint pass (29 pages — the 7 new
profile routes L2–L8 account for the increase from 22).

## Corrections to earlier decisions in this file
- **#11 was wrong in one detail:** chips of 32px in 3d are NOT
  selected — they are unselected chips drawn at 32px. The rule
  "32px = selected" does not hold for 3d. 4d selected chips are
  ink/white 32px; 5e selected chips are peach + terracotta edge.
- **#13 was wrong:** flow L DOES exist in the Figma file (page
  "4. You & conta", node `70:3047`) — it just was not in the
  `7:1606` batch. It is now built (see below).
- **Tokens contradiction (open):** the Tokens section above says
  gutter 8 in one line and "16px margin and 12px gutter" in the
  next. The UI screens were built with margin 16 / gutter 8; the
  12px figure is unresolved against Figma.
- **Desktop column value (open):** decision #2 records a "centred
  phone-width column" without a value; the audit measured
  `max-w-[560px]` on the pages (wider than the drawn 390px).

## Home / Explore / Picks / Detail
- **BottomNav colours fixed:** active tab ink `#2A211B` with 4px
  terracotta dot; inactive tabs tertiary `#8E8074` (was inverted).
  Height confirmed 81px.
- **Explore cards:** photo fixed 190px tall (was `aspect-[4/3]`,
  ~134px); card internal gap 12px → 8px; grid vertical gap
  32px → 16px.
- **Home mosaic:** equal columns (116.67px each) in a single
  `overflow-hidden rounded-3xl` (24px) container, tiles with
  straight internal corners; mint €140 cell now uses the real
  sage sideboard photo; wordmark 36px; price pill 20px tall.
- **Explore:** invented "N finds near you" line removed (count
  kept `sr-only` for screen readers); chips fixed cut-off, no
  scroll, as drawn — note: cut-off chips are not keyboard
  reachable, a Figma-faithful accessibility cost.
- **Detail:** condition now full ("Good, small chip on top", new
  `conditionNote` on TONSTAD); sheet section gaps 24px → 12px;
  divider moved under title/price; pager dots inside a white
  pill; footer `px-4`; invented "More like this" section and
  "Listed" row removed (`getSimilar` in `listings.ts` is now
  unused but left exported).
- **NOT done:** hero 522px → 276px with 24px overlap on scroll
  (3b) and swipe carousel — Figma shows two static states with
  no transition specified; implementing it would invent scroll
  behaviour. Hero stays at 522px (2b).
- **Favourites empty state kept deliberately:** Figma always
  shows 3 rows, but the prototype starts with zero favourites in
  localStorage — correct real behaviour, not a bug. Only visual
  fixes applied (title SemiBold 600, short "TONSTAD" title).

## Boxie / Messages
- **`/boxie`:** composer now 24px from the bottom (was floating
  112px up — the `pb-28`/`min-h-[calc(100dvh-7rem)]` reserved
  room for a bottom nav this route does not have); welcome gap
  56px, welcome→picker gap 140px, picker icons 24px; thinking
  mark bare 15px, no circle; the 3 invented animated dots after
  "Boxie's thinking…" removed (Figma text is static).
- **Composer (shared):** `shadow-sm` removed everywhere; new
  `conversation` variant for 2d–5e: always a 40px surface circle
  with a 20px → arrow (was a bare mic when empty). Composer
  field padding 8px → 4px.
- **Chat list (1d):** João's avatar top-right of the thumbnail
  (was top-left); gaps 16px / 24px; time leading 18px; avatar is
  now the real Figma photo (`public/listings/joao-avatar.png`).
- **Conversation (2d):** invented bookmark removed, Figma's ⋮
  menu button (20px, 44px) in its place — button only, no menu
  drawn in Figma; back button is arrow-left with stem;
  subtitle "Online" in ink (was "Available" in secondary); AI
  tag centred, 28px, sparkles SVG 12px (no "✦" character); gap
  card→tag 24px; card title leading 22px, tracking −0.28px.
- **4d vs 5e — Figma contradicts itself (needs Lucas's call):**
  selected chip is ink/white, no border, 32px in 4d, but peach +
  terracotta edge in 5e and in the Chip component doc; Confirm
  enabled is olive `#5F6B4C` in 4d. Each screen was made faithful
  to itself (4d ink/olive, 5e peach) — the canonical style is
  still undecided.
- **5e:** only card + tag dim to 35% (thread stays 100%); chips
  stay visible (dimmed) after Confirm; auto-scroll to the latest
  message. Variant 5e: Boxie confirmation also dims to 35% once
  the seller replies; seller messages grouped under one avatar,
  gap 8px; 2nd bubble top-left radius 4px. Final user "Ok" bubble
  not implemented (user content, not system — defensible).
- Boxie avatar in replies is now the bare mark (no `bg-surface`
  circle) in the conversation; in `/boxie` replies the surface
  circle was kept — Figma draws no Boxie replies there, open.

## Profile — flow L built (was "not in this batch")
- L1–L8 read in full from Figma (`get_design_context`, no MCP
  limit hit this time) and built: L1 You `72:2015`, L2 public
  profile `72:2185`, L3 history `72:2383`, L4 notifications
  `72:2554`, L5 settings `73:2258`, L6 report/block `73:2455`,
  L7 reason `73:2590`, L8 return `73:2814`. No L9+ (section ends
  at 3500px of 3540px). New routes under `/perfil/*` with shared
  pieces in `src/app/perfil/_components.tsx`; all labels/order/
  destinations copied verbatim, nothing invented.
- L screens use **page margin 20px**, not the 16px of the Menu
  screens — built as drawn per page.
- **Open, needs Lucas:** "Your listings" (L1) has no destination
  screen in flow L; "Block João" (L6) has no confirmation screen
  (block is confirmed via the L8 toggle "Also block João now");
  "What Boxie knows" / "Log out" (L5) have no screens; L5
  "Notifications" → `/perfil/notificacoes` is inferred, not
  drawn; "View profile" (L6) → L2 layout but the data
  contradicts itself (sheet: João ★ 4.7 · 9 reviews; L2: Marta's
  data). Bottom nav hidden on L2–L5/L7/L8 (kept on L1 and L6,
  as drawn). Titles/overlines use Inter in Figma, rendered in
  DM Sans (only font loaded). Toggle "off" state not drawn —
  standard counterpart used.

## /publicar ("Typing to sell")
- **16a Live:** title/subtitle both 28px (subtitle tertiary);
  real celebration assets downloaded from Figma
  (`public/figma/live/`: 6 confetti, 4 illustrations, sparkle);
  Live card `rotate-4` (was −4°), 220px, photo 180px, radius 28,
  shadow `0 16px 20px`; mint/butter tags (butter `#f1e3b6`
  token added to `globals.css`); View post / Back to home equal
  flex-1. Preview includes the seller card "João P." verbatim
  from Figma 16a — worth confirming with Lucas, as the seller
  in this flow is the user.
- **7a:** dashed orbit ring 270px + glow 240px + circular photo
  134px + 8 illustrations 46px (real assets in
  `public/figma/orbit/`); X button; title 28px.
- **9a:** tilted polaroid photo 150×184, white 5px border, glow
  stage; 2-column tiles 171×68 with condition meter; "Location"
  row removed; condition not duplicated; comparable dots
  multicolour (6 comps, 5 Figma colours — 6th reuses the 1st).
- **5a/8a — Action tray added (2026-12-09, at Lucas's request).**
  The round-1 fix had removed the invented full-width "Continue"
  and relied on the floating composer's Send to advance — but the
  composer only sends when there is typed text, so tapping Send
  after uploading a photo did nothing and Lucas could not advance.
  The photos step now uses the Figma "Action tray" (93:7345, the
  same tray as the pickup steps): hint with the uploaded-photo
  count ("No photos uploaded yet" / "1 photo uploaded" / "N photos
  uploaded") + Continue (ink, 48px) above the composer. Continue
  and composer Send both advance with ≥1 photo and show the 8a
  error with 0. The tray is shared code now
  (`src/components/sell/ActionTray.tsx`, extracted from
  SellReview). Note: Figma 5a itself draws no Continue — the tray
  here is Lucas's explicit request, not a Figma read.
- **6a Camera:** white screen, X in surface circle, "Gallery"
  as text button, "Next" button (enabled with ≥1 photo).
  Viewfinder height / capture-button style not re-verified
  against Figma; error-card (8a) colours are an approximation
  (white card, red accents) — not re-read (MCP budget).
- **Review steps:** bottom nav hidden on the whole route (via a
  `useEffect` in `page.tsx` — the clean fix is a BottomNav
  early-return plus the `main pb-28` handling, still pending);
  Boxie message 16px Medium throughout; "Your reply" bubbles
  ("Confirm" steps 2–4, days summary step 5); top-bar "✓ Confirm"
  pill removed; footers two equal flex-1 buttons; price label
  "ORIGINAL PRICE", divider, no visible native slider; "Edit
  price" sheet button now "Next"; day pills 54px flex-1 surface;
  floating tray (surface, radius 28) with composer inside; time
  chips 2-per-row flex-1 44px; day labels "Saturday 21"; "Edit
  details" with "estimated" pill. Preview: solid white top bar,
  dividers after title and description, floating lock-chip (no
  emoji). Gemini photo-analysis integration untouched (highlights
  in step 1 stay data-driven from `draft.highlights`).
- **Left as-is:** urgency text — Figma 14a says "Before I move",
  15a says "No rush"; the build uses "No rush" (see sell-flow
  decision 8 above). Tray composer Send has no reply wired in
  the review steps. Orbit/confetti animations were static — Figma
  draws no motion — until the motion pass of 2026-12-09 (see
  "Motion" at the end of this file).

---

# "Typing to sell" — sell flow (2026-12-09)

Source: Figma file `UI`, fileKey `QsaunIDhEukS4Ac8ru8dp6`, section
"Typing to sell", node `83:8788`. Screens: 1a Home `83:11012`,
2a Boxie `83:10016`, 3a User typng `83:10030`, 4a Boxie thinking
`83:10044`, 5a Take a photo or gallery `85:11144`, 6a Camera
`86:11358`, 7a Boxie analisa `86:12372`, 8a Error `87:12580`,
9a Suggested detailed `87:12668`, 10a Editing fields `97:4720`,
11a Condição + higiene `93:4787`, 12a suggested price `93:5167`,
13a edit price `93:5399`, 14a chose when buyer can collect `93:6854`,
15a choose the day `93:7124`, 15a step 5 (times) `93:7365`,
16a Preview `93:9125`, 16a It's live `93:9556`.

Implemented in `/publicar`, replacing the manual publish form. The
published listing is saved with the existing user-listings mechanism
(localStorage), so it appears on Home, /explorar and its detail page.
The 15a/16a "duplicates" are consecutive steps, not versions: 93:7124
is Step 4 (days), 93:7365 is Step 5 (times); 93:9125 is the preview,
93:9556 is the published celebration.

## User corrections (2026-12-09, from Figma comments + chat)

1. **Price range is not an inconsistency.** €120–€160 (9a) vs
   €100–€180 (12a) are both ranges of comparable sales, not a single
   value. The build uses ONE consistent range throughout the flow:
   **€100–€180, 6 sold nearby** (the 12a values), from the mock comps
   in `src/data/comps.ts`. In the real product the agent must set
   these values from searches across marketplaces — the prototype
   documents this in `src/data/comps.ts` and does not present the
   range as an error.
2. **"Needs repair" added.** The condition has 6 options everywhere:
   New with tags, New, Very good, Good, Fair, Needs repair — including
   the edit form (10a), where Figma only drew 5. The `Condition` type
   in `src/data/listings.ts` was extended accordingly.
3. **Preview description/dimensions corrected.** The 16a preview in
   Figma describes an "Office desk 120x80 cm" and lists 160 × 45 × 80
   cm, but the item is the sideboard. The whole flow uses the correct
   sideboard description — "Hand-painted, solid and roomy. Small chip
   on the top, shown in photo 3." — and dimensions **85 × 120 × 45 cm**
   (H×W×D, from 9a/10a). Weight 38 kg, brand IKEA, category
   Storage › Sideboards, condition "Good, small chip on top",
   location "Estrela, Lisbon · area only".

## Figma comments (whole UI file — only these 2, both by Lucas, both open)

1. **2a Boxie:** "Ao clicar em sell something ele pula para o framer
   5a." — Two entries: (a) tapping "Sell something" in the picker
   jumps straight to the photos step (5a), skipping the typed intent
   (3a/4a); (b) writing in the composer goes through 3a (typing) and
   4a (Boxie's thinking…) and only then reaches 5a. Implemented:
   `/publicar?entry=sell` starts at photos; `/publicar?say=...`
   starts at the chat. The Boxie page (`/boxie`) picker does the same
   jump; a typed selling intent there shows an "Add photos" button
   after Boxie's reply.
2. **6a Camera:** "Aqui abre a camera do celular" — "Take photos"
   opens the phone camera via `getUserMedia` (facingMode:
   environment). When there is no camera or access is denied, the
   gallery upload is the fallback.

## Decisions where Figma was silent (sell flow)

1. **Home composer routing:** the Home composer is generic ("Ask
   Boxie anything"), so a selling intent (sell, desk, sideboard,
   chair, table, bed, sofa, furniture…) opens `/publicar?say=...`
   and anything else opens `/boxie?say=...` as before.
2. **Chat → photos transition:** after Boxie's reply ("Great! Upload
   the pictures…") the flow advances automatically to the photos step
   after ~1.4s, so the seller can read the reply first. Figma shows
   the message and the photo card in the same chat (5a).
3. **Error 8a trigger:** the "I couldn't read those photos" card
   appears only when the seller tries to continue with zero photos.
   It never blocks: retry, use the gallery, or "Fill in the details
   yourself" (goes to the review steps with the mock suggestion).
4. **Photos:** real file upload (multiple, downscaled to max 1200px
   JPEG in memory); the first photo becomes the listing image. With
   no photos, the example sage sideboard photo is used.
5. **Analysing (7a):** transient state, ~1.5s, no progress bar or
   cancel beyond closing — as drawn.
6. **Price slider:** range input €100–€180 (the comps range), step
   €5; dragging the price keeps the lowest below it. The "Edit price"
   bottom sheet (13a) edits both values, with validation
   (lowest < asking).
7. **Days/times:** day pills and slot chips are multi-select; the
   tray text ("Gone by 21, 22 · Sat & Sun") and the pick-up summary
   ("Sat 12–15, Sun 12–18") are computed from the selection, merging
   contiguous slots. Step 5 requires at least one slot per chosen day
   before Continue enables, per Figma ("Pick at least one per day").
8. **Urgency chips:** 14a shows "Before I move", 15a shows "No rush"
   instead — the build uses one list with "No rush" (the later
   screen), recorded here rather than silently picked.
9. **Seller of a published listing:** "You" (same as the old manual
   form), since there is no account yet; the Figma example seller is
   Marta, the prototype's user.
10. **"Measure with camera" (10a)** is a decorative link in the
    prototype — no measurement implementation exists yet.

---

# Boxie as agent — phase 1 (2026-12-09)

Source: `boxie-agente-desenho-v1.md` (goal files). No backend, no
language model yet: Boxie answers from the listing's own data via
`src/lib/boxie.ts` (`replyForListing` / `replyForBoxie`), wired into
`/boxie` and `/mensagens/[id]`. UI is unchanged except Boxie replies
now wrap lines (`whitespace-pre-line`) so search results list
one item per line.

## What it does now

- **In a chat about a listing (`/mensagens/joao`, TONSTAD desk):**
  availability, price, dimensions, condition, location/pickup,
  seller — all read from `src/data/listings.ts`. A pickup question
  opens the Figma slot picker (3d/4d) as before; any other first
  message no longer forces the pickup flow, it is answered first.
- **Offers:** "Aceitas €70?" with asking €90 and minimum €75 →
  below minimum, Boxie declines and passes it to the seller.
  €80 → counter €85 (midpoint, rounded to €5). €90 → accepts at
  the asking price. The minimum is never shown to the buyer.
- **Escalation:** transport/delivery (no data — flow H is
  diagram-only) and anything not in the listing → "I'll pass it
  to João Pedro and he'll reply here."
- **In `/boxie`:** sell intent still jumps to the photos step
  (5a) via the "Add photos" button; "find a desk under €200"
  now searches the real catalogue (category + max price, top 3,
  Reserved excluded); naming an item ("How much is the TONSTAD
  desk?") answers from that listing. Understands EN + PT input.
- **Minimum price:** new optional field `Listing.minPriceCents`.
  TONSTAD €90 → min €75; sage sideboard €140 → min €115 (the
  comps' suggested lowest). Other listings have none, so offers
  on them escalate. `/publicar` now saves the sell flow's
  `draft.lowest` as the published listing's minimum, so a listing
  created in the prototype can be negotiated by Boxie too.

## Decisions where the design was silent

1. **Language:** replies stay in English, the Figma language for
   the Boxie chat (1c/2c) and the conversation (2d–5e). Input in
   Portuguese is understood ("Ainda está disponível", "Aceitas
   €70?"). The real version's reply language is still open.
2. **Counter rule:** midpoint between offer and asking price,
   rounded to €5, never below offer + €5 and never at/above the
   asking price. The seller's minimum is never revealed.
3. **"Make an offer" button** in `/mensagens/joao` still opens
   the pickup slot picker, as built from Figma — it does not yet
   prompt for an amount. A buyer types the amount in the composer.
4. **Condition reply** quotes the listing description, which for
   the TONSTAD still says 120x80 cm while the Dimensions row
   (used by Boxie for measures) says 160 × 45 × 80 cm — the known
   Figma mismatch, not fixed here.

## Still not built (phase 2+)

Server route + language model, conversation logging, seller
confirmation for pickup scheduling, transport, reminders and
post-pickup confirmation. Those need a backend and an API key,
and the open decisions in the design doc (reply language,
transport, C vs C2).

---

# Boxie as agent — phase 2 (2026-12-09)

Server route + language model, with phase 1 as fallback and
guardrail. `src/app/api/boxie/route.ts` (POST, `ƒ /api/boxie`):
receives `{ message, listingId? }`, resolves the listing (by
`listingId` in a chat, or by name only when the message is a
question about that item — a search like "a desk under €200"
must not resolve to an offer on the first matching desk),
computes the phase-1 reply for the action + fallback text, then
calls the model when `BOXIE_API_KEY` is set.

- **Provider:** any OpenAI-compatible Chat Completions API
  (`BOXIE_API_BASE_URL`, default `https://api.openai.com/v1`;
  `BOXIE_MODEL`, default `gpt-4o-mini`). No OpenAI/Anthropic
  connector exists in Muse — the key is the product's own, in
  `.env.local` on the machine running the server, never in chat
  and never in client code. `.env.example` documents the three
  variables; `.gitignore` ignores `.env*` except `.env.example`.
  With no key, the route returns the rules reply with
  `source: "rules"`, so the prototype works offline.
- **System prompt:** Boxie rules from the design doc + the
  listing's own JSON (or the catalogue summary for a general
  search). The seller's minimum is in the prompt so the model
  can negotiate, with an explicit instruction never to reveal
  or quote it. Temperature 0.3, max 300 tokens, 20s timeout.
- **Guardrails (server, before the reply reaches the buyer):**
  any € amount in the model reply must be the asking price, the
  offer, or the midpoint counter; any "160 × 45 × 80" style
  dimensions must be the listing's; never call a Reserved item
  available. A failed check falls back to the rules reply.
- **Logging:** every reply is logged to localStorage
  (`stoops:boxie-log`, `src/lib/boxie-log.ts`, max 200 entries:
  time, listing, message, reply, `source`, `action`). Prototype
  only — the real product needs a server-side log, as this one
  lives only in the browser that ran the chat.
- **Client:** `src/lib/boxie-client.ts` (`askBoxie`) posts to
  the route and falls back locally if it is unreachable, so the
  chat never breaks. `/boxie` and `/mensagens/[id]` now use it
  instead of the local rules function directly.

## Tests (2026-12-09, dev server on port 3003, no key set)

Build + lint pass (22 pages + `/api/boxie`). Route returns
`source: "rules"` for: "Aceitas €80?" → counter €85;
"Qual é a medida?" → 160 × 45 × 80 cm; "a desk under €200" →
search results (TONSTAD €90, oak desk €85); "How much is the
TONSTAD desk?" → €90; "Aceitas €70?" → below minimum,
`escalated: true`; pickup question → `action: "pickup"`;
empty message → 400. `/boxie` and `/mensagens/joao` return 200.
The model path itself is untested — it needs a real key.
A search-as-offer bug found in testing ("a desk under €200"
resolved as an offer on the TONSTAD) was fixed in the route
before syncing: named-item resolution now requires a listing
question.

## Still not built (phase 3)

Seller confirmation for pickup scheduling, transport, reminders
and post-pickup confirmation, plus a server-side conversation
log and a real database. Those need a backend, and the open
decisions in the design doc (reply language, transport,
C vs C2).

---

# Boxie — photo analysis with Gemini, free MVP (2026-12-09)

Lucas is turning the prototype into a test MVP service and chose
a free model for now, mainly one that analyses the photos the
user sends. Chosen: **Gemini, free tier (Google AI Studio, no
card)**, model `gemini-3.8-flash`, via its OpenAI-compatible
endpoint `https://generativelanguage.googleapis.com/v1beta/openai/`.
One key covers both Boxie jobs: chat (phase 2) and photo
analysis. Groq's vision model and OpenRouter's free vision
models were the runners-up — Groq is faster but its vision is
weaker for condition/defects, OpenRouter free is only 50
requests/day.

## What was built

- **New route** `POST /api/boxie/analyse-photos`
  (`src/app/api/boxie/analyse-photos/route.ts`): receives
  `{ photos: string[] (data URLs, 1–5), intent? }`, sends the
  photos + the seller's intent to the model, and returns
  `{ analysis, source: "model" | "fallback" }`. The model must
  return JSON only: title, description, category, material,
  condition (one of the 6), brand (only if clearly visible),
  rough estimated dimensions, and up to 4 `highlights` for the
  chips over the photo (9a). Validated server-side
  (`src/lib/photo-analysis.ts`): whitelisted category/condition,
  clamped dimensions (20–300 cm), capped string lengths; bad
  JSON or a non-furniture photo → fallback, never invented
  details in the draft.
- **Shared model helper** `src/lib/boxie-model.ts`
  (`callChatModel` + `resolveModel`): the chat route
  (`/api/boxie`) now uses it too, so both routes share the
  provider config. If the base URL is Gemini's and no model (or
  the OpenAI default `gpt-4o-mini`) was set, the model defaults
  to `gemini-3.8-flash`.
- **Wired into `/publicar`:** the Analysing step (7a) no longer
  waits a fixed ~1.5s — it calls the route
  (`src/lib/boxie-analyse.ts`, 35s timeout) and merges the
  analysis into the draft (`applyPhotoAnalysis`), then shows the
  review steps. A ref guard stops React's dev double-effect
  from analysing the same photos twice.
- **Photo chips are data-driven:** `SellDraft.highlights`
  (new field, default = the sage sideboard's four chips) is
  rendered in `SellReview` step 1 instead of four hardcoded
  spans. Deliberate visual change, flagged per the 1:1 rule:
  the small colour dots on two chips are gone — they were
  item-specific annotations (sage dot, brown defect dot), and
  plain chips are the honest generic form.
- **`.env.example`** now documents the Gemini free setup as the
  active default (key + base URL), with OpenAI as the commented
  alternative. The key still goes in `.env.local` on the Mac,
  never in chat.

## Guardrails (what the model may NOT do)

- **No price from a photo.** The model never suggests a price
  or lowest — those still come from the comparable sales
  (`src/data/comps.ts`, mock €100–€180; the real product must
  derive them from marketplace searches). The analysis has no
  price field at all.
- **No measured dimensions.** Dimensions are rough estimates
  for a typical piece of that type, flagged
  `dimensionsEstimated: true`; the seller confirms them in the
  edit form (10a, "Estimated from your photos").
- **Seller reviews everything.** Every analysed field lands in
  the review steps (9a–15a) before publishing; nothing goes
  live from the model alone.
- **Never blocks publishing.** No key, model error, timeout,
  bad JSON, or a photo with no furniture → `source: "fallback"`,
  the default draft is kept, and the seller fills in the review
  steps — the same path as "Fill in the details yourself".
  Each analysis is logged to the Boxie log (localStorage
  `stoops:boxie-log`) with its source, so Lucas can see whether
  a real model read the photos.

## Tests (2026-12-09, dev server on port 3003, no key set)

Build + lint pass (22 pages + `/api/boxie` +
`/api/boxie/analyse-photos`). Route returns `source:
"fallback"` with `analysis: null` for the example sideboard
photo (no key configured); empty photos → 400; invalid data
URL → 400. `/publicar` returns 200 and the chat route still
returns the rules reply (regression check after the shared
helper refactor).

## Boxie — real price from marketplace searches (2026-12-09)

Lucas chose this as the next step after live photo analysis
worked with Groq. Until now the suggested price came from the
mock comps in `src/data/comps.ts` (€100–€180, suggested €140,
lowest €115, "6 sold nearby").

**How it works now**

- New route `POST /api/boxie/price-suggestion`
  (`src/app/api/boxie/price-suggestion/route.ts`): takes the
  analysed item's category/title, searches marketplaces for
  similar items, and returns `{ min, max, suggested, lowest,
  count, source: "live" | "none", provider?, comps }`.
- Sources are tried in order: **eBay first**
  (`src/lib/pricing-ebay.ts`, official Browse API — see below),
  **then OLX Portugal** (`src/lib/pricing-sources.ts`). When
  neither answers, the price is left EMPTY (`source: "none"`,
  all values 0, `comps: []`) — the mock comps are NOT used as a
  fallback any more. The sell flow then makes the seller set
  the price by hand: `PriceRange` shows "Boxie couldn't find
  similar items for sale… Set your own price", the step-3
  Boxie message changes accordingly, and the step-3 Continue
  stays disabled until the price is above €0 (the Edit price
  sheet already refused saving €0). No suggestion means zero
  in EVERY path, not just when the route answers "none":
  `/publicar` also zeroes the price when the price call itself
  fails and when the seller publishes with no photos ("Fill in
  the details yourself") — the mock €140 never survives into
  the review steps. And the price can always be zeroed by
  hand: the Edit price sheet now accepts 0 (price input
  `min={0}`, Save allowed with price 0 + lowest 0), so the
  whole value can be cleared; 0 means "not set yet", and the
  step-3 Continue stays disabled until a price above €0 is
  set. The price marker on the track is clamped to the track
  when the price is 0. The sell flow never shows "Free" for
  that 0: `formatPrice` returns "Free" for €0 (the catalogue
  convention for free listings), so `SellReview` uses a local
  `sellPrice` helper that reads €0 instead — in the PriceRange
  display, the step-3 Original Price / Lowest header, and the
  "Yes from …" offers line.
- `src/lib/pricing-sources.ts` (server-only): fetches the OLX
  search page for the category's Portuguese term (Sideboards →
  "aparador", Desks → "secretaria", …), parses the embedded
  `__NEXT_DATA__` JSON for title+price pairs, validates and
  dedupes them. Defensive by design — browser-like headers, 8s
  timeout, captcha detection, strict price validation — and
  returns `[]` (never throws) when the marketplace does not
  answer.
- `src/lib/pricing.ts`: the derivation, same for every live
  source — drop prices outside €5–€10,000 and outliers
  outside [median × 0.4, median × 2.5]; range = lowest–highest
  kept comp; suggested = median (lower middle for an even
  count), rounded to €5; lowest = suggested × 0.82, rounded to
  €5. Fewer than 4 usable comps → no suggestion. The derivation
  reproduces the Figma example exactly from the mock comps
  (€100–€180, €140, €115).
- `src/lib/boxie-price.ts` client (`suggestPrice`, never throws,
  15s timeout). `/publicar` calls it right after photo analysis
  and writes price/lowest/comps into the draft (0/0/[] when the
  route answers "none"); publishing never blocks on it.
  `SellDraft.comps: number[]` added
  (`src/lib/sell-draft.ts`, default = mock prices).
  `SellReview`'s `PriceRange` now draws its dots, range and
  slider bounds from `draft.comps`, so a live range changes the
  track, the dots and the "N similar listings" count in steps 1 and 3.

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/api/boxie/price-suggestion` listed.
- From this VM, OLX answers with a captcha page (bot block),
  so the route returns `source: "none"` with all values 0;
  invalid category → 400; `/publicar` → 200.
- From Lucas's Mac network, OLX loads real listings with no
  captcha (checked in his Chrome the same evening: "aparador"
  search, 1000+ ads, prices in the DOM) — the live path should
  answer when the server runs on the Mac, but that is **not
  yet confirmed from the running server**: Lucas to publish an
  item and check the terminal for `[pricing] OLX "aparador": N
  comps` and `live OLX Sideboards: €…` instead of `no live
  source answered, price left empty`. The embedded
  `__NEXT_DATA__` structure was not verified (the browser check
  could not read page source), so if the live path returns 0
  comps from the Mac, the parser needs adjusting to the real
  page structure.

**Still not built:** other marketplaces as sources (Vinted and
Wallapop APIs both returned 403 from the VM — also bot-blocked),
used-only filtering on the OLX search (the unfiltered search
mixes a few "new" listings in), and any caching of search
results.

### eBay Browse API as the Vercel-proof source (2026-12-09)

Lucas asked whether the price check would work once the
project is on Vercel. Answer: the OLX source almost certainly
not — Vercel runs on AWS datacentre IPs, the same kind the
OLX captcha page came from. So eBay was added as a second
live source (`src/lib/pricing-ebay.ts`): official Browse API,
OAuth client-credentials token (cached in memory, 2h),
`GET /buy/browse/v1/item_summary/search` with
`conditions:{USED},priceCurrency:EUR,buyingOptions:{FIXED_PRICE}`,
marketplace `EBAY_DE` by default (biggest EU marketplace,
EUR). Free: Developers Program costs nothing, Browse API
5,000 calls/day, no per-call fee; production access to the Buy
APIs needs a separate approval (~1 business day). Env vars
`EBAY_APP_ID` + `EBAY_CERT_ID` (+ optional
`EBAY_MARKETPLACE_ID`), documented in `.env.example`. The
route now tries eBay first, then OLX, and when neither
answers the price is left EMPTY for the seller to set by hand
(`source: "none"`, no mock fallback — Lucas's decision
2026-12-09), labelling the provider in the response
(`provider: "OLX" | "eBay"`). Two honest limits: Browse returns active listings
only, never sold prices, so eBay comps are asking prices; and
eBay has little used furniture in Portugal, so the comps are
German-market prices. **Live eBay path is untested — it needs
real production keys**, which Lucas has not created yet.
Verified 2026-12-09 without keys: build + lint pass, route
skips eBay (and OLX is captcha-blocked from the VM) and
returns `source: "none"` with all values 0.

## Boxie — phase 3: pickup confirmation, reminder, post-pickup (2026-12-09)

Lucas chose this right after the real-price work. Until now
the conversation's pickup ended at Figma's scripted seller
reply ("Sunday 22 it's the best day to me" / "Let's keep
9h-11h", hardcoded no matter which slots the buyer picked).

**How it works now**

- New state machine `src/lib/pickup.ts`: `none → proposed →
  confirmed → completed`, persisted in localStorage per
  conversation (`stoops:pickup-<id>`). The thread itself also
  persists (`stoops:chat-joao`), so a refresh keeps the pickup
  and the item card status.
- Buyer picks slots → Boxie sends them to the seller
  (`proposed`). The simulated seller confirms the FIRST
  proposed slot, in slot order — in the real version the seller
  picks in their own app. Boxie then tells the buyer the
  confirmed slot + location, and the listing becomes
  **Reserved** (item card shows it).
- Reminder: while the pickup is confirmed, the conversation
  shows a reminder card ("Reminder — pickup Sun 22 ·
  09:00–11:00, Estrela, Lisbon. Bring help…"). It is a card,
  not a push notification — real timed reminders need a server
  and notification permission, which the prototype has not.
- Post-pickup: the buyer taps **Pickup done** (listing →
  **Collected**, new `ListingStatus`, thread closes with
  Boxie's message) or **Something came up** (back to picking
  slots). `src/lib/boxie.ts` now answers "already collected"
  for Collected listings, hides them from `/boxie` search, and
  the `/api/boxie` guardrail also blocks calling a Collected
  item available.
- Transport is still OUT: no provider exists and flow H is
  diagram-only, so a transport question still escalates to
  the seller (unchanged from phases 1–2). Open decision, see
  the design doc.

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/mensagens/joao` → 200; `/api/boxie`
  "Ainda está disponível?" still answers the rules reply.
- The interactive flow (pick slots → seller confirms the
  first → Reserved → reminder card → Pickup done → Collected)
  was NOT tested end-to-end in a browser — it needs clicking
  through `/mensagens/joao` on localhost. Lucas to test it
  there. To reset the flow, clear localStorage keys
  `stoops:chat-joao` and `stoops:pickup-joao` in the browser
  devtools.

**Still not built (phase 3, real version):** a real seller
side (confirmation in the seller's own app instead of a
simulated seller), server-side pickup records and timed push
reminders, transport, server-side conversation log/database,
real auth/payments.

## Boxie — sell assistant inside the publish flow (2026-12-09)

Lucas asked whether the publish flow needs an LLM assistant
that answers intelligently when the user types during the flow.
Until now it did not have one: the opening chat answered with
a canned line ("Great! Upload the pictures…"), and the
composer in the review steps (ActionTray, steps 4–5) was a
no-op — typing did nothing at all.

**How it works now**

- New route `POST /api/boxie/sell-assistant` (`{ message,
  draft }` → `{ reply, patch, source }`). It uses the same
  Groq model as the chat and photo analysis (shared
  `callChatModel`), with the current draft in the system
  prompt. The model answers JSON (`{ reply, patch }`); the
  patch is validated server-side in `src/lib/sell-patch.ts`
  before anything is applied — the model never writes to the
  draft directly. Allowed: title, description, category,
  material, condition, dimensions, brand, weight, price,
  lowest, urgency, the four trust toggles. Never: comps (from
  marketplace searches), pickup days/slots (the seller picks
  them in steps 4–5), highlights (from the photo analysis).
  `lowest` is kept below the asking price; 0/0 stays valid
  ("not set yet").
- No key / model failure / bad JSON → a rules fallback that
  handles the common commands deterministically: "set the
  price to €120", "lowest €100", "the condition is very
  good", "title is …", "what's the price?" (answers from the
  draft + the comps range). Anything else gets a reply
  listing what Boxie can change. Publishing never blocks on
  the model.
- Client `src/lib/boxie-sell-assistant.ts` (`askSellAssistant`,
  never throws). Wired in two places:
  - `SellChat` (opening chat): the assistant answers from the
    draft and can patch it ("it's a desk, good condition"),
    then the flow still advances to the photos step after
    1.4s. If the call itself fails, the old canned line
    still shows.
  - `SellReview` steps 4–5: the tray composer now calls the
    assistant; the reply shows under Boxie's step message and
    the patch is applied to the draft live.
- Still dead, deliberately: the composer on the analysing
  screen (7a) — the screen lasts seconds and has no thread
  to show a reply in; and the photos step's composer, which
  advances the flow (its Figma role is "continue").

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/publicar` → 200.
- Route tested without a key (rules fallback): "set the
  price to 120" → "Done — the price is now €120.",
  patch `{price: 120}`; "the condition is very good" →
  patch `{condition: "Very good"}`; "what is the price?" →
  "The price is €140, and the lowest you'd accept is €115.
  Similar sideboards are selling for €100–€180."; "set the
  price to 99999" → rejected, no patch, helpful reply.
  (First test run caught a bug: the replies read "€1"
  because `formatPrice` takes cents while draft prices are
  whole euros — fixed with a local `eur()` helper.)
- The model path is untested — it needs the Groq key already
  in `.env.local` on the Mac; the click-through (type in the
  chat, type in step 4/5) was NOT tested in a browser.
  Lucas to test on localhost.

## Sell assistant — pickup days fix + real chat thread (2026-12-09)

Lucas tested it and hit a real bug: he asked to add Tuesday
morning to the pickup slots and Boxie refused, inventing a
reason — "the current draft only has Sunday and Monday
available" and "update your availability in the app
settings". Neither is true: the draft had Sat + Sun, and
there is no such settings screen. Root cause: days/slots
were deliberately left OUT of the patch allowlist, so the
model could not do it and made up an explanation instead of
saying so.

**Fix**

- `src/lib/sell-patch.ts` now allows `days` (PICKUP_DAYS
  keys) and `slots` (day key → TIME_SLOTS labels), validated
  the same way as everything else: unknown days/times are
  dropped, slots for removed days are dropped, a patched day
  list replaces the old one and keeps the slots of the days
  that stay.
- The route's system prompt now says explicitly that Boxie
  CAN change pickup days and times, with the day keys, the
  time labels and an example ("Tuesday morning" = `T 17` +
  "Morning · 9–12"), and that it must never invent app
  settings, screens or features that do not exist — if it
  cannot do something, it says so plainly.
- The rules fallback handles the same commands
  deterministically (EN + PT): "add Tuesday morning",
  "remove Sunday", "I'm also free on Wednesday evening".

**Real chat, like Muse here**

Lucas asked whether the AI can work as a chat, the way he
uses Muse. Yes — and it now does, within what the app
allows. The sell assistant was single-shot: each message
started from zero. Now the client sends the thread so far
(last 10 turns) with every message, so "add Tuesday too" or
"make it cheaper" refers to what was already said, and the
review steps show the whole thread (your message + Boxie's
reply, one after another) instead of only the last reply.
The opening chat already was a thread and now sends its
history too. What Boxie can do in the app is narrower than
Muse here: it answers from the draft and changes the draft —
it cannot invent features, and in the prototype the thread
lives only in the page (no server log yet).

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/publicar` → 200.
- Route tested without a key (rules fallback): "add Tuesday
  morning" → "Done — Tuesday morning is now in your pickup
  slots.", patch `{days: ["T 17", "S 21", "S 22"], slots:
  {"T 17": ["Morning · 9–12"], "S 21": […], "S 22": […]}}`
  — the days already picked stay. "remove Sunday" →
  `{days: ["S 21"]}`, Sunday slots dropped. History is
  accepted alongside the message.
- The model path with history is untested — needs the Groq
  key on the Mac; the click-through was NOT tested in a
  browser. Lucas to test on localhost: ask for Tuesday
  morning in step 4, then "add Wednesday evening too" and
  check both land in the slots.

## SellChat — intent routing + out-of-scope questions (2026-12-09)

Lucas found that starting any conversation other than the
three options jumped straight to the photos step, and asked
for a Boxie introduction with the features instead — and
that an out-of-context question ("Quantos graus está em
Lisboa?") should get "I don't have information about that"
plus the features again.

**How it works now**

- The sell-assistant route classifies every message:
  `sell` (sell something, change the listing, ask about it),
  `find` (find/buy something), `give` (give something
  away), `other` (anything else: weather, news, general
  knowledge). The model returns the intent in its JSON; the
  rules fallback classifies by EN+PT keywords. The prompt
  also tells the model that an "other" message gets a reply
  saying Boxie has no information about that, listing what
  it can do, with no patch.
- `SellChat` routes on the intent, after the typing
  finishes: only "sell" advances to the photos step;
  "find"/"give" go to the Boxie search (`/boxie`, same as
  tapping those picker rows); "other" stays in the chat and
  the picker — Sell something / Find something / Give
  something away — shows again under the thread, so the
  features are presented again instead of the photos step.
  The welcome screen itself is unchanged (Figma 2a).
- The review steps ignore the intent (they use reply +
  patch only), so nothing changes there.

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/publicar` → 200.
- Route tested without a key (rules fallback): "Quantos
  graus está em Lisboa?" → intent `other`, "I don't have
  information about that — I can help you sell something,
  find something, or give something away. What would you
  like to do?"; "I want to sell my green sideboard" →
  `sell`, upload reply; "I am looking for a desk under 200
  euros" → `find`, search reply.
- The model path's classification and the click-through
  were NOT tested in a browser. Lucas to test on
  localhost: type the weather question in the opening chat
  and check the picker comes back instead of the photos
  step.

## Each account has its own local data (2026-12-10, 13:52)

- Lucas created a second account and saw the first account's
  data in it (published listings). Every account on the device
  used to share one localStorage key, so listings, favourites,
  the João thread, pickup state and the Boxie log leaked across
  accounts. New shared helper `accountKey(userId, base)` in
  `src/lib/account-storage.ts` (`stoops:<base>:<account-id>`,
  `stoops:<base>:guest` when logged out): listings
  (`user-listings.ts`), favourites (`FavoritesContext`, which
  moved inside `<AuthProvider>` in `layout.tsx` so it can read
  the account), the João thread + pickup
  (`mensagens/[id]/page.tsx`, `pickup.ts` — the thread loads
  when the session is known, via React's adjust-during-render
  pattern, so each account gets its own conversation), and the
  Boxie log (`boxie-log.ts`, via the `userId` threaded through
  `askBoxie`/`analysePhotos`). Guests share the "guest" key.
  Language and the place-name cache stay shared: device
  preferences, not account data. Supabase was already
  per-account (seller_id), so no server change.
- Migration: the old shared listings key (`stoops:anuncios`)
  is read once per account — listings whose seller matches
  the account (name/username/email) and guest publishes
  (seller "You") move to the account's own key; other
  accounts' listings stay and migrate when their account
  signs in. Favourites, the thread, pickup and the log do not
  migrate (no owner signal) — each account starts fresh, and
  the old keys stay on disk, unread.

## Profile tab needs login (2026-12-10, 13:38)

- Lucas: tapping You in the bottom nav while logged out must show
  the login screen. The nav link now goes through the same `gated`
  helper as Saved and Messages (`/login?returnTo=/perfil`), and
  `/perfil` itself has the `useRequireAuth` page guard, so a direct
  link is redirected too and the user comes back after signing in.
  The Figma demo profile no longer renders on this route; the
  profile sub-routes are unchanged (reached from /perfil, so a
  guest cannot get to them through the UI).

## "Marta" is the logged-in user's name, everywhere (2026-12-10, 05:35)

- Lucas: the demo persona "Marta" was standing in for the
  logged-in user in several places; the name must be the
  logged-in user's name. New shared hook `useFirstName`
  (`src/lib/use-first-name.ts`, from the account's full
  name): Boxie welcome (`/boxie` and the sell chat),
  home avatar label, profile heading, report-sent notice —
  all greet the user by their first name. A logged-in user
  without a name on file (e.g. an account created manually
  in Supabase Auth) gets the greeting without a name, never
  "Marta". Guests keep the Figma demo "Marta" (there is no
  logged-in user to name).
- The profile row (1e) and public profile (2e) show the
  account's name instead of the "Marta Silva" fallback:
  full name, then username, then the email handle — "Marta
  Silva" only for the logged-out demo. The 1e card's
  aria-label takes the same name (`perfil.ariaCard` is now
  a `{name}` template).
- Deliberately NOT changed: the mock sellers in the
  catalogue ("Marta S.", "João P.") are other people's
  listings, so the detail page keeps showing them; a
  listing the user published already shows their own name.
  The logged-out demo ("Hi, Marta", Marta's photo) stays
  as drawn in Figma, and "Marta Silva" stays as the example
  in the signup full-name placeholder.

## Time shortcut chips toggle (2026-12-10, 01:19)

- The four chips below the time slots (step 5: Any time,
  Mornings only, Afternoons only, Evenings only) are real
  toggle chips now, using the Figma chip component: a chip
  is marked (ink) when every picked day holds exactly its
  slots — so marking follows manual picks too, not just
  taps. Tapping a marked chip clears all times (toggle
  off); tapping an unmarked one applies its slots to every
  picked day. They were one-shot setters with no marked
  state before.
- Visual, corrected 2026-12-10, 01:23 from Figma 15a
  (node 93:7365, "Suggestions"): the selected state is NOT
  ink — it is peach #eed3bb (`bg-tile-peach`) with a
  terracotta edge #c4552e (`border-accent`) and medium ink
  text; unselected is surface #f6f3ef with regular ink text
  and no edge. Both 36px, 12px side padding, 13px/18px,
  row gap 6px. New local `SuggestionChip` component — the
  shared `Chip` (ink selected) is untouched because it
  matches the urgency chips in 14a/15a. The time-slot
  chips (44px, ink selected) already matched Figma and
  were not changed. Figma draws only "Any time" and
  "Evenings only" here; "Mornings only" / "Afternoons
  only" were added at Lucas's request and share the same
  style.

## Preview Edit goes to the fields form (2026-12-10, 01:25)

- The preview's Edit button goes straight to the fields
  form (review step 1, form open), skipping the summary;
  Save or Cancel there returns to the preview — not to
  the photos step and not through steps 2–5. Wired with
  `fromPreview` on SellReview and a separate
  `onEditFields` prop on SellPreview; the top-bar back
  arrow still goes to the review steps as before. The
  normal flow (photos → analysing → review) is
  untouched: it starts at step 1's summary.

## Manual fill-in re-enabled (2026-12-10, 04:39) — reverted 05:03

- The temporary revert from 03:15 is over: Lucas confirmed at
  03:30 that a published listing saved to Supabase (row +
  photos), so the database test the revert was for has passed.
  A failed photo analysis (e.g. Groq 429) no longer falls back
  to the example draft: `publicar/page.tsx` blanks the example
  fields with `blankExampleFields`, skips the price suggestion,
  and passes `noAnalysis` to `SellReview`, which opens step 1
  on the fields form with `review.msg1NoAnalysis`. The no-photos
  ("fill in the details yourself") path gets the same treatment.
  The 03:15 "TEMPORARY" comment in `publicar/page.tsx` is gone.
- REVERTED 2026-12-10 05:03: Lucas asked to keep the draft
  working ("não, deixa o rascunho ainda funcionando"). The
  failure and no-photos paths fall back to the example draft
  again, with the price suggestion still running for it, and
  the "TEMPORARY" comment is back. The re-enable had already
  reached the Mac (via the prototype chat's 05:02 sync of the
  retry-guard fix), so the revert was applied to the Mac file
  too and verified identical to the workspace. The manual
  "fill in the details yourself" LINK still opens the blank
  form directly — that is separate, and stays.

## Detail hero: parallax kept, shrink removed (2026-12-10, 04:32)

- Lucas, on the detail page: keep the parallax (photo fixed
  behind while the sheet rises over it) but the photo should
  not shrink. `ListingDetail` no longer uses `useHeroShrink`:
  the sticky hero + sheet overlap stay (pure CSS), the
  `scale(1 - 0.12 * shrink)` transform and the
  `will-change-transform` hint are gone, so the photo keeps
  its size while the sheet covers it. The publish preview
  still shrinks (same shared hook) — remove it there too if
  Lucas asks.

## Chat-set pickup hides the chips; date-only jumps to the hours (2026-12-10, 04:07)

- Lucas typed the date + time in the step-4 composer ("dia
  18 de dezembro, somente a noite") and the urgency/day
  chips still showed below Boxie's confirmation. New
  `chatPickup` flags in `SellReview`, set only by assistant
  patches in the review session — and, on a fresh entry, from
  days/slots the opening chat already patched in (the pills
  UI hasn't been shown yet, so those could only come from
  the chat; a remount from the preview does not re-derive
  them, so days picked by tapping stay visible):
  - date + time typed → the step-4 urgency/day chips and
    the step-5 time-slot chips + shortcut chips hide; the
    tray summary + Continue stay.
  - date only typed → the flow jumps to step 5, so the hours
    show (its time slots), instead of leaving the date chips
    on screen.
  - time only typed → the date chips stay, so the date can
    still be picked.
- Route-verified: "add Friday evening" → patch
  `{days, slots}` (chips hide); "Friday" → patch `{days}`
  with empty slots (jump to step 5). The model path on
  Lucas's Mac already parsed "18 de dezembro, somente a
  noite" into the same shape.

## Review step 1 shows the seller's real place (2026-12-10, 04:04)

- The publish save and the preview already used the real
  place (prototype chat, 04:02), but the review step-1
  summary chip still showed the hardcoded "Estrela, Lisbon ·
  area only" from `review.area`. The key is now a template
  (`{place} · area only` / `{place} · só a zona`), `SellReview`
  takes the same `location` prop the preview already has, and
  `publicar/page.tsx` passes it the real place (`placeName`
  from the saved coordinates, "Estrela, Lisbon" while there
  is none). The saved listing, the preview and the review
  summary now all show the same place.

## Home mosaic fills like a stack (2026-12-10, 03:39)

- The first version only replaced the mosaic's first tile
  with the newest published listing; Lucas wants the stack
  behaviour: the last published item stays first and the
  others shift one slot down. The mosaic is now 11 slots in
  reading order (the 3×3 rows, then the two tiles of row 4;
  the "See all" promo cell stays fixed): published listings,
  newest first, take the first slots, and the Figma mocks
  fill the rest in their original order. With no published
  listings the mosaic is exactly Figma's. With more than 11
  published listings only the 11 newest show on Home; the
  rest are still in Explore.

## Listing sync logs its failures (2026-12-10, 03:24)

- Lucas published and nothing appeared in Supabase. The sync
  was best-effort and silent, so there was nothing to debug
  with. `saveListingToSupabase` now logs: `[listings] saved
  <id> to Supabase` on success, `[listings] insert failed:
  <reason>` / `photo upload failed:` / `min price save
  failed:` on failure, and `[listings] Supabase not
  configured` when there are no keys. Publishing as a guest
  logs `[listings] guest publish — local only`. The most
  likely causes for the empty table: `listings.sql` not run
  yet (no tables/bucket), publishing while logged out
  (guests stay local), or the dev server not restarted after
  the sync code landed.

## Newest published listing first on Home (2026-12-10, 03:18)

- After uploading, the seller's item now takes the mosaic's
  first tile on Home (Lucas, 2026-12-10): `page.tsx` reads
  `useAllListings()` (local first, then Supabase, then the
  mocks) and, when the first item is a published listing, it
  replaces the first tile of the first row. With no published
  listings the mosaic is exactly Figma's. The rest of the
  mosaic is untouched. The tile links to the listing's detail
  page, which already resolves local + remote listings.

- Manual fill-in TEMPORARILY DISABLED (2026-12-10, 03:15):
  Lucas wants the example-draft fallback back for now, just
  to test whether listings save to Supabase — a failed
  analysis falls back to the example draft again, as before
  the 03:09 change. The manual fill-in code stays in place
  (`blankExampleFields` in sell-draft.ts, the `noAnalysis`
  prop on SellReview, `review.msg1NoAnalysis`): to re-enable
  it, blank the example fields on failure, skip the price
  suggestion, and pass `noAnalysis` to SellReview (the
  exact steps are in a comment in publicar/page.tsx).

## Manual fill-in when photo analysis fails (2026-12-10, 03:09)

- Lucas hit Groq **429** on photo analysis (free tier: each
  3-photo analysis uses ~7k of the 8k tokens/minute budget;
  Groq itself and the model were up). Until now any analysis
  failure fell back silently to the example draft (the sage
  sideboard) — the seller would review and publish the
  example's data. Now, when the analysis fails, the seller
  fills the listing in by hand instead (Lucas, 2026-12-10):
  - `blankExampleFields` in sell-draft.ts blanks every field
    the analysis would have set — title, description,
    category, material, condition, dimensions, brand,
    weight, highlights — but only when it still holds the
    example value, so anything the seller already told
    Boxie in the chat is kept.
  - The analysing step no longer runs the price suggestion
    on failure either (it searched with the example's
    category/title); price stays 0 for the seller to set.
  - Review step 1 opens directly on the fields form with
    blank fields, and Boxie's message says the analysis
    failed and to fill in the details (`review.msg1NoAnalysis`,
    EN+PT). The "fill in the details yourself" path (no
    photos) gets the same treatment.
  - The form's Save stays disabled until title, category
    and condition are filled — in the analysed flow these
    are always filled, so nothing changes there.
  - Publishing a hand-filled listing no longer writes
    "0 × 0 × 0 cm", an empty brand or 0 kg: blank values
    stay blank.
- Known gap: the validation is form-level only — a seller
  who cancels the form can still walk through the steps
  with blank fields. Required-field validation on the
  whole flow is a follow-up.

## Listings saved in Supabase (2026-12-10, 02:49)

- Published listings now sync to Supabase, not just
  localStorage. New `supabase/listings.sql` (run once in the
  SQL Editor, like profiles.sql):
  - `public.listings` — title, description, category,
    material, condition, dimensions, brand, weight, price,
    urgency, pickup summary/days/slots, toggles, highlights,
    location, status, seller name/since (denormalised:
    profiles rows are only readable by their owner, so the
    catalogue cannot join them), image URLs. RLS: anyone
    reads, only the seller writes their own rows.
  - `public.listing_private` — the seller's minimum price
    only, so it is never readable by buyers through the
    public table (Boxie negotiates with it, never shows
    it). RLS: seller only. No minimum set (0) means no row:
    Boxie escalates offers instead of countering.
  - Storage bucket `listing-photos` (public) + policies:
    anyone reads photos, only the seller uploads to their
    own `<user-id>/<listing-id>/…` folder.
- `src/lib/listings-db.ts`: `saveListingToSupabase` (photos
  → Storage, row → listings, minimum → listing_private;
  never throws) and `loadRemoteListings` (newest first; the
  minimum is attached only to the current user's own
  listings, so a buyer's catalogue never carries another
  seller's minimum).
- Publish (`/publicar`): the listing id is now a UUID shared
  by both copies; local save still happens first and the
  "It's live" screen shows at once, then the Supabase sync
  runs in the background for logged-in sellers (guests stay
  local-only). Publishing never blocks on the network.
- Catalogue (`useAllListings` in user-listings.ts): local
  first, then Supabase (any device), then the 12 mocks;
  same id appears once, local copy winning (its photo is a
  data URL that renders offline). Wired into Explore and
  Favourites; the detail page (`UserListingDetail`) also
  resolves remote listings. Home mosaic stays the
  Figma-curated mocks.
- Still open: Boxie search reads the mock catalogue only
  (remote listings are not searchable by Boxie yet);
  Reserved/Collected status changes from the pickup flow
  are local-only for now; the listing location is still
  the hardcoded "Estrela, Lisbon" (the profile's real
  place name is not stored yet).
- Lucas still has to run `supabase/listings.sql` once in
  the SQL Editor — the tables and bucket only exist in his
  project after that run.

## Quick-check toggles start OFF (2026-12-10, 02:31)

- "Is it stable?", "Smoke-free home?" and "Pet-free home?"
  came ON by default (`stable`/`smokeFree`/`petFree: true`
  in the default draft). They now start OFF (Lucas,
  2026-12-10): the seller turns on only what they can
  confirm, so a listing never claims those by default.
  The toggles still work the same, and the sell assistant
  can still set them via patch.

## Signup error feedback per case (2026-12-10, 02:21)

- Every account-creation failure now has its own title +
  body instead of one generic "signup failed" Notice:
  - Validation (inline, per field): required, username
    format/taken, birth date in the past, email invalid/
    registered, password weak — unchanged, already specific.
  - Rate limit (429): "Demasiadas tentativas" + the wait
    message (`auth.rateLimitedTitle` / `auth.rateLimited`).
  - Network failure: "Sem ligação" (`auth.networkError*`) —
    `signUp`/`resendConfirmation` had no try/catch, so an
    offline submit left the button stuck on "Creating…"
    with no feedback at all; both now return
    `network-error`, and the username-availability check
    fails open to it.
  - Generic signup failure: its own title
    (`auth.signupFailedTitle`).
  - Not configured: the setup Notice, not an error.
  - Resend (check-email screen and login "not confirmed"):
    its own "Não foi possível reenviar o link" feedback
    (`auth.resendFailed*`); a failed resend no longer
    claims the link was sent.
  - Activation link (`/auth/callback`): the old screen said
    "link expired" for every failure, including a network
    error (which used to hang on "Confirming…" forever)
    and a missing Supabase setup. Now three screens:
    invalid/used link (`auth.linkInvalid*`, pointing at
    the login screen where resend lives), network failure,
    and setup. The reset-password link keeps the old
    "expired" copy (`auth.linkExpired*`), which is correct
    there.

## Signup rate limit (429) surfaced in the UI (2026-12-10, 02:18)

- Lucas deleted the user in both places and re-registered,
  and the signup request came back **429** from Supabase Auth.
  It is not one limit but three buckets: auth emails are
  capped **per project at 2/hour on the built-in provider**
  (confirmation, reset, magic link and invite share it), so
  the 01:57 signup + a resend/re-signup used it up — a
  different email would hit the same wall; signup/sign-in
  requests are capped **per IP at 30 per 5 minutes**; and the
  same address cannot request again within **60 seconds**.
  The fix is to wait for the hour to reset; for the product,
  custom SMTP (Resend free tier) lifts the cap to 30/hour,
  raisable under Authentication → Rate Limits.
- `AuthContext.signUp` and `resendConfirmation` now map a 429
  (status or message) to a `rate-limited` error, and the
  signup form shows `auth.rateLimited` (EN+PT) instead of the
  generic failure. The resend button no longer claims the link
  was sent when it failed — a failed resend now shows the
  error on the check-email screen too.

## Email on profiles (2026-12-10, 02:07)

- `public.profiles` had no email column (the login RPC read it
  from `auth.users` instead). Added `email text` to
  `supabase/profiles.sql` (CREATE TABLE + idempotent
  `ADD COLUMN IF NOT EXISTS` for the existing table), plus a
  backfill that copies the email from `auth.users` into rows
  where it is null. New accounts get it from the upsert in
  `AuthContext.ensureProfile` (`u.email`), and the `Profile`
  type carries `email: string | null`. Lucas still has to run
  the file once in the SQL Editor — the column only exists in
  his project after that run; the same run backfills his
  existing account.

## Home location chip shows the real place (2026-12-10, 02:03)

- The "Arroios, Lisboa" chip on Home was hardcoded. It now
  reads the coordinates saved in /localizacao (profile
  latitude/longitude) and resolves them to a "Neighbourhood,
  City" name via a new `GET /api/reverse-geocode`, which calls
  OpenStreetMap Nominatim — free, no key, server-side so the
  request carries a proper User-Agent. Lisbon freguesias come
  back as `village` in the address (Arroios), not `suburb`,
  so the area chain is suburb → neighbourhood → village →
  city_district → quarter → borough. Names are in Portuguese,
  matching the hardcoded chip they replace. The name is cached
  in localStorage (`stoops:place-name`, keyed by rounded
  coords); any failure returns null and the chip keeps
  "Arroios, Lisboa". The aria-label uses the dynamic name too
  (`home.ariaLocation` with a `{name}` placeholder, EN+PT).
- Caveat: the chip can only show the real place once the
  location step actually saves coordinates — while the
  permission still fails on Lucas's Mac, the profile has no
  coords and the chip keeps the default.

## Password visibility toggle (2026-12-10, 01:50)

- Every password field has an eye toggle now (Lucas,
  2026-12-10): login, signup, new password and confirm
  password. It lives in the shared `AuthField`, so all
  four fields got it from one change — the eye flips the
  input between `password` and `text`, shows the
  eye-slash icon while visible, and keeps focus in the
  field (the toggle swallows mousedown). Heroicons
  outline eye / eye-slash added to `icons.tsx`; labels
  are `auth.showPassword` / `auth.hidePassword` (EN+PT).
- Eye spacing (2026-12-10, 01:55): the eye button is
  20px wide, so the icon sits exactly 8px from the
  field's right edge (box `pr-2` on password fields).
- Focus border on the field, not the input (2026-12-10,
  01:56): the global `:focus-visible` outline (3px
  terracotta) was drawing inside the field box, around
  the input — it beat Tailwind's `outline-none` because
  it is unlayered CSS. The auth field now draws the
  focus border on the box itself (`focus-within:
  border-accent`), and a scoped rule in `globals.css`
  (`.auth-field input:focus-visible { outline: none }`)
  suppresses the inner outline. Same accent border,
  now on the right element.

## Sell reply no longer repeats in the chat (2026-12-10, 01:33)

- Bug Lucas found: typing "quero vender um sofá" (or any
  sell message) showed Boxie's message twice — the
  assistant's reply in the chat ("Ótimo! Carrega as
  fotos…") and then the photos-step message ("Boa! Envia
  as fotos…"), which say the same thing. The assistant
  call still runs (intent + patch are kept), but for a
  sell intent SellChat no longer appends the reply: it
  advances straight to the photos page, where the message
  appears once, together with the photo options. Find /
  give / greet / other still get their reply in the chat
  as before.

## Sell flow: composer chat, sticky headers, staged steps, price tap (2026-12-10, 00:58–01:00)

- The picker chips fade in while Boxie's presentation types
  (2026-12-10, 01:11): the chips mount the moment the
  reply starts typing, so the 0.45s fade runs at the same
  time as the text — they no longer pop in all at once.
- Review step 1's message (2026-12-10, 01:13) is now
  "Móvel identificado. Se precisares de mudar alguma coisa,
  toca em Editar." — Lucas's wording, polished: the old
  "É isto que eu vejo. Toca em qualquer coisa para mudar."
  did not say what Boxie had done.
- Photos-step composer is a chat now, not a Continue: a
  sell-related message replays the intro — Boxie's message
  types again and the photo options fade in, like a page
  refresh. Anything else gets the can't-help reply
  (`photos.cantHelp`) + the two options, Encontrar algo /
  Oferecer algo, which go to the Boxie search. Classified by
  local keywords (find/give win first, so "quero encontrar
  uma mesa" is not sell), mirroring the sell-assistant
  classifier — no route call, so the reply is instant.
- The tray composer's Send no longer advances the flow;
  Continue (2 photos) is the way forward. The 8a error card
  can no longer be reached, so "Fill in the details
  yourself" moved to a quiet link under the tip — deliberate
  addition, Figma draws it only in 8a.
- Headers stay fixed: every top bar in the sell flow
  (chat, photos, analysing, review, preview-live) and in
  the Boxie chat and the conversation is `sticky top-0`
  with a page background, so it never scrolls away. The
  preview's top bar over the hero photo is untouched (it is
  positioned over the image, not a chat header).
- The photos intro (message types, then options fade in) is
  replicated in the other steps: each review step's Boxie
  message types on first entry (once per step per review
  session — going back shows it at once) and the step's
  content fades in after; the analysing screen fades in as
  a whole (a loading state has no Boxie message to type);
  the published preview fades the celebration in, types
  Boxie's update, then fades the tags and footer in; the
  unpublished preview fades its section, chip and footer in
  on mount.
- Suggested price value is tappable: in review step 3 the
  big asking-price value opens the Edit price sheet exactly
  like the Edit price button (shared `openPriceSheet`,
  underline on hover). Only the asking price — the lowest
  stays plain text.

## Continue needs 2 photos (2026-12-10, 00:42)

- The photos step asks for 2–5 photos, so Continue stays
  disabled until the second upload: the tray Continue and the
  camera's "Seguinte" both need `photos.length >= 2`. The
  composer's Send still advances with one photo and shows the
  8a error card with none, as before — the 8a card's copy is
  about unreadable photos, not a minimum count, so it is not
  reused for the 1-photo case.
- The tray Continue is olive (tile-olive #5F6B4C, white text)
  from 2026-12-10, 00:46 — the 4d Confirm colour, not ink.

## Typing slowed down (2026-12-10, 00:41)

- Boxie's typing effect was too fast: one tick every 28ms is
  now 45ms per word (long replies still reveal 2 words per
  tick above ~120 words, finishing in ~3–5s). Shared by the
  chat, the sell flow and the review thread; `typingDurationMs`
  follows automatically, so the chat's advance timing and the
  photos intro need no change.

## Sell tap goes straight to the photos page, staged (2026-12-10, 00:36)

- Tapping "Vender algo" in the SellChat picker jumps straight
  to the photos step (5a) — no assistant call, no reply in the
  chat — as Figma's comment says. This reverts the
  bubble + reply first behaviour Lucas asked for on 2026-12-09:
  the tap kept showing Boxie's presentation in the chat instead
  of the sell flow.
- The photos page stages the arrival: Boxie's message
  ("Boa! Envia as fotos…", `sell.great`) types out with the
  typing effect, and only when it finishes do the photo options
  appear — the card (Tirar fotos / Galeria), the tip and the
  tray — with a 0.45s fade-in (`.fade-in` in globals.css,
  instant under prefers-reduced-motion). TypingMessage gained
  an optional `onDone` callback for this.
- The intro plays only the first time the step is entered in
  a flow (`animateIntro` / `onIntroDone` in page.tsx): coming
  back from review shows everything at once. Direct entry
  (`?entry=sell`) has no history and no intro, unchanged.
- Find/give taps still post the bubble and get a reply before
  going to the Boxie search; typed sell messages still go
  through the assistant and advance after the reply types.

- A tap is a UI action, not a conversation (2026-12-10,
  00:14): forcing the intent was not enough — the reply
  *text* still came from the model, which could greet the
  user back even with the intent forced to sell, so the
  presentation kept appearing on a "Vender algo" tap.
  Now, when the body carries an `intent`, the route
  answers from the rules without calling the model at all:
  the reply is the exact text for that option, in the
  user's language. The presentation therefore only ever
  appears when the user actually greets or asks for help.
  Typed text is still classified by the model or the rules.

## Picker tap carries its intent (2026-12-10, 00:03)

Lucas: tapping "Vender algo" showed Boxie's presentation
again instead of the sell flow.

**Root cause**

A tap is not free text, but it was treated as one: the
chip's label went to the model for classification, and the
small model sometimes read "Vender algo" as a greeting —
the prompt's greet example is "Preciso de ajuda para
vender meu móvel", which primes "vender" + vagueness as a
greeting. The rules fallback classified it right (sell);
the model path did not.

**Fix**

- The tap now carries its intent: `SellChat.pick` sends
  `send(title, id)`, the client (`askSellAssistant`) posts
  it as `intent`, and the route trusts it — in the system
  prompt ("the user tapped a picker option, the intent is
  sell"), as the response intent, and in the rules fallback
  (no classification). Typed text is still classified.
- The model prompt also names the exact option labels as
  sell/find/give examples, and says a short option tap like
  "Vender algo" is sell, not greet.
- Rules gaps found by testing the PT labels (same family
  of bug, also fixed): "Oferecer algo" was `other` (no
  "oferecer" in the give keywords) and "Encontrar algo"
  was `other` (no "encontrar" in the find keywords), in
  both the sell-assistant classifier and `replyForBoxie`
  (which also missed "à procura" in "Estou à procura de
  algo", the /boxie find tap). All added.
- The `/api/boxie` model prompt had no sell/give
  guidance, so the model could freestyle a presentation
  there too: it now says what to answer when the user
  wants to sell or give something away.

**Verification (2026-12-10, dev server on port 3003)**

- Build + lint pass; `/publicar` → 200, `/boxie` → 200.
- Route tested without a key (rules fallback): with a
  forced intent, all three taps return the right intent
  and reply; free text "Vender algo" → `sell`,
  "Encontrar algo" → `find`, "Oferecer algo" → `give`,
  "Olá" → `greet`, weather → `other`; `/api/boxie`
  "Estou à procura de algo" returns search results and
  "Quero oferecer algo" the give reply.
- The model path with a forced intent is untested from
  the VM (no key) — Lucas to test on localhost: say
  "Olá", tap "Vender algo" on the chips, and check the
  flow goes to the photos step instead of the
  presentation.

## Boxie system prompt doc v0.1 — analysis + small batch (2026-12-09)

Lucas wrote a Boxie system-prompt doc (v0.1, from the FigJam
"CMU (Official)" board) and asked Muse to analyse what
makes sense, without replacing rules already created. The
doc lives at `~/workspace/user/files/Boxie___System_Prompt__v0.1___export.md`.

**Analysis given (2026-12-09, no code changed)**

- Most of the doc already exists in the code: never invent
  facts (three prompts + guardrails), never publish without
  confirmation, estimated dimensions, zero price with no
  comps, escalate when data is missing, no transport or
  payments, and the "O que queres fazer hoje?" greeting.
- The doc is one prompt; the code has three (chat,
  sell-assistant, analyse-photos) + rules fallbacks, so the
  doc's sections distribute across them rather than being
  pasted as one block.
- The one real conflict is negotiation (§4.4): the doc says
  Boxie only *suggests* accept/decline/counter to the seller
  and never decides alone; the code auto-accepts at/above
  asking and auto-counters at the midpoint (the v1 design
  doc's rule). Adopting the doc needs a seller side that
  does not exist yet. Decision left open — keep
  auto-negotiation for now.
- Language: the doc is written in PT-BR ("você", "pra mim");
  the app's Portuguese is PT-PT with "tu". Pasting the doc's
  examples would switch Boxie's accent. Decision left open —
  keep PT-PT/"tu" unless Lucas says otherwise.
- [A PREENCHER] items answered from the prototype: the §8
  capabilities table (image analysis, listing data, comps,
  calendar and listing status exist; notifications only
  halfway — reminder card, no push; profile/reputation in
  the data but unused by Boxie; voice input does not exist)
  and the §6 technical format (JSON — already what the
  prompts use). Still open: product stage and fee (§2),
  emojis (§5), Câmara monos collection as a last resort
  (§4.6).

**Small batch applied (2026-12-09, Lucas approved)**

1. Tone "vizinha prática" — one line in the chat prompt
   (`/api/boxie`) and the sell-assistant prompt: practical
   neighbour who knows furniture, fast to the next step,
   warm and light, honest about defects, no jargon, no
   over-enthusiasm, no long texts, no eco-lecture.
2. No empty adjectives — the photo-analysis prompt's
   description field now forbids "beautiful" / "unmissable".
3. Buyer disclosure — the chat prompt now says the buyer
   talks to Boxie, the listing's assistant, never as if
   Boxie were the seller.

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/publicar` → 200.
- Routes tested without a key (rules fallback): `/api/boxie`
  availability question → rules reply; sell-assistant
  "Olá" → `greet` with the Portuguese presentation. The
  three additions only affect the model path, which is
  untested from the VM — Lucas to test on localhost with
  the Groq key.

## Picker options post as the user's message (2026-12-09)

Lucas: when he taps "Sell something", "Find something" or
"Give something away", the reply bubble must read the same
as the option.

**How it works now**

- `SellChat.pick` no longer jumps straight anywhere: it
  sends the option's title as the user's message
  (`send("Sell something")`), Boxie answers it like a typed
  message, then the flow routes on the intent — sell → the
  photos step, find/give → the Boxie search. The
  `onSellDirect` prop is gone (SellChat and
  `publicar/page.tsx`).
- Deliberate change from Figma: the Figma comment on 2a
  says tapping "Sell something" jumps straight to the photos
  step (5a). Lucas asked for the bubble + reply first
  instead, per his standing rule that divergences are told,
  not silently made.

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/publicar` → 200, `/` → 200.
- Route tested without a key (rules fallback): "Sell
  something" → `sell` + "Great! Upload the pictures…";
  "Find something" → `find` + the search reply; "Give
  something away" → `give` + the give reply.
- The click-through in a browser was NOT tested. Lucas to
  test on localhost: tap each of the three options and
  check the bubble shows the option text, Boxie replies,
  and the flow then goes to photos (sell) or the Boxie
  search (find/give).

## Concurrent language work — build fixes (2026-12-09)

While this work was being verified, the prototype chat's
language-setting work (PT/EN) left the build broken in
three places; each fix follows that work's own evident
intent and is recorded here so it is not re-done:

- `src/lib/local-storage.ts` (new): `LanguageContext`
  imported `useStoredValue`/`writeStoredValue` from here
  and the module did not exist. It is a thin typed wrapper
  over the existing reactive store in `src/lib/storage.ts`
  (`useStoredValue(key, parse)` → parsed value, `undefined`
  on the server render), not a second store.
- `SellReview.tsx`: two usages of `FULL_WEEKDAY[...]` —
  a name that no longer exists — replaced with
  `weekdayLabel(d.weekday, lang)`, the helper the file
  already imports from `@/lib/i18n`.
- The `t is not defined` 500 on `/publicar` fixed itself:
  the prototype chat finished its edit (the `useLanguage`
  line landed after the dev server had compiled the
  half-finished file). No change made here.

Lucas added three refinements: Boxie must recognise a
greeting / call for help ("Olá", "Oi", "Preciso de ajuda
para vender meu móvel"), understand Portuguese, and reply
in Portuguese.

**How it works now**

- New intent `greet`: a greeting, or a call for help that
  names no specific item and no change. It gets a
  presentation — "Olá! Eu sou a Boxie…" with what it can
  do (sell, find, give away) — and the picker shows again;
  the flow does NOT advance to the photos step. A message
  that names a specific item or a change ("Olá, quero
  vender o meu sofá", "set the price to 120") is still
  "sell" and advances. The model classifies it; the rules
  fallback does it by EN+PT keywords.
- Replies follow the user's language: Portuguese when they
  write in Portuguese, English when they write in English.
  The model is instructed to; the rules fallback detects
  Portuguese by keywords and has a Portuguese variant of
  every reply (greeting, no-information, price, lowest,
  condition, title, pickup days, price question). The app's
  UI text stays in English, per Figma — only Boxie's
  replies switch language.
- Bug found in testing: "Olá" was classified "other"
  because JS `\b` only sees ASCII word characters, so
  `/\bolá\b/` never matches. The greeting check now compares
  the first word instead of using `\b` on accented words.

**Verification (2026-12-09, dev server on port 3003)**

- Build + lint pass; `/publicar` → 200.
- Route tested without a key (rules fallback): "Olá",
  "Oi", "Bom dia" and "Preciso de ajuda para vender meu
  movel" → `greet` with the Portuguese presentation;
  "Quantos graus está em Lisboa?" → `other` with the
  Portuguese no-information reply; "set the price to 120"
  → `sell` + patch, in English. Earlier regression cases
  still pass ("add Tuesday morning" → sell + days patch).
- The model path's language and classification and the
  click-through were NOT tested in a browser. Lucas to
  test on localhost: say "Olá" in the opening chat and
  check the presentation + picker, then "Preciso de ajuda
  para vender meu movel" and check it does not jump to
  photos.

## Live test on the Mac (2026-12-09 evening)

Lucas created a Gemini key (AI Studio, project "stoops", key
"Boxie AI") and put it in `.env.local`. Debugging the setup
took a few rounds: the key first went into the
`BOXIE_API_BASE_URL` line instead of `BOXIE_API_KEY` (hence
"no key, fallback" — a debug log line was added to the route
showing cwd + whether `.env.local` exists, never the key),
then Gemini answered 503 "model overloaded" on
`gemini-3.8-flash` and on `gemini-3.5-flash-lite`, and the
retry hung to the 30s timeout. A retry-once on 429/503 was
added to `src/lib/boxie-model.ts` for this. In the end Lucas
switched to **Groq (free, no card) with model
`qwen/qwen3.8-27b`** — live photo analysis **worked**. The
route now sends only the first 3 photos to the model (Groq's
per-request image limit). Groq is the current provider for
Boxie chat + photo analysis in the MVP; the Gemini lines stay
commented in `.env.example` as the fallback option.

## Still not built

Real price suggestion from marketplace searches (comps are
still mock), "Measure with camera" (10a, still decorative),
server-side logging/database for the MVP service, and the
phase-3 items above. Free-tier caveat for the MVP: Google may
use free-tier data for training/review, so test photos should
not contain personal data, and rate limits will cap a real
launch — the paid tier is the next step when the test grows.

---

# Hover states (2026-12-09, at Lucas's request)

Figma draws no hover states, and the prototype had almost none
(1 `hover:` in all of `src/`). Hover is now a consistent
interaction layer on every link and button (89 `hover:`
occurrences), using only existing tokens — nothing changes at rest:

- **Base (`globals.css`):** `a, button:not(:disabled)` get
  `cursor: pointer` (Tailwind v4 preflight sets buttons to
  default) and a 150ms transition for colour/background/border/
  shadow/opacity. `prefers-reduced-motion` still kills transitions.
- **Buttons:** ink → `hover:bg-ink/90`; surface →
  `hover:bg-line-subtle`; white bordered → `hover:bg-surface`.
- **Chips:** outline → `hover:border-ink` + `hover:bg-surface`;
  ink selected → `hover:bg-ink/90`.
- **Text links:** `hover:text-ink` + `hover:underline` (never on
  whole cards). **Cards/rows:** `hover:shadow-[0_8px_20px_rgba
  (42,33,27,0.12)]` with `transition-shadow`, no translate.
  Favourite heart: `hover:scale-105`.
- **Bottom nav:** inactive tabs `hover:text-ink`; Sell
  `hover:bg-ink/90`. Icon circles: surface → `hover:bg-line-
  subtle`, white → `hover:bg-surface`, ink → `hover:bg-ink/90`.
- **Left without hover (open):** Confirm button in
  `mensagens/[id]` (olive `#5F6B4C`, outside the ink/surface/
  white system — `hover:bg-tile-olive/90` would be the analogue);
  selected peach chips in the profile; destination-less NavRows
  ("Your listings", "Block João", "Log out", "What Boxie knows")
  have no href/action at all. Home mosaic tiles get the shadow but
  the mosaic container is `overflow-hidden`, so it is clipped at
  the block's edges. Non-interactive by decision: "Measure with
  camera" span, camera shutter, toggles, carousel dots, search
  field, filter chips rendered as spans, 5e disabled chips.

---

# Motion — 5a fan images, 7a orbit, 16a Live (2026-12-09, at Lucas's request)

Figma draws no motion, so all three are Lucas-directed additions
on top of the static 1:1 screens. Nothing changes at rest except
the fan images themselves.

## 5a example fan — real Figma images
The fan previously used the same sage-sideboard photo cropped 3
ways (the 3 real angles were not available as separate assets).
They are: the fan in Figma 5a shows 3 different 3D illustrations
on pastel tiles, downloaded from the 5a design context into
`public/figma/photos/` (transparent PNGs, `object-contain` + 8px
padding so the whole illustration shows):
- left, sky tile: orange nightstand — `nightstand.png`
- front/centre, blush tile: green bookshelf — `bookshelf.png`
- right, sage tile: pink lamp — `lamp.png`
Tile colours/rotations/positions unchanged from the 1:1 build.

## 7a analysing orbit — planets around the sun
The 8 furniture illustrations now orbit the central photo: the
ring box rotates once every 48s (`orbit-ring` in `globals.css`)
and each illustration counter-rotates (`orbit-item`) so it stays
upright. The dashed ring and glow stay static; the photo stays
centred. The analysing stage usually lasts a few seconds, so the
movement reads as slow drift. Under `prefers-reduced-motion`
the animation collapses to a static frame.

## 16a Live celebration — slow float
The 4 furniture illustrations around the Live card now bob gently
(`float-soft` in `globals.css`: ±6px, 5.5–7s, staggered delays
0–4.5s). The Live card, confetti dots and text stay static.

---

# Amount fields — no leading zeros (2026-12-09)

Bug Lucas found: typing "150" into a price field showing "0"
produced "0150". `type="number"` lets the browser keep the
leading zero in the displayed value, so every amount field in
`SellReview` (Edit price: Original price + Lowest; edit form:
Height/Width/Depth) is now `type="text"` with
`inputMode="numeric"` and a `parseAmount` helper that, on every
keystroke, keeps digits only, strips leading zeros and treats
empty as 0 — writing the normalised value back to the field
immediately so a zero never lingers even when the parsed number
is unchanged. Tapping a field selects its whole value, so typing
replaces it. Dimensions still floor at 1; price/lowest still
allow 0 ("not set yet"). Prices stay whole euros everywhere.

---

# Price never saved + highlight pills clip (2026-12-09)

Two bugs Lucas found in the same session, both in `SellReview`:

## Edit price didn't save — stale-draft double update
The sheet's Save called `set("price", …)` and then
`set("lowest", …)`. Each `set` spreads the `draft` prop of the
current render, and the parent does a plain `setDraft(newDraft)`
— so the second call overwrote the first and the price stayed
€0 (ORIGINAL PRICE never moved, Continue stayed disabled). The
price slider had the same bug the other way round: dragging it
updated the price but the lowest never followed. Both sites now
do a single `onDraftChange({ ...draft, price, lowest })`. Single
`set(…)` calls elsewhere are unaffected. Rule: never two
`set(…)` calls in one handler — combine them.

## Highlight pills (9a) — adaptive height
The floating highlight pills around the polaroid were fixed
`h-[30px]`. A long highlight from the photo analysis (e.g.
"Storage compartment") wraps to two lines — the pill is squeezed
against the edge of the stage, so it wraps — and the second line
was clipped. The pills are now `min-h-[30px]` with `py-1`: one
line looks exactly as before (30px), two lines grow to fit.

---

# Chat replies type out (2026-12-09)

Lucas: replies arrived all at once and felt "truncated" — he
wants the chat to look like it is writing the message. New
shared component `src/components/chat/TypingMessage.tsx`, used
for Boxie replies in `/boxie`, `SellChat` (publish flow opening
chat) and the `SellReview` assistant thread (steps 4–5):

- Word by word, ~28ms per tick, 1 word per tick (2 per tick
  above ~120 words) — a typical ~20-word reply types in ~0.6s,
  a long one in ~3s. Blinking 2px ink caret at the end while
  typing (`typing-cursor` in `globals.css`). Tap the message to
  show it all at once.
- Animates once per message: each message has a stable `id`
  (counter per component) used as its key, so a parent re-render
  never restarts the typing. Tokens keep the space after each
  word, so line breaks survive.
- Auto-scroll keeps the message in view while it grows, only
  when the user was already near the bottom — a manual scroll up
  is respected. `/boxie` and `SellChat` gained the `bottomRef`
  scroll pattern the João conversation already had.
- `prefers-reduced-motion` shows the full message immediately,
  no animation, no caret. Screen readers get the full text once
  (visible text is `aria-hidden`, full text in an `sr-only`
  span); when typing ends the message is a normal message.
- Draft patches still apply immediately when a reply arrives —
  only the TEXT types out. `SellChat`'s auto-advance to the
  photos step used to wait a fixed 1400ms, which would have cut
  long replies mid-typing; it now waits
  `max(1400ms, typingDurationMs(reply) + 800ms)`.
- NOT done: the João conversation (`mensagens/[id]`) still shows
  instant replies — its Boxie messages are pre-seeded, so
  animating on mount would also type them when the user just
  opens the thread; only new arrivals should animate there.

---

# Language setting — Portuguese / English (2026-12-09)

Lucas asked for a language setting. It lives in Profile →
Settings → Language, with Português / English chips
(`FilterChip`, same pattern as the search radius).

- `src/lib/i18n.ts`: dictionary, 366 keys, EN + PT. The `en`
  values are the current strings verbatim, so English stays 1:1
  with Figma; `pt` values are translations. `t(key, vars?)`
  falls back to English and substitutes `{name}`. Canonical
  values that never change (draft, patches, validation, model
  prompts) stay English; only what the user sees is translated,
  via helpers `categoryLabel`, `conditionLabel`, `urgencyLabel`,
  `slotLabel`, `weekdayLabel`, `weekdayShort`.
- `src/context/LanguageContext.tsx`: `LanguageProvider` +
  `useLanguage()` (`{ lang, setLang, t }`), following the
  `FavoritesContext` pattern; persists in localStorage
  (`stoops:lang`), default `"en"` (current behaviour until the
  user switches), and sets `document.documentElement.lang`.
  It imports the typed wrapper `src/lib/local-storage.ts`
  (over `src/lib/storage.ts`).
- `layout.tsx` wraps the app in the provider; `<html lang="en">`
  stays as the server default.
- Boxie replies follow the UI language: the clients pass `lang`
  to `/api/boxie` and `/api/boxie/sell-assistant` (system prompt
  "Reply in Portuguese/English"), and the rules fallbacks in
  `src/lib/boxie.ts` and the sell-assistant route reply in PT
  when `lang` is `pt` (the sell-assistant route still detects
  language from keywords when no `lang` is sent). The
  sell-assistant client signature changed to
  `(message, draft, history?, lang?, signal?)` — `signal` moved
  to 5th place. `trayText`/`daysSummary`/`pickupSummary` in
  `sell-draft.ts` take `lang` (default `"en"`).
- Deliberately NOT translated: listing titles/descriptions,
  message texts, proper nouns (Stoop., Boxie), prices, dates,
  catalogue status, the "Free" token, brands; day pills in step 4
  keep canonical keys (`S 21`, `T 17`) because PT letters would
  be ambiguous (S = segunda/sexta/sábado); `pickupSummary` saved
  into a listing stays EN (stored data, not UI text); threads
  saved in localStorage keep the language they were written in;
  the skip link and metadata stay EN (server components).
- Concurrent work note: while this was being built, the
  prototype chat created `src/lib/local-storage.ts` and fixed
  two `FULL_WEEKDAY` usages in `SellReview`; a transient
  `/publicar` 500 (`t is not defined`) during the concurrent
  edits resolved itself. Build/lint pass after the merge.

---

# Picker as chips + bottom nav back in the chat (2026-12-09)

Two fixes from Lucas's testing the same evening:

- **Picker → chips.** The three options ("Sell something" /
  "Find something" / "Give something away") are now chips below
  the message — small pills (36px, tile-coloured icon + label,
  no subtitle, no chevron) in a wrapping row — instead of the
  68px rows Figma draws. Applied in both chats that show the
  picker: `SellChat` (publish flow) and `/boxie` (welcome).
  The shared subtitle ("Snap it, I'll write the post" / "Tira
  uma foto e eu escrevo o anúncio") is dropped — chips carry
  the label only — and the `boxie.pickerSub` dictionary key is
  removed. In the welcome state the chips sit right below the
  welcome text (`mt-8`, was `mt-[140px]` for the rows). Tapping
  a chip still posts the option as the user's message, as
  before. Deliberate 1:1 change, at Lucas's request.
- **Bottom nav reappeared during the chat.** Root cause:
  `/publicar` hid the nav with
  `querySelector('nav[aria-label="Main navigation"]')`, but the
  language work translated that aria-label ("Navegação
  principal" in PT), so in Portuguese the selector matched
  nothing and the menu stayed visible. Fixed properly:
  `/publicar` is now in `BottomNav`'s pathname early-return
  (with `/anuncio` and `/boxie`), and the `/publicar` effect
  only zeroes the main's bottom padding while mounted.

---

# Picker chips — correction (2026-12-09)

Lucas corrected the chips change: the chips apply ONLY when the
conversation starts with a Boxie presentation. The first
implementation had turned both pickers into chips everywhere —
wrong.

- `SellChat` now has two picker forms: `pickerRows` (the 68px
  rows Figma draws, with the shared subtitle and chevron) in the
  welcome state, and `pickerChips` (36px pills, label only)
  below the message once the conversation has started with a
  Boxie presentation — a greeting, or an out-of-context reply
  that re-presents the features. Tapping still posts the option
  as the user's message.
- `/boxie` is back to rows: its picker only ever shows in the
  welcome state, so the chips form does not apply there.
- `boxie.pickerSub` is restored in the dictionary (it is needed
  again for the rows).

---

# Chips 24px below Boxie's message (2026-12-09)

Lucas: the chips sit 24px below Boxie's message. The thread's
bottom padding is `pb-6` (was `pb-2`) when the picker shows, so
the gap between the last message and the chips is exactly 24px.

---

# Chips 24px — the real fix (2026-12-09)

Lucas reported the 24px change changed nothing: the chips still
sat at the bottom of the screen, far from the message. Root
cause: the thread container was `flex-1`, so it stretched to
fill the screen and pushed the picker to the bottom — the `pb-6`
padding was invisible inside the stretched container. Fixed by
dropping `flex-1` from the thread container while the picker
shows, so the thread hugs its content and the chips sit exactly
24px below the last message. (When the picker is hidden the
container keeps `flex-1` + `pb-24` to clear the composer.)

---

# Pickup dates from the real calendar (2026-12-10)

Lucas, testing step 4 ("Data de levantamento"): all options must
start unselected, the dates must follow the real calendar and
change with the urgency, and typing days in the chat must scroll
the options to the top of the conversation.

- **Nothing pre-selected.** `DEFAULT_DRAFT` is now urgency `""`,
  no days, no slots (was "This week" + Sat 21/Sun 22 from the
  Figma example). Step-4 Continue stays disabled until the
  seller picks at least one day — unless urgency is "No rush".
- **Dates from the real calendar** (`pickupDaysForUrgency` in
  `sell-draft.ts`, replacing the fixed `PICKUP_DAYS` Dec 16–22
  list): the range always starts today, past days are never
  offered. "ASAP" / "This week" = today through Sunday;
  "In two weeks" = the next 14 days; "This month" = today
  through month-end; "No rush" = no days. Day keys keep the
  canonical "W 17" shape, so slots, summaries and patches keep
  working; picked days always stay inside the current range
  (changing urgency drops out-of-range picks and their times
  in one update).
- **Step 5 with no days** ("No rush"): shows a note that the
  buyer arranges pickup by message, and Continue is enabled
  (`step5Ready` allows zero days). The "Any time"/"Evenings
  only" shortcuts hide when there are no days. The preview
  hides the pickup/gone-by pills when there are no days, and
  the pickup row falls back to the urgency ("No rush").
- **Day pills wrap** (fixed 44px, flex-wrap) instead of one
  row of 7 — a month shows up to 31 days in rows of 7.
- **Typing days in the chat.** The assistant resolves a named
  weekday to the next occurrence from today (including today)
  on the real calendar. The seller's availability is the ground
  truth: naming a day outside the current window widens the
  urgency to the smallest window containing it ("This week" →
  "In two weeks" → "This month") — a Tuesday named on a
  Thursday is next Tuesday, never a refusal. Only a day beyond
  this month is refused ("already next month, pick a day this
  month"). This holds in both paths: the rules fallback and the
  model prompt (which now lists today's date, the current
  window and the whole month's keys, and the widening rule).
  Tested live on the rules path: "add Tuesday morning" (no
  urgency) → T 15 + "In two weeks"; PT "adiciona terça de
  manhã" ("No rush") → same; "add Saturday morning" ("This
  week") → S 12, urgency unchanged; adding a second day keeps
  the first; "remove Tuesday" clears it.
- **Scroll.** When the seller types in the tray composer and
  the assistant's patch changes days, slots or urgency, the
  step's options scroll to the top of the conversation
  (`scrollIntoView`, smooth unless reduced motion) so the
  updated pills are visible.

---

# Fixed footer, dates fade-in, morning/afternoon shortcuts (2026-12-10)

Three small asks from Lucas, same night.

- **Voltar/Continuar always fixed at the bottom.** They were
  already `position: fixed` — but they sat inside the step's
  `.fade-in` div, and that animation keeps
  `transform: translateY(0)` on the element after it ends
  (fill mode `both`). Any non-none transform on an ancestor
  makes `fixed` resolve against that ancestor instead of the
  viewport, so the footer scrolled away with the content.
  Fixed by moving every fixed element out of the step's
  fade-in div, as a sibling inside a fragment: the
  `FixedFooter` in steps 1 (edit + view), 2 and 3, the Edit
  price sheet (also `fixed inset-0`), and the `ActionTray`
  in steps 4–5. Same root cause, same fix everywhere.
- **Dates fade in.** The step-4 day pills now carry the
  `fade-in` class and are keyed by the urgency, so the set
  of dates fades in when the step opens and again every time
  the urgency (and the range) changes.
- **Morning/afternoon shortcuts.** Step 5 had only "A
  qualquer hora" (all slots) and "Só à noite" (evening).
  Added "Só de manhã" (Morning · 9–12) and "Só à tarde"
  (Afternoon · 15–18), same pattern — one tap sets the slot
  on every picked day. The four buttons wrap (`flex-wrap`).
  New keys `review.mornings` / `review.afternoons`
  (EN "Mornings only" / "Afternoons only").

---

# Onboarding with real accounts — Supabase Auth (2026-12-10)

Lucas chose Supabase (free tier) for real info. Phase 1 is auth
only: signup / login / session / profile. Listings, messages and
favourites still live in localStorage and migrate later.

## Figma read

- Section A · Onboarding & login (UI file, node 63:1234): A1 Home
  (sem login) → A2 Detalhe do anúncio → A3 Login → A3b Login com
  erro → A4 Permissão de localização → A4b Recusou a permissão →
  A5 De volta ao anúncio (toast "You're in") → A6 Chat com o
  vendedor. The gate triggers when messaging the seller.
- A3 copy: "Log in to message João", "You'll come right back to
  this listing.", fields "Email or username" / "Password",
  "Forgot password?", buttons "Log in" + "Create account".
  A3b error notice: "Wrong email or password — Just signed up?
  Activate your account from the link we emailed you."
- A4 copy: "Find furniture near you", "With your location I'll
  show finds from your neighbourhood first and how far each
  pickup is.", buttons "Allow location" / "Not now".
  A4b: "No problem!", "You can still browse everything on
  Stoop.", INFO notice "You can turn it on later — Go to You ›
  Settings › Location whenever you like.", button "Continue".
- A2 · Criar conta (Screens 2.0, 2022:2191) is a flow diagram, not
  screens: fields username, nome completo, data de nascimento,
  e-mail, senha; inline errors (username em uso, e-mail já
  cadastrado, senha fraca, dado mínimo); account activates only
  after the emailed link is clicked (link expires, ex. 24 h,
  resend). The signup screens are marked "FALTA TELA" — built in
  the A3 pattern, recorded here as a deliberate deviation.
- A6 typo in Figma: "Maker an offer" — built as "Make an offer".
  A6's chat is the existing /mensagens/[id] conversation (2d).

## What was built

- `@supabase/supabase-js` (browser client, `src/lib/supabase.ts`).
  The client is null when the keys are missing, so auth screens
  show a setup notice and the app keeps working logged out.
- `src/context/AuthContext.tsx`: session, profile, signUp /
  signIn / signOut, resend, password reset, setLocation. The
  profile row is created from the signup metadata on the first
  session after email confirmation.
- Routes: `/login` (A3 + A3b), `/criar-conta` (A2),
  `/localizacao` (A4 + A4b), `/login/esqueci` + `/login/nova-senha`
  (password reset — no Figma screen, same A3 pattern),
  `/auth/callback` (exchanges the email-link code for a session
  in the browser, then continues to `next`).
- Gating: the detail footer ("Make an offer" / "Ask seller")
  sends logged-out users to `/login?returnTo=/anuncio/{id}` and
  opens the chat when logged in. After login with an undecided
  location → `/localizacao`; afterwards back to the listing with
  `?signedIn=1`, which shows the A5 "You're in" toast once.
  "Allow location" uses the real browser geolocation and saves
  lat/lng + status on the profile; a denied prompt shows A4b.
- Home avatar (A1): empty person icon → Login when logged out;
  account initial → Profile when logged in. Profile shows the
  real name/@username when logged in, demo Marta when logged out.
  Settings "Log out" now signs out (becomes "Log in" when logged
  out). Bottom nav is hidden on all auth routes.
- `supabase/profiles.sql`: profiles table + RLS (own row only) +
  `is_username_available` and `email_for_username` RPCs (the
  login field accepts "Email or username" as drawn).
- i18n keys `auth.*` (EN + PT). The A3 heading is personalised
  with the seller's first name ("Log in to message João").

## Setup Lucas still has to do (on the Mac)

1. Create a free project at supabase.com/dashboard.
2. Settings → API: copy the Project URL + anon public key into
   `.env.local` as NEXT_PUBLIC_SUPABASE_URL /
   NEXT_PUBLIC_SUPABASE_ANON_KEY (never the service_role key).
3. SQL Editor: run `supabase/profiles.sql` once.
4. Authentication → URL Configuration: Site URL
   `http://localhost:3002`, and add
   `http://localhost:3002/auth/callback` to Redirect URLs.
5. `npm install` (for @supabase/supabase-js) and restart
   `npm run dev`.

## Known limits / open points

- With email confirmation on, Supabase answers signup for an
  already-registered email with success (to avoid enumerating
  accounts), so "e-mail já cadastrado" only surfaces at login;
  the inline check for it at signup time cannot be done
  client-side without leaking the account list.
- The Settings "Use my location" toggle is still a local demo
  toggle; the real permission lives on the profile and drives
  the A4 gate. Wiring the toggle to the profile is follow-up.
- Publishing (`/publicar`) still works logged out with the demo
  seller; making the seller the logged-in account is follow-up
  (needs user listings to move to the database too).
- The full flow (signup → email link → location → listing) is
  untested until the keys are in place — Lucas to test on
  localhost. Routes return 200 without keys; build/lint pass.

## Location fix — geolocation timeout + retry (2026-12-10)

Lucas created the account but location kept failing even after
allowing the browser prompt. Two likely causes: the 10s timeout
was too short for desktop Wi-Fi positioning, and on macOS the
browser prompt alone is not enough — System Settings → Privacy &
Security → Location Services must also allow Chrome.

Fix in `src/app/localizacao/page.tsx`: timeout 10s → 30s per
attempt, and one retry when the error is a timeout (code 3). A
denial or an unavailable position still goes straight to the A4b
"No problem!" screen, as drawn. No visual change.

## Login button inactive until fields are filled (2026-12-10)

Lucas: the Log in button must stay inactive while the user has
not filled in the login fields. `src/app/login/page.tsx` now
disables the primary button while the email/username or the
password is empty (`disabled={busy || !canSubmit}`); the button
already renders disabled at 40% opacity. The submit handler
still guards empty fields for the Enter-key path.

## Home place-name lint fix (2026-12-10)

The reverse-geocode work (real location name in the home chip)
called `setPlaceName(null)` synchronously inside an effect,
which `react-hooks/set-state-in-effect` forbids. Fixed in
`src/app/page.tsx` by deriving the displayed name during render
instead: without coordinates — or while the name is still
resolving — the chip keeps Figma's default "Arroios, Lisboa",
so a stale name never shows for a missing or changed position.
No visual change; behaviour preserved.

## Login gate for Saved, Messages and Boxie (2026-12-10)

Lucas: tapping Saved, Messages or the Boxie chat must show the
login interface for guests. New shared hook
`src/lib/use-require-auth.ts`: a logged-out user is sent to
`/login?returnTo=<destination>` and comes back after signing in
(the same return trip the detail footer already uses); pages
render nothing while the session loads or the redirect runs, so
protected content never flashes.

- `BottomNav`: Saved and Messages tabs link to login with
  returnTo when logged out; Home, Sell (+) and You unchanged.
- `HomeComposer`: a non-sell question from a guest goes to login
  with `returnTo=/boxie?say=<message>`, so the message is sent
  once they are back. Sell intents still go to /publicar.
- Page guards (backstop for direct URLs): `/favoritos`,
  `/mensagens`, `/mensagens/[id]`, `/boxie`. The Boxie `?say=`
  effect only fires once logged in.
- Not gated: Home/Explore, listing detail, /publicar, /perfil
  (the 1e profile screen is separate work, still open).

## Auth X is a back button (2026-12-10)

Lucas: the X on the auth screens must work as "voltar". It used
to push the return destination — for guests sent to login from a
gated tab (Saved / Messages / Boxie) that looped straight back
to login, so the X looked dead. `useAuthClose` in
`src/components/auth/AuthScreen.tsx` now calls `router.back()`
when there is history to go back to, and pushes the return
destination (or home) only for a direct link / fresh tab. This
covers login, signup, forgot-password and new-password screens.
Exception: `/localizacao` keeps the direct push — going back
from there lands on /login, whose redirect sends a logged-in
user straight back to the location screen.

## 1e · You profile screen (2026-12-10)

Lucas: logged-in users tapping the home avatar must see the Figma
1e screen (UI file, node 111-10842) with their real data. `/perfil`
was the L1 build (72:2015); it now follows 1e instead. L1 stays the
reference for the flow-L screens (L2–L8), which are unchanged.

1e vs L1 differences, all applied in `src/app/perfil/page.tsx`:
- Page margin 16px (`px-4`, `pt-6`) instead of 20px.
- Profile row is plain, not a surface card: 88px row, 56px avatar,
  name 20px Medium + 16px ink verified seal (new `VerifiedBadgeIcon`
  in `_components.tsx`, exact Figma path) instead of the "Verified"
  pill, sub 13px secondary, 20px chevron.
- Plan card is white with a `line` border and 28px radius (not peach,
  not centred): 32px `BoxieMark` + title "Boxie's plan for today" in a
  113px-wide two-line block, then 4 chips in 2 left-aligned rows —
  "Bed pickup 11:00" (mint), "2 new offers" (lime), "Free lamp nearby"
  (lavender `#d9d2ee`), "1 unanswered message" (butter `#f1e3b6",
  new key `perfil.planMessage`). The 5th L1 chips ("Oak desk · 300 m",
  "Rainy: bring a cover") are dropped on this screen; their keys stay
  in `i18n.ts` unused. The card's Button instance is `hidden` in
  Figma, so no button is drawn.
- "Your account" rows are all 52px: new opt-in `tall` prop on `NavRow`
  (`py-4` instead of `py-3`); L-flow screens keep their heights.
- Bottom nav stays visible with You active, as drawn.

Real data vs demo content: name/handle come from the account
("Olá, {firstName}" when logged in, "Hi, Marta" demo when logged
out). No avatar photo exists for a real account yet, so logged-in
users keep the initial circle; the Figma photo
(`public/listings/marta-avatar.jpg`, downscaled to 224px from the
Figma asset) is the demo persona only. "Rehomed: 12", the rating line
"★ 4.9 · 98% on time · 23 reviews", the plan chips and the "1 offer" /
"2 new" badges are Figma demo content with no real source yet — they
need listings in Supabase (rehomed count), reviews (rating) and
offers/messages (plan + badges) before they can be real.

## Picker chips wait for the typing + "desfazer" is sell (2026-12-10)

Lucas, with two screenshots: (1) the Sell/Find/Give chips must
appear only after Boxie's message has finished typing — they
mounted with the reply and faded in alongside it. `SellChat`
now gates the chips on a `pickerReady` flag, set by the
`onDone` of the last Boxie `TypingMessage` (the welcome rows
are untouched: no message is animating there). (2) "me ajude a
desfazer do sofa" came back as "I can't help with
disassembling a sofa" instead of going to the photos step.
"Desfazer (de/do/da)", "livrar-se de" and "despachar" mean
getting rid of the item, i.e. selling it: `classifyIntent`
now returns sell for them, and the model prompt says the same
— the bare verb without "de/do/da" ("como desfaço o sofá
para transportar?") still reads as disassembly and stays
"other". Live-tested on the rules path (no key in the VM):
"me ajude a desfazer do sofa" → sell, "quero vender um
movel" → sell, "quero desfazer-me do sofá" → sell, "como
desfaço o sofá para transportar" → other, weather → other,
"Olá" → greet. The model path with the new prompt is
untested — Lucas to try it on localhost with the Groq key.

## User area rebuilt to the e screens (2026-12-10)

Lucas shared the "L · Conta, confiança & suporte" section (UI file,
node 111:10841): 1e You (done before) plus 1e.1 Your listings, 2e
Perfil público, 3e Histórico, 4e Notificações, 5e Configurações, 6e
Denunciar ou bloquear, 7e Motivo + detalhes (form + confirmation).
All seven were read in full (specs saved in
workspace/goals/marketplace-product-development/hidden_files/figma-e-screens/)
and the L-flow builds were reworked to match them:

- 1e.1 NEW route /perfil/anuncios (the 1e "Your listings" row now
  links there; no bottom nav, hidden via BottomNav like the other
  /perfil/* sub-screens). Top bar with sub "{active} active ·
  {reserved} reserved", stats card (Views 48 / Saves 11 / Offers 2 /
  Chats 5), filter chips Active · {n} / Sold / Expired, item rows,
  Boxie renewal block, footer "Sell something new" → /publicar.
  Rows are the seller's own listings (new `useMyListings` in
  src/lib/user-listings.ts: local + their Supabase rows via new
  `loadMyListings` in src/lib/listings-db.ts). Active = Available /
  Reserved / Available again; Sold = Collected; Expired has no rows
  yet — listings have no expiry concept. The stats are Figma demo
  values with no analytics source yet. The Boxie block is Figma demo
  copy and shows only when the seller has a bed listing; "Renew"
  sets that bed's local price to €160 (remote rows have no update
  endpoint yet), "Keep" dismisses it for the session. Item rows are
  not links, as drawn. Empty state ("You haven't listed anything
  yet") is invented — Figma draws no empty state.
- 2e: photo avatar (Marta photo; logged-in users keep the initial,
  as on 1e), name + 16px verified seal instead of the "Verified"
  pill (only the sky "Usually on time" tag stays), stats card radius
  20 px-24 py-16 with 20px values, 3 reviews (João Pedro, Karla
  Silva, Lucas Ferreira) in white with a bottom border only, footer
  "Share profile" content-width. Name comes from the account when
  logged in; stats/tag/reviews stay demo. "Edit profile", "Share
  profile" and "See all 23" have no destination drawn and stay inert.
- 3e: only 3 rows (the donated "Reading lamp" row is gone; the
  "Donated" chip stays with no rows in the drawn state), December
  lists TONSTAD first, margins 16px, body gap 24, stats card radius
  20 with 20px values, rows are the large variant with a SemiBold
  title (Figma draws row 1 Medium and rows 2–3 SemiBold — taken as
  a slip, 600 for all).
- 4e: filter chips All / Pick up / Delivery / Offers / Saved (they
  filter the items; Delivery matches nothing — no delivery flow);
  margins 16px, body gap 32 (Today inner 16, Earlier inner 8); the
  Boxie message is gone; the warning notice is the thumbnail +
  chevron composition (bed photo, small 14px info icon, no 32px
  icon); the offer row is the large variant, the Earlier row the
  tight one. The warning chevron has no destination drawn.
- 5e: the "Search radius" chips are gone, replaced by the Distance
  card — slider at 3 km plus a "further away" toggle; gaps 24
  between sections, 8 within; margins stay 20px. The Language
  section is not in Figma and stays as-is. Slider range 0–30 km is
  inferred from the drawn fill (33px of 318px ≈ 10% for 3 km) —
  confirm with Lucas.
- 6e: top-bar ⋮ is vertical now (was rotated 90°) and the composer
  shows the mic (Dictate) instead of the send arrow, as drawn.
- 7e form: the Evidence section is gone, the notes toolbar has no
  send button, the action tray has only the action row (no composer);
  margins 16px, body gap 24.
- 7e confirmation: the top bar shows the back button again; margins
  16px, body gap 24; footer pb 24 (was 28).
- Shared: FilterChip's active state is now ink + white text (per
  the Figma Chip doc: "Active is the ink filter chip" — the
  peach/terracotta style is for answer chips, not filters). This
  also changes the language chips' active colour in Settings, which
  is not drawn in Figma either way. TopBar gained an optional sub;
  Stat gained a `small` (20px) variant; ItemThumbRow gained `large`
  (p-12, 16px title, 14px meta) and `boldTitle`.
- Still no real source: all stats, the 2e reviews, the 3e history
  events, the 4e notifications, the "14 saved answers" count, the
  1e.1 stats and the renewal €160. "Block João" still has no
  confirmation screen, and the 7e confirmation's "I've blocked
  João" line assumes the block toggle was on.

## Profile area shows the logged-in user's own data (2026-12-10)

Lucas: "Quando eu estiver logado, a area de perfil do usuario deve
ter meus dados." Until now the profile area showed the Figma demo
persona (Marta) even for a logged-in account — name/handle were real
on 1e, everything else was demo. Now, logged in, every screen shows
the account's real data where a source exists, and hides the demo
values that have no source instead of presenting them as the user's.
Logged out, the Figma demo stays exactly as drawn.

- 1e You: "Rehomed: 12" is now "Rehomed: {n}" counting the seller's
  collected listings; the plan card shows real chips from their own
  data — "Active listings: {n}" (→ Your listings), "Saved finds: {n}"
  (→ Picks), "Rehomed: {n}" (→ History) — or "Sell your first item"
  (→ /publicar) when they have no listings yet; the "1 offer" and
  "2 new" badges are hidden (offers and notifications have no real
  source yet). The name, @handle and initial were already real.
- 2e Public profile: the sub-line is the real place (from the saved
  coordinates, same resolvePlaceName as the home chip) and the real
  join year (profile.created_at); the "Usually on time" tag is hidden
  (no on-time history); Rehomed is the real collected count, Rating
  and On time show "—" (no reputation data yet), Reviews is 0 and the
  reviews section says "No reviews yet" instead of the demo reviewers.
- 1e.1 Your listings: the stats card and the Boxie renewal block are
  hidden when logged in (no analytics source, no expiry concept, no
  live €160 source); the rows, counts and filters were already real.
- 3e History: Rehomed is the real collected count, Saved / Kept from
  landfill show "—", and the demo rows are replaced by "No history
  yet" — there is no transaction record to show.
- 4e Notifications: logged in, the demo notifications are replaced
  by "No notifications yet" — offers, pickups, saved-item
  availability and report outcomes have no real source yet.
- 5e Settings: "What Boxie knows" shows "0 saved answers from your
  chats" when logged in (there is no saved-answers store yet).
- Still demo-only (logged out): the whole Marta persona, the 1e plan
  suggestions, the 2e reviews, the 3e events and the 4e items. A real
  avatar photo needs an upload flow, which does not exist yet.

## Home mosaic: random tile colours + rounded photos (2026-12-10)

Lucas, on 2a Home (UI file node 24:3513): the tile colours may be
random, and the images are missing their borders. Read 2a in full:
- The Figma Item tile / Item card docs say to override the tile fill
  with any bg/tile colour — random is explicitly allowed. The colour
  is now a stable pseudo-random pick from the 10-colour palette,
  hashed from the listing id (`tileColor` in src/data/listings.ts):
  it looks random, stays the same across renders, is identical on
  server and client (no hydration mismatch), and the same listing
  keeps the same colour on Home, See all and Favourites. The old
  fixed `tile` field stays in the data as the Figma reference.
- "Borders" are the photo's rounded corners: the Item card Small
  variant (the Home mosaic tile) draws the image with radius 16
  (Figma --radius-lg) inside the 8px tile padding. The prototype had
  straight corners — the earlier 1:1 audit read this wrong. The
  mosaic photo is now rounded-2xl. The price pill also moves to
  12px from the tile's edges, as drawn (was 16px). The See all card
  already had the 16px photo radius; only its tile colour changes.

## Edit profile, so the profile area can sync with the account (2026-12-10)

Lucas: the profile area still was not synced with his account. Root
cause: his account was created manually in Supabase Auth (Add user +
Auto Confirm, because signup was rate-limited), so it has no
user_metadata — no name, no username. `ensureProfile` created the
profile row with full_name/username null, and every profile screen
fell back to the Marta demo ("Hi, Marta") even while logged in.
New route /perfil/editar, reached from the 2e "Edit profile" button
(which was inert — no destination drawn in Figma): name + username
fields (same rules as signup: username 3–20 letters, numbers or _,
lowercased, availability checked when it changed), save disabled
while empty or unchanged. `AuthContext.updateProfile` writes the
profiles row (RLS: a user updates only their own row) and the auth
metadata, then refreshes the local profile state, so the profile
screens show the new values at once; saving returns to the public
profile. The fields pre-fill from the profile once it loads (state
adjusted during render — the effect version tripped the
set-state-in-effect lint rule). No photo upload yet, and birth date /
email are not editable here — neither is shown in the profile area.

## Lowest value opens the Edit price sheet (2026-12-10)

Lucas: tapping the "Lowest" value (€100) on the price review step
did nothing. The asking price was already a button opening the
Edit price sheet (13a); the lowest was a plain <p>. It is a button
now, same as the price, and the sheet opens with the tapped field
focused (lowest → the lowest input, price / Edit price button →
the price input), so the value can be typed at once. The sheet
already had both fields and the save logic.

## Preview: parallax hero, real location, seller from the account (2026-12-10)

Lucas, on the publish preview (16a): the photo should stay fixed
behind with a parallax, shrinking as the bottom sheet rises; the
location must be the real one; the seller must be the account
making the listing.
- Parallax hero: new shared `useHeroShrink` (src/lib/use-hero-parallax.ts).
  The hero is sticky top-0 while the sheet (z-10) rises over it, and
  the image scales to 88% as the sheet covers it (progress = scroll
  / (heroHeight - 67)). No-op under prefers-reduced-motion. Applied
  to the preview and to the listing detail on mobile (the 2b→3b
  scroll-shrink Figma shows — the 1:1 audit had left it out because
  Figma shows two static states with no transition; Lucas has now
  directed the behaviour). The detail's desktop grid has no
  sheet-over-hero, so it stays put there.
- Real location: the sell flow resolves the place from the
  coordinates saved in /localizacao (same resolvePlaceName as the
  home chip) and uses it for the preview's location row, the local
  listing and the Supabase sync. Until the profile has coordinates
  (location never granted), "Estrela, Lisbon" stays as the fallback.
- Seller from the account: the preview's seller card was the
  Figma demo "João P." (verbatim) and the local listing said
  "You". Both now use the account: full name for the card, @username
  as its sub-line when the account has one, else "On Stoop since
  {year}". The Supabase seller_name now prefers the full name too
  (was username first), so remote listings show the same name on
  the detail page. Guests still publish as "You".

## Pickup map — Leaflet + CARTO Basemaps (2026-12-10)

Lucas chose Leaflet + CARTO Basemaps from the research page.
- New shared `src/components/PickupMap.tsx` ("use client",
  loaded with next/dynamic ssr:false — react-leaflet needs the
  browser): `MapContainer` zoom 15, scroll-wheel zoom off (the
  page keeps scrolling on desktop), zoom control hidden,
  `TileLayer` CARTO light_all
  (`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`,
  free for commercial use, attribution to OpenStreetMap + CARTO).
  The map shows the pickup AREA, not the exact address: a 500 m
  terracotta circle around the listing's coordinates, no pin —
  matching the "{place} · area only" copy. No `Marker`, so the
  classic broken-marker-icon bundler gotcha does not apply.
- Where it shows: the listing detail (ListingDetail, between the
  Details and the seller card, heading "Pickup location" +
  "{place} · area only") and the publish preview (SellPreview,
  same section), so the seller sees what buyers will see. Hidden
  when a listing has no coordinates.
- Coordinates: `Listing.latitude/longitude` (optional). The 12
  mock listings got coords jittered ±~200 m around their
  neighbourhood centre (Estrela 38.7135, -9.1597; Arroios
  38.7268, -9.1483). Published listings store the seller's saved
  profile coordinates (local listing + Supabase row); guests
  without a location grant get no map.
- Supabase: `public.listings` gained `latitude`/`longitude`
  (double precision) in `supabase/listings.sql` (CREATE TABLE +
  idempotent ADD COLUMN, so re-running the whole file is safe)
  and in `listings-db.ts` (insert + load; selects are `*`).
  **Lucas must re-run listings.sql before publishing logged in,
  or the insert fails on the missing columns (local still saves).**
- Deps: `leaflet` 1.9.4 + `react-leaflet` 5.0.0 (React 19) +
  `@types/leaflet` (dev — Leaflet ships no types, and without
  them tsc inferred the options from the JS and rejected
  `center`/`attribution`/`radius`). **Lucas must run
  `npm install` on the Mac and restart the server.**

## Pickup map tiles: CARTO needs a key, switched to Esri (2026-12-10)

Lucas saw the map rendering an "API KEY REQUIRED" watermark on
localhost: CARTO's basemaps.cartocdn.com tiles now require an API
key, even though the research page said they were keyless — the
research was wrong on that point. The prototype now uses Esri
World Street Map tiles
(`server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/
MapServer/tile/{z}/{y}/{x}`), verified live (Lisbon tile, 200,
real JPEG): no key, no account, no watermark, attribution to
Esri required. CARTO stays an option with a free key from
carto.com/basemaps/apikey. The research page
("APIs de mapa gratuitas") was corrected with the same note.

## Manual fill-in goes straight to the form + brand field (2026-12-10)

Lucas: the "Preencher os dados manualmente" link must lead to the
form, and the brand field is missing from the form and from the
item analysis.
- Link: it already led to the form in the workspace (the 04:39
  re-enable), but that change had not reached the Mac yet — the
  Mac still ran the 03:15 temporary disable, where the link fell
  back to the example draft. Now it also skips the analysing
  beat: tapping the link blanks the example fields and opens
  step 1 on the fields form directly (there is nothing to
  analyse). Same for the 8a error card's button.
- Brand: the draft already carried `brand` and the photo
  analysis already detects it when a logo is visible (route
  prompt + applyPhotoAnalysis), but no screen ever showed it.
  The step-1 edit form now has a Brand field (full-width, after
  Description; saved with the rest of the form, optional), and
  the step-1 summary shows a Brand tile when a brand is set.
  Not in Figma 10a — deliberate addition, flagged here.
- Location chip: step 1's chip showed "{place} · só a zona";
  it now shows just the place ("Marvila, Lisboa"). The map
  captions keep "· area only", since the circle is what the
  area means there. `review.area` is now unused.
- Attach menu (Lucas, 2026-12-10): the composer's + was inert.
  On the photos step it now opens a dropdown above the composer
  with "Tirar foto" (camera) and "Adicionar da galeria" (file
  picker); the + rotates to × while open, Escape or tapping
  elsewhere closes it. Wired through ActionTray only on the
  photos step — in the review steps and the analysing composer
  the + stays inert. New shared CameraIcon/PhotoIcon in
  icons.tsx; new `composer.takePhoto` / `fromGallery` /
  `closeAttach` keys.

## Sell-form focus border on the field, not outside it (2026-12-10)

Lucas: on the Category select the focus ring sat outside the
field (double border in the screenshot). Cause: the global
`:focus-visible` rule in globals.css draws a 3px accent outline
with a 2px offset — outside any field. The sell form's fields
(title, description, brand, category, material, dimensions,
price sheet) now draw their own focus border on the field
itself (`focus:border-accent`, the same token the auth field
uses), and an unlayered `.sell-field:focus-visible` rule in
globals.css suppresses the global outline for them — Tailwind's
`focus:outline-none` cannot, because the global rule is
unlayered and unlayered styles beat layered utilities. Same
pattern as the auth field. The focus indicator stays visible
(keyboard users still see the terracotta border), just on the
field instead of around it.

## Preview hero: parallax kept, shrink removed (2026-12-10)

Lucas: the preview photo must not shrink either, like the
detail page (04:32). SellPreview no longer uses useHeroShrink:
the sticky hero + sheet overlap stay (pure CSS), the
`scale(1 - 0.12 * shrink)` transform is gone, so the photo
keeps its size while the sheet rises over it. The hook is now
unused anywhere, so src/lib/use-hero-parallax.ts was deleted.

## Analysing screen: no chat composer (2026-12-10)

Lucas: remove the chat field from the analysing screen (7a).
The floating composer was already inert (its Send did nothing)
— it is gone now, so the screen is just the orbit, the title
and the sub-line. The floating variant of SellComposer stays
for now, unused.

## Analysis retry no longer gets stuck (2026-12-10)

Lucas: the analysis draft seemed to stop working. Found a
real bug: the analysing step guards against analysing the
same photos twice (analysedKeyRef, against React's dev
double-effect). But going back to the photos step and
tapping Continue again with the same photos hit the guard
and returned early — no analysis, no timeout, no review:
the flow sat on "A Boxie está a tratar disso" forever. The
back-to-photos handler now clears the guard, so a retry
re-analyses the same photos. (The guard still stops the dev
double-effect, which never leaves the stage.) Likely
trigger: Groq's free tier allows ~8k tokens/minute and one
3-photo analysis uses ~7k, so repeated tests hit 429 and
failed into the blank form; retrying then hit this bug.

## Groq rate limit: wait and retry instead of giving up (2026-12-10)

Lucas: leave Groq ready for when it is available again. Until
now a 429 (Groq free tier: ~8k tokens/min, one 3-photo analysis
uses ~7k) fell straight back to the blank form, and the seller
had to retry by hand. Now the failure is told apart from other
failures all the way down: callChatModel returns
{ text, rateLimited } (chat and sell-assistant routes just take
.text, behaviour unchanged there); the analyse-photos route
answers HTTP 429 on a rate limit; the client (analysePhotos)
waits 60s — one full provider window — and tries the route
again, max 2 waits (3 attempts), and only then falls back to
the blank form. While waiting, the analysing screen says the
AI is busy and Boxie is trying again (new `sell.analyzingWait`
key); the wait aborts if the seller leaves the step. The retry
loop itself could not be tested live from here (no key on this
machine, so the route answers the no-key fallback) — it proves
itself the next time Groq rate-limits.

## Analysis has a 10s cap, then the draft (2026-12-10)

Lucas: if the analysis takes 10 seconds and does not work,
go to the draft. The analysing step now has a 10s timer: if
nothing has worked by then, it aborts the pending analysis
(and price call — both return their fallbacks on abort) and
the review opens on the example draft, with the price
suggestion still running for it when it did finish in time.
The timer is cleared once the review opens, and in the
effect cleanup. This supersedes the 60s Groq wait-and-retry
from earlier today: a rate limit now just falls back to the
draft, like any other failure, instead of making the seller
wait out the minute budget. The retry loop, the waiting
state and the `sell.analyzingWait` line are removed; the
route still answers 429 when rate-limited (truthful API
behaviour), and the client treats it as a failure.

## Detail + preview 1:1 pass (2026-12-10)

Lucas asked for the item detail (2b/3b) and the preview (16a)
to be 1:1. Re-read in Figma with get_design_context on the
Hero and Bottom sheet instances (the 2026-12-09 audit had
misread several values):
- Pager: the pill is pale green (#EFF4DA), not white, with
  olive dots (#4F6B2E first, #4F5B2E at 40% the rest), 56x20
  at top 423 of the 522 hero (79px above the bottom). Fixed
  on Detail and added to the Preview hero, which had none.
- Detail sheet: blocks are 20px apart (the audit wrote 12px);
  the Description block gains its border-b + 16px bottom
  padding; the Details block gets its 4px bottom padding; the
  sheet shadow is removed (Figma draws none).
- Detail overline is "About", not "Description" — the audit's
  "Seller" label was the preview sheet's, misattributed.
- Detail footer: 20px side margins, pt 9px, pb 24px; buttons
  155px + 187px (the audit wrote px-4 with a flex-1 second
  button). Preview footer: 172px + 170px (not equal flex-1).
- "It's live" has no subtitle under the title — the audit
  invented "Buyers nearby can see it." (`preview.liveSub`
  stays in i18n, unused, like other deliberate unused keys).
- Seller avatar on Detail is the photo when the listing has
  one (new optional `sellerAvatar` on Listing; João and Marta
  have photos in public/listings), otherwise the initial.
- Not changed: the 3b scroll end-state (hero 276px) is still
  not built — Figma shows two static states and implementing
  the transition would invent scroll behaviour; the parallax
  without shrink stays per Lucas. Category prefix stays
  "Furniture ›" (Figma's "Storage › Sideboards" is the sheet
  component's default, wrong for a desk). The Brand row stays
  on Detail (user-requested field; Figma's preview sheet has
  it). The preview seller card still shows the account, per
  Lucas. The fixed footers keep their soft shadow (functional,
  not a Figma value).

## "Marta" is the logged-in user's name, everywhere (2026-12-10)

Lucas: where the app says "Marta" for the user, the variable
has to be the logged-in user's name. The name appeared as the
current user in five places, and each now uses the account:

- Boxie welcome ("What do you want to do today, …?") on
  /boxie and in the sell chat (SellChat) — the greeting Lucas
  saw. /boxie is login-gated, so a guest never sees it there.
- Home avatar label (screen-reader only).
- Profile heading ("Hi, …" / "Olá, …") on 1e.
- Report-sent notice ("Thanks, …") on 7e confirmation.
- Profile row (1e) and public profile (2e): the name, handle
  and 1e card label take the account's name.

New shared hook `useFirstName` (src/lib/use-first-name.ts):
first name from profiles.full_name, then the auth metadata
full_name. Logged out, callers keep the Figma demo "Marta"
as drawn. Logged in without a name on file — an account
created manually in Supabase Auth has none — the greeting
shows no name at all, never "Marta"; the profile rows fall
back further to the username, then the email handle. New i18n
keys are templates with {name} plus no-name variants
(boxie.welcomeTitle2NoName, home.ariaProfileNoName,
retorno.noticeBodyNamed/NoName); the PT report notice uses
"Obrigado, {name}" for a named logged-in user (the demo keeps
"Obrigada, Marta"). Not changed: the mock catalogue sellers
("Marta S.", "João P.") — they are other people's listings;
a listing the user published already shows their own name.
Placeholders ("Marta Silva", "marta_silva") also stay.

## Donate flow + AI find flow (2026-12-10)

Lucas asked for the donate flow (Figma K · Doar, 114:11802) and
the AI find flow ("Encontrar algo": Boxie asks what the user is
looking for, the user answers, Boxie shows matching listings —
item + attributes like colour and price).

### Donate (new route /doar)
- K1 chat + photos: the K1 screen pre-seeds the exchange
  ("Hi! What would you like to do today?" → "Give something
  away" → "Lovely! Add a few photos…") with the blue-armchair
  illustration tile; photos via the composer's + (camera with
  gallery fallback, same as the sell flow) and the ActionTray
  (photo count + olive Continue, disabled until 1 photo). The
  analysis is the same as the sell flow C, with the same 10s
  cap and draft fallback.
- K2 destination: Boxie recommends by condition and local
  demand — good shape → a neighbour is fastest; fair →
  charity shop; needs repair → city collection (last option).
  The "N people nearby are looking for armchairs" count is a
  stable pseudo-count from the category (3–12): no demand data
  exists yet. Cards: neighbour (Free on Stoop · recommended ·
  2–3 days), charity shop ("N within 2 km"), city collection
  (Last option · not reused).
- K3 preview: the item with "Free" (a donation publishes at
  €0, which the catalogue renders as "Free"), condition /
  place / "Gone by Sun" chips, "Publish for free" saves it
  locally and to Supabase like a normal publish.
- K4 institutions: the two Figma shops (Loja Solidária
  Arroios 1.2 km, Cáritas Lisboa 2.0 km) with the pickup map
  above them when the seller's coordinates exist.
- K5 arrange: how (drop off / pick up) + when (next 3 days ×
  morning/afternoon, peach selected chips) + the INFO notice
  ("They'll confirm by message / Usually within 1–2 days").
  "Send request" needs a method and a day.
- K6 city collection: the booking link is the Câmara's "Na
  Minha Rua LX" portal (https://naminharualx.cm-lisboa.pt/,
  verified 2026-12-10 from lisboa.pt and junta pages; free for
  individuals, also by phone 800 910 211). The WARNING notice
  repeats the demand count. "Give it away instead" goes back
  to K2.
- K7 done: the same celebration as the sell "It's live"
  (confetti + furniture + polaroid card), with "Free" instead
  of the Figma mock's €140, "Thanks for giving it a second
  life", "We'll remind you the day before the pickup", "Back
  to home". The reminder is Figma's copy; no reminder system
  exists yet.
- Entries: the Boxie picker "Give something away" jumps
  straight to /doar (like sell jumps to /publicar); typed
  give intents in the sell chat and in /boxie route there after
  Boxie's reply. The bottom nav is hidden on /doar.
- Deliberate deviations: the K2 "3 within 2 km" reads 2 (the
  list's length — Figma draws 3 on K2 and 2 rows on K4);
  K4 shows the real pickup map instead of Figma's blue
  illustration tile; the K1 footer is the ActionTray (the
  sell photos step does the same — Figma draws a plain
  composer there).

### AI find (/boxie)
- Tapping "Find something" posts it and Boxie asks "What are
  you looking for?" (new key boxie.askWhat). The answer runs
  src/lib/boxie-find.ts over the full catalogue (local +
  Supabase + mocks) and shows the matches as tappable cards
  (photo, title, price, location, status → the detail page).
- Extraction is rules-based EN+PT: item → category (sofa →
  Armchair, the closest seating — there is no sofa category),
  colour incl. wood tones ("mesa de carvalho"), price ("até
  200€", "entre 50 e 150", "grátis" → €0), condition. Later
  messages refine the search ("só os verdes", "até 150€") by
  merging filters. A question about a named listing ("quanto
  custa a secretária?") is not a search — Boxie answers it
  from that listing, as before; a sell message shows the
  "Add photos" jump instead of results.
- Matching: only buyable listings (everything except Reserved
  and Collected — "Available again" counts, same rule as the
  text search in boxie.ts); up to 6 exact matches, otherwise
  up to 3 closest in the same category, labelled as such.
  Verified against the real catalogue: "secretária de
  carvalho" → Oak desk + TONSTAD; "green sideboard under 150"
  → Green sideboard €140; "procuro uma cama" → Cherry wood
  bed; a green sofa under €200 correctly finds nothing exact
  (no green armchair exists) and shows the closest armchairs.
- The old text-list reply in boxie.ts stays as the fallback
  for the model route; the cards are the /boxie UI.

## Supabase photos allowed in next/image (2026-12-10)

- Home crashed with "Invalid src prop ... hostname exkopsgdjtglbftluggv.supabase.co is not configured under images": published listings store photos in Supabase Storage, and next/image only allows the hosts listed in next.config.ts (picsum.photos was already there for the mocks).
- next.config.ts now also allows `https://*.supabase.co/storage/v1/object/public/**` (wildcard host, so it survives a Supabase project change; scoped to public storage objects). This fixes every next/image use of a Supabase photo: home mosaic, Explore, favourites, detail hero, donate preview.
- next.config changes need a dev-server restart to take effect.

## Plan card is per-profile, with an empty state (2026-12-10)

- "Anúncios ativos" already counted only the profile's own listings
  (useMyListings: the account's local key + its Supabase rows with
  seller_id = the account, never the mocks or another account's
  rows) — verified against loadMyListings, and the per-account
  isolation fix is on the Mac. A count like 13 means that account
  really has 13 of its own listings (e.g. repeated test publishes);
  "Os teus anúncios" (1e.1) shows which ones.
- If the profile has no plan information at all — no own active
  listings, no saved finds, no rehomed items — the card now shows
  "Boxie ainda não tem planos para hoje" (perfil.planEmpty, EN+PT)
  instead of chips. The old "Sell your first item" chip covered
  exactly that empty case, so it is gone (perfil.planSellFirst
  stays in i18n, unused).

## Terminar sessão in the 1e account section (2026-12-10)

- Lucas asked for the logout in the "A TUA CONTA" section on /perfil.
  A "Terminar sessão" row now sits after "Ajuda e segurança", same
  behaviour as the Settings logout (signOut, then home): a NavRow
  with no chevron and an onClick, reusing settings.logout. It is not
  drawn in Figma 1e. The Settings logout stays as it is.

## One-time removal of local-only listings (2026-12-10)

- Lucas asked to delete his listings that are outside the database
  (the "Os meus só locais" choice): the 12 mock listings stay, and
  the listings in Supabase stay. Only his own local listings that
  Supabase does not have go — guest publishes and publishes whose
  background sync failed.
- The listings live in this browser's localStorage (per-account
  key), so the cleanup runs in the app, not from outside:
  pruneLocalListingsNotInSupabase (user-listings.ts) compares the
  account's local ids with its Supabase rows (seller_id = the
  account) on the first page load, keeps the ones the database has,
  deletes the rest, and marks a per-account flag so it never runs
  again. It aborts without touching anything when Supabase is not
  configured or the query fails — a failed check must never look
  like an empty database. The shared legacy key is not touched.
- TEMPORARY: remove the function and its call in useUserListings
  once Lucas confirms the count dropped, so it never ships as
  product behaviour.

## "Sold nearby" relabelled "similar listings" (2026-12-10)

Lucas's screenshot showed "€449 · 12 sold nearby" on the price-range
step. The count is `prices.length` in `SellReview`'s `PriceRange` —
when live, the number of comparable ACTIVE eBay listings (12 live
comps, max €449), not sold items and not nearby (eBay DE). The mock
(6, €100–€180) only shows in the example draft when no live source
answers. Real sold counts via eBay's own APIs are not possible:
Finding API `findCompletedItems` was retired Feb 2025, Browse API
returns active listings only, Marketplace Insights is closed to new
applicants.

Lucas chose to relabel instead of removing: the i18n key
`review.soldNearby` became `review.similarListings` — "{count} similar
listings" / "{count} anúncios semelhantes" — in `src/lib/i18n.ts`
(EN+PT) and `src/components/sell/SellReview.tsx`. Deliberate
deviation from Figma, which draws "6 sold nearby".

## "Any day, any time" fills the whole pickup window (2026-12-10)

- Lucas typed "still this week, any day and any time" in step 4
  and Boxie answered as if it was set, while the screen still
  said "Pick a day" with nothing selected and Continue disabled.
  Root cause: the assistant had no "any" rule — the model prompt
  only said to add named days/times, and the rules fallback
  classified the message as "other" (no weekday/price keyword),
  so no patch was produced at all.
- Now "any day" (EN+PT: any day(s), every day, qualquer dia,
  todos os dias) adds every day in the named (or current)
  urgency window, and "any time" (any time, anytime, qualquer
  hora/horário, a qualquer hora) adds all four time labels to
  every picked day; both together set the window too. Covered
  in the model prompt (daysLine) and in the rules fallback, and
  the classifier now reads these phrases as sell. "Any time"
  alone still needs pickup words, so "can I change the price
  any time?" does not expand; with no days picked it asks for
  the days instead of patching nothing.
- The chips stay visible with everything selected (Lucas's
  choice): new isFullPickupExpansion (sell-draft.ts) detects a
  full-window expansion, SellReview keeps it in chatPickup.any,
  and hidePickupChips exempts it — so the seller sees what was
  set and narrows it by unticking. A later patch that narrows
  to specific days clears the flag and the hide rule applies
  again. The tray summary then reads "Gone by 10, 11, 12, 13"
  and Continue is enabled; step 5 shows all times selected.
- Verified live on the rules path (VM server, no key): "still
  this week, any day and any time" → This week, T 10 / F 11 /
  S 12 / S 13 with all 4 slots each; PT equivalent identical;
  "any day" alone → days only; "Saturday morning" unchanged;
  "can I change the price any time?" → no patch; "Olá" still
  greets. The model path (Groq) is untested from the VM — Lucas
  to try it on localhost with the key.

## Photo with no furniture: "couldn't identify" + back to attach (2026-12-10)

- Lucas: when the user sends a photo that clearly is not furniture,
  Boxie must say it could not identify the item and then show the
  attach-image component. Before, the analysis route already had
  isFurniture in the model prompt, but a false answer collapsed
  into the generic fallback — so a photo of a cat silently became
  the example sage-sideboard draft in review.
- The route now answers { analysis: null, source: "model",
  notFurniture: true } when the model read the photos and found
  no furniture in any of them (prompt sharpened: none of the
  photos shows furniture → false; at least one does → analyse
  that one). No key / model failure / bad JSON still fall back
  to the example draft, as before — without a model there is
  nothing to identify with.
- boxie-analyse.ts carries notFurniture through (source stays
  "model" for the log). Sell flow: the analysing step goes back
  to the photos step with the Boxie message photos.notFurniture
  ("Não consegui identificar um móvel nestas fotos — podes
  tentar outra? Uma foto nítida do móvel inteiro funciona
  melhor.") above the attach card, no price suggestion, and the
  analysed-key guard is reset so a retry works. The notice
  clears as soon as the photos change. Donate flow: same signal,
  the message is appended to the K1 chat and the flow returns
  to the chat stage with its thumbnails + tray.
- Verified: parsePhotoAnalysis keeps isFurniture false (direct
  node test); route without a key still answers fallback;
  /publicar and /doar 200; tsc + lint + build pass. The live
  model path (Groq) is untested from the VM — Lucas to try it
  on localhost with the key, e.g. a photo of a pet or a car.

## Minimum 14px for long reading text (2026-12-10)

Lucas's rule: long reading text must be at least 14px (`text-sm`).
Titles and captions are excluded — they keep their Figma sizes.

Audit (2026-12-10): the main long texts were already at 14px or
more (chat messages `text-sm`, listing description `text-sm` on the
detail page). Five body-copy spots were below 14px and were bumped
to `text-sm leading-5`:

- `SellReview` step 1 preview: the listing description was 13px —
  the same text is 14px on the detail page, so this also fixes an
  inconsistency.
- `Notice` body (auth/info notices).
- `mensagens/[id]` pickup reminder body.
- `perfil/notificacoes` pickup notification body.
- `perfil/denunciar/motivo` privacy note (was 12px).

Deliberately unchanged: subtitles under headings (welcome, photo
and step subtitles), one-line list previews and metadata (price,
location, status, counts), chips/buttons/badges, overlines,
legends, form labels and short error messages, and the price-range
axis labels. Figma draws the bumped spots at 13px/12px, so this is
a deliberate deviation from 1:1, chosen by Lucas.

## Photo recognition disabled for now (token saving, 2026-12-10)

- Lucas asked to switch off image recognition for now, to save
  model tokens: one 3-photo analysis uses ~7k tokens against
  Groq's ~8k/min free budget. The analyse-photos route is the
  only place that sends images to the model (chat and the sell
  assistant are text-only), so it carries a kill switch:
  PHOTO_ANALYSIS_ENABLED = false makes it answer the fallback
  immediately without calling the model. Set it to true to
  re-enable recognition.
- While disabled, publishing behaves exactly like a failed
  analysis (the fallback Lucas approved): the review opens on
  the example draft and the price suggestion (eBay/OLX, no LLM
  tokens) still runs. The donate flow uses the same route, so
  it falls back the same way. The "no furniture" message from
  the previous change cannot trigger while recognition is off
  — there is no model reading the photos to say so.
- Verified: POST to the route answers { analysis: null, source:
  "fallback" } and the server logs "disabled (kill switch),
  fallback"; tsc + lint + build pass.

## "Find something" reset the thread from the sell chat (2026-12-10)

Lucas: tapping "Find something" showed the message, then reset.
Reproduced in the Mac's Chrome (2026-12-10 17:45): on /boxie
itself the tap works — the thread stays and the search runs.
But the Boxie welcome reached from the home page is the sell
chat (/publicar, SellChat), and there the tap posted the user
bubble + Boxie's "I'll take you to the search" reply, then
navigated to /boxie after the typing finished. /boxie mounts a
fresh, empty chat, so the thread the user just saw vanished and
the welcome screen came back — that was the reset.

Fix: the find intent now travels with the navigation.
`SellChat.pick("find")` jumps straight to `/boxie?find=1`
(like "sell" jumps to the photos step — no local reply first),
and a typed find message in the sell chat also routes to
`/boxie?find=1` after its reply. /boxie reads `?find=1` and
opens in find mode (Boxie asks what the user is looking for),
once, then strips the param so a refresh does not start it
again. The thread continues; nothing vanishes.

## Detail back returns to the previous page (2026-12-10)

Lucas: from a listing detail, back must return to the page he
was on, not always to Explore. The detail back button was a
plain link to /explorar, so coming from Home, Favourites, a
Boxie search or Your listings always landed on Explore.

Fix (`ListingDetail`, the only back button — `UserListingDetail`
renders it): the button now calls `router.back()`, which
returns to the previous page in the browser history. A fresh
tab / direct link has no previous page in the tab
(`history.length <= 1`), so it falls back to /explorar, the
previous behaviour.

## Boxie conversation is kept (2026-12-10)

Lucas: going back from a listing detail must return to the
conversation, not to the start of the chat. The thread lived
only in the page's state, so leaving /boxie to open a listing
and coming back remounted an empty chat — the welcome screen
came back and the conversation was gone (the detail back button
already returned to /boxie; the thread itself was lost).

Fix (Lucas chose "Guardar a conversa sempre"): the thread is
saved per account in localStorage (`src/lib/boxie-thread.ts`,
`stoops:boxie-thread:<account-id>`, last 100 messages) and
restored on mount — messages, find mode, last merged search
filters and the sell CTA. Result cards are stored as listing
ids only and re-resolved against the current catalogue at
render time, so a card appears once its listing (local or
Supabase) has loaded, a deleted listing's card drops, and the
thread never carries a photo's data URL into storage. The
save is gated on the restore having run, so the initial empty
state never wipes the stored thread. A "Nova conversa" button
in the top bar (only while a conversation is open) clears the
thread and brings the welcome back — Figma's top bar has only
a spacer there, so this is a deliberate addition; the welcome
itself keeps the spacer and stays 1:1.

## Restored thread reused message ids (2026-12-10)

Lucas: after going back to the conversation and typing another
piece of furniture, the Next.js console showed an error. Cause:
message ids restart at "m1" on every mount (`idRef` starts at
0), so after a restore the next message reused the first
restored message's id — React keys collided ("two children
with the same key") and TypingMessage (which keys on the id)
saw the new reply as the old one. Fix: `restoreThread` now
continues the counter past the highest restored id, so new
messages get fresh ids.

Follow-up (same day, Lucas pasted the error: duplicate key
`m4`): continuing the counter alone was not enough, because
the stored thread itself already carried duplicates (saved
while the bug was live) — restoring it still collided. The
restore now also deduplicates: every message gets a unique
id, keeping the first occurrence's id so its typing animation
is not replayed, and the save then cleans the stored thread.
Note: the fix only takes effect on a full page reload — Fast
Refresh keeps the broken in-memory state (and the duplicate
ids already in it), so the error persists until the page is
reloaded.

## Boxie scroll follows the latest, like Claude (2026-12-10)

Lucas: the chat should behave like Claude's — focus on the
current conversation, showing only what was just typed, and
let him scroll up for old messages. Until now every new
message forced the view to the bottom, so scrolling up to
read an old message yanked the view back down, and the
composer (absolute, at the bottom of the page) scrolled away
with it.

Fix: the page tracks whether the user is near the bottom.
New content auto-scrolls to the latest only while they are
following; scrolling up pauses the follow and shows a round
jump-to-latest button above the composer, and sending a
message always returns to the latest. The composer is now
fixed to the viewport bottom in this chat (same 358px size
and position as the shared floating variant), so it stays
there to reply while reading old messages. The shared
Composer is untouched — the other chats keep the absolute
floating variant.

## LCP image warning in the terminal (2026-12-10)

Lucas: the VS Code terminal showed a Next.js warning — an
image (`picsum.photos/seed/stoops-furniture-12/800/600`, a
mock listing photo) was detected as the Largest Contentful
Paint (LCP) and Next.js asked for `loading="eager"` if it is
above the fold. This is a performance warning, not an error:
the photo is the biggest thing on screen when the page
loads, but it was set to load lazily, so it painted late.

Fix: `MosaicTile` and `ListingCard` take an optional
`priority` prop (priority = eager + preload, otherwise
lazy), and the first tile/card loads eagerly — the first
mosaic tile on Home, the first card in Explore, and the
first result card in the Boxie chat. The detail hero already
had `priority`. Only the first image in each list is eager;
the rest stay lazy so the page does not preload every photo.

## Fresh find starts from zero, no history (2026-12-10)

Lucas: the "Find something" flow was showing the whole
conversation history. Rule: the history shows when he goes
into a product detail and comes back to the chat; when he
starts from zero it must not show the history. Cause:
`restoreThread` always restored the saved thread on mount,
and the `?find=1` handoff then appended the find flow to it
— so a fresh find from the sell chat opened on top of the
old conversation. Fix: when the URL carries a fresh-start
handoff (`?find=1` from the sell chat, `?say=` from the Home
composer), the restore is skipped and the handoff builds a
fresh conversation, which then becomes the saved thread. A
plain return to /boxie (e.g. back from a product detail)
still restores the thread.

## Newest message anchors to the top, like Claude (2026-12-10)

Lucas: the newest message should stay at the top of the
conversation, and the old one should only appear when the
user scrolls. Until now the view scrolled to the very bottom,
so the newest message sat just above the composer. Now the
newest user message anchors to the top of the viewport (just
below the sticky header, via `scroll-mt-16`), with the reply
below it — the current exchange is what is shown, and older
messages are above. A long reply still follows the bottom so
its latest text stays visible (only while the user is
following); a short reply already fits under the anchor, so
the view stays put. Scrolling up pauses the follow and shows
the jump-to-latest button, as before.

## Anchor holds after returning from a detail (2026-12-10)

Lucas: the history shows as asked, but the Claude behaviour
was missing in one flow — search "mesa", open a table, come
back to the chat, type "uma cadeira": the view showed both
exchanges instead of anchoring the newest one to the top.
Cause: when the reply arrived and the content ran past the
viewport, the view followed the bottom, which put the old
exchange above the new one. Fix: the anchor now holds — when
a reply arrives the view keeps the newest user message at
the top (reply below it) instead of dropping to the bottom,
even for a long reply; the reply flows below the anchor and
the user scrolls down to read it. The jump-to-latest button
also returns to the anchor now, not to the bottom.

## Anchor needs a bottom spacer for short conversations (2026-12-10)

Lucas: still not working — a short find conversation ("Find
something" → "chair" → "table") showed every exchange at
once instead of anchoring the newest one to the top. Cause:
for a short conversation the page has nothing (or almost
nothing) to scroll — the content fits in the viewport — so
`scrollIntoView` cannot move the newest user message to the
top and the old messages stay visible above it. The anchor
only worked once the conversation grew long enough to scroll.
Fix: a bottom spacer (`h-[80dvh]`) below the last message
makes the page tall enough for the anchor to scroll, so the
newest user message can reach the top and the old messages
go above the viewport, even for a short conversation. The
spacer is empty space below the last message; the fixed
composer stays on screen above it. The "following" check now
measures the end of the messages (`bottomRef`) instead of
the bottom of the page, which sits a full spacer below the
last message.

## Return anchors to the last message sent, 24px from the top (2026-12-10)

Lucas: when he comes back to the chat, the anchoring has to
start from the last message sent, with a spacing of 24px
from the top. Two changes. Spacing: the anchored user
message used `scroll-mt-16` (64px), which left only an 8px
gap below the 56px sticky header — it is now `scroll-mt-20`
(80px), so the message sits 24px below the header. Return:
until now the anchor on a restored thread respected the
"following" state, so if the user had scrolled up when they
left, coming back did not anchor to the latest exchange. A
restored thread now always anchors to the last message sent
on return (a one-shot flag consumed by the scroll effect),
even if the user had scrolled up when they left.

Spacing adjusted to 16px (Lucas, 2026-12-10): the anchor
gap below the header is now 16px (`scroll-mt-[72px]`, header
56px) instead of 24px.

## Give attach in the Boxie chat, /doar K1 disregarded (2026-12-10)

Lucas: in the give flow, after Boxie's message ("Giving
something away is easy — I'll take you there and we'll set
it up together.") the image attach component must show, and
the second screen he attached (/doar's K1 chat, with its own
"Hi! What would you like to do today?" greeting) is to be
disregarded. Until now a give intent replied and then jumped
to /doar (typed message, after the reply finished typing) or
jumped straight there (welcome picker). Now the attach shows
below Boxie's reply in the Boxie chat: the armchair tile
while empty, the thumbnails once photos are added, camera
via getUserMedia with gallery fallback (same pattern as /doar
K1), and the ActionTray (photo count + Continue + the attach
menu) in place of the composer. Continue hands the photos to
/doar through a module handoff (`set/peek/takePendingDonate
Photos` in `src/lib/donate.ts`), and /doar starts at the
destination step (analysing) instead of its K1 chat — a
direct visit to /doar still starts at K1 as before. Only the
give-photos flag is kept in the saved Boxie thread (the
photos themselves are never stored there, no data URLs), so
coming back shows the attach again, empty, and the user adds
the photos again.

## Back button to the 3 options; sell-chat give goes to /boxie (2026-12-10)

Lucas: once an option is chosen, the top-left button must be
a back arrow, not a close — tapping it returns to the initial
chat with the 3 options. Until now it was always an X to
Home. Now, in a conversation (after an option is chosen) the
top-left is a back arrow that starts fresh (same as "Nova
conversa": clears the thread and shows the welcome with the 3
options); on the welcome itself it stays an X to Home.

Lucas, same day: the donate flow was still as before, without
the requested change. The give attach in /boxie was done, but
the sell chat (/publicar, reached from the Home composer)
still routed its give intent to /doar — that entry was never
changed. Now the sell chat's give goes to the Boxie chat
instead: the picker jumps straight to `/boxie?give=1` (like
find with `?find=1`), and a typed give routes there after the
reply. /boxie reads `?give=1`, skips restoring the old thread
(fresh start), posts "Give something away", Boxie replies and
the photo attach shows below it. Note: this is a change to the
running code, not just a reload — if the Mac still shows the
old flow, do a full page reload (Cmd+R); Fast Refresh may not
have picked up the earlier give-attach change.

## Give attach is the sell attach now (2026-12-10)

Lucas (screenshot of the give reply + the peach armchair
tile): "substitua essa imagem pelo componente de anexar
imagem igual o fluxo de venda". The give attach in /boxie
showed the /doar K1 armchair tile (peach rectangle, blue
armchair) while empty. Now it uses the same component as the
sell flow: new shared `src/components/sell/PhotoAttachCard`
(the 5a dashed card — ExampleFan while empty, 3-column
thumbnails once photos are added, "Add a photo", Take photo /
Gallery buttons, hidden gallery input, file reading). It is
used by SellPhotos (replacing its inline card, same
behaviour) and by the give attach in /boxie (replacing the
armchair tile). The camera dialog stays in each parent;
the card only calls `onTakePhoto`, and the parent keeps the
gallery input's ref so its ActionTray can open the gallery
too. The armchair tile is gone from /boxie.

## Donate steps use the sell flow's transitions (2026-12-10)

Lucas: apply to the rest of the donate steps the same text
transition animations and components as the sell flow. Until
now /doar rendered Boxie's messages as plain text and the
steps appeared at once (only K7 done already faded in).

- K1 chat: Boxie's messages type word by word (TypingMessage,
  only the newest reply types); once it finishes, the attach
  and the ActionTray appear — the attach is now the shared
  PhotoAttachCard (the armchair tile, the thumbnails, the
  file input and the file reading are gone from /doar). The
  camera dialog stays in /doar.
- K2 destination: Boxie's recommendation types, then the
  destination options and the Continue button fade in.
- K3 preview, K4 institutions, K5 arrange, K6 city: the
  content fades in on entry (no Boxie message there, so the
  fade is the transition).
- A message / recommendation that already finished typing
  renders as plain text, so going back to a step does not
  re-type it (same as SellReview's played steps).

## Give flow needs 2 photos to continue, like sell (2026-12-10)

Lucas: the rule stays the same — minimum 2 photos to
continue. The give attach (Boxie chat and /doar K1) had
Continue enabled with a single photo (`length === 0`
disabled it); the sell flow disables it until 2 photos.
Now both give Continues (the Boxie chat's `continueGive`
and /doar K1's tray) need at least 2 photos, matching the
sell flow and the attach card's "Add 2–5 photos" title.

## K1 chat has no generic greeting (2026-12-10)

Lucas (screenshot): when going back, the K1 chat must not
show "Hi! What would you like to do today?". That opener
belongs to the Boxie welcome — in the give flow the
conversation already started ("Give something away" →
"Lovely! Add a few photos…"). The pre-seeded greeting
(`donate.greet`, m1) is gone from /doar's K1 chat, so
coming back from the destination step (or visiting /doar
directly) starts straight at the give intent.

## Neighbour option drops the "2–3 days" (2026-12-10)

Lucas: the first destination option must find users near
the user's location, and the day can be removed. The
"2–3 dias" is gone from the neighbour subtitle (EN+PT) —
it now reads "Free on Stoop · recommended" / "Grátis na
Stoop · recomendado". The map work for the three options
(nearby users, charity shops, city collection point) is
scoped separately: profiles are owner-only readable, so
nearby users need either the listings table (public, with
coordinates) or a new privacy-safe profiles location view;
Cáritas Lisboa is verified at Av. Sidónio Pais 20
(38.7303, -9.1516) while "Loja Solidária Arroios" is a
Figma name with no verified furniture-donation address;
the monos collection is door-to-door by appointment, so
its "point" on a map is the user's address.

## Neighbour option finds real nearby users (2026-12-10)

Lucas chose the profiles view (zone only, new SQL) over the
listings table for finding nearby users. New file
`supabase/profiles-nearby.sql`: view `public.profiles_nearby`
with `security_invoker = false` (profiles RLS is owner-only,
so a plain view would return just the caller's own row) and
a grant to `authenticated` only. It exposes just id,
display_name (first name → username → email handle) and
zone_lat/zone_lng — coordinates rounded to 2 decimals
(~1.1 km grid), only for accounts with location_status =
'granted' and coordinates. No email, no full name, no exact
location, no birth date. The app shows a neighbour by first
name + zone ("Marta · Estrela, 1.2 km") and drops a dot on
the rounded zone point, never on their door.

- `src/lib/nearby-users.ts`: reads the view, computes the
  haversine distance client-side from the rounded zone
  point (approximate by design), filters to 5 km, closest
  first, excludes the requester. Returns null when the view
  cannot be read (SQL not run yet / Supabase not configured)
  — the flow keeps working without the list.
- New `NearbyUsersMap` (Leaflet, Esri tiles): the donor's 500 m
  area circle plus one terracotta dot per neighbour on their
  zone point (divIcon, no image asset).
- Donate flow: choosing "A neighbour" now goes to a new
  "Neighbours nearby" step (map + list, name + zone +
  distance) before the free preview; the option subtitle
  shows the real count ("3 nearby · Free on Stoop ·
  recommended") once loaded; preview's back returns to the
  neighbours step. No saved location → a note + "Set my
  location" (deep link to /localizacao?returnTo=/doar);
  loading / view not ready / nobody within 5 km each show
  their own note and Continue still reaches the preview, so
  the flow is never blocked.

To go live Lucas runs `supabase/profiles-nearby.sql` once in
Supabase → SQL Editor (same as profiles.sql / listings.sql).
Until then the step shows "Couldn't load nearby users yet"
and the flow works as before.

## Back arrow after "Sell something" too (2026-12-10)

- Lucas: after tapping the "Sell something" option, the top-left
  must be a back arrow as well — like find/give, which already
  got it. Before, sell left /boxie for /publicar, where the
  photos + analysing steps showed the close (X) to Home.
- Both /boxie entries into the sell flow (the picker option and
  the "Add photos" CTA after a typed sell intent) now navigate
  to /publicar?entry=sell&from=boxie. /publicar reads ?from=boxie
  and the photos step (SellPhotos onBack prop) + the analysing
  step show a back arrow to /boxie instead of the close. The
  bottom-nav + entry and the Home-composer ?say= entry keep the
  close to Home — they did not come from the chat.
- Back goes to plain /boxie: the thread is empty when the picker
  is tapped (the welcome only shows with an empty thread), so
  the initial chat with the 3 options comes back; from the CTA
  the saved conversation restores instead. Review and preview
  already had their own in-flow back arrows and are unchanged.
- Verified: tsc + lint + build pass; /publicar?entry=sell&from=boxie
  and /boxie 200.

## Real user-to-user chat (2026-12-11)

Lucas: the chat must be real — users talk to each other after
tapping the button on a listing. New file
`supabase/messages.sql`: `public.conversations` (one row per
buyer + listing + seller; unique on those three; listing
title/image and both names denormalised, because profiles
RLS lets each user read only their own row) and
`public.messages` (conversation, sender, body, read_at).
RLS: only the two participants can read a conversation or
its messages, and only a participant can write; the buyer
creates the conversation. Realtime is enabled on both
tables (messages arrive live in the thread; if Realtime is
not enabled the chat still works, but new messages from the
other side only appear after a reload).

- `src/lib/messages-db.ts`: getOrCreateConversation (find
  or create, race-safe via the unique constraint),
  listConversations (with last message + unread count),
  getConversation, listMessages, sendMessage (bumps the
  conversation's updated_at so the inbox re-sorts), markRead
  (read_at), subscribeToMessages (Realtime INSERT). Nothing
  throws — a missing setup returns null / [].
- `Listing.sellerId` (new): Supabase listings carry the
  seller's account id (`listings-db.ts` toListing); mocks
  have none, so there is no real person to message there.
- New `RealChatThread`: header (other party + listing),
  item card linking back to the listing, message bubbles
  grouped by sender with one timestamp (HH:MM) per group,
  Composer, auto-scroll, Realtime inserts (deduped against
  the optimistic send), mark-read on open and on arrival,
  refetch when the tab comes back.
- Inbox `/mensagens`: real conversations (buyer or seller),
  listing photo + other party's initial, last message +
  time (HH:MM today, DD/MM older), unread badge. Filters
  Todos / Não lidas work; Favoritas has no data yet and
  shows its own empty state. Empty inbox explains to tap
  "Ask seller" on a listing. The hardcoded João demo row is
  gone from the inbox — the demo stays reachable from the
  TONSTAD detail page (/mensagens/joao), where the pickup
  simulation lives.
- `/mensagens/[id]`: "joao" still renders the Boxie demo
  (localStorage thread + pickup state machine, unchanged);
  any other id renders RealChatThread. The demo's load/save
  effects are guarded so they never touch the demo state
  when a real conversation is open.
- Detail "Ask seller" / "Make an offer": real listing →
  find-or-create the conversation with the seller and open
  it; your own listing → the footer is hidden; mock TONSTAD
  desk → the João demo; other mocks → buttons disabled
  (no account to message). If the chat tables are not set
  up yet, the button falls back to the inbox instead of
  opening a conversation with the wrong person. Offers are
  typed as messages for now — no structured offer UI yet;
  image messages are not sent yet (attach stays off).

To go live Lucas runs `supabase/messages.sql` once in
Supabase → SQL Editor (same as profiles.sql / listings.sql).
To test end to end: publish a listing from account A, log
in as account B, open that listing, tap "Ask seller", send
a message; it appears in A's inbox (unread badge) and A can
reply live.

## Boxie answers listing questions inside the real chat (2026-12-11)

Lucas: Boxie must be inside the chat to answer questions about
the listing's information. When the BUYER sends a message in a
real thread, Boxie (rules path, `replyForListing`) answers from
the listing's data only — availability, price, dimensions,
condition, location, seller — and the reply is posted in the
shared thread, visible to both sides, rendered with the Boxie
mark (never the seller's avatar), so neither side mistakes it
for the seller. The thread carries the same AI tag as the demo
("Some questions can be answered by our AI agent").

- When Boxie stays quiet: offers (negotiation is the seller's
  call, per the system-prompt doc §4.4 — now that there is a
  real seller, Boxie never counters or accepts on their
  behalf), anything Boxie cannot answer from the data
  (escalate — transport, missing dimensions, off-topic), and
  the seller's own messages (Boxie never answers the seller).
  Pickup questions get the listing's pickup place + times
  only — the scheduling itself stays with the seller (no slot
  picker in the real thread).
- Rules path, not the model: deterministic, listing-data-only
  answers in a shared thread, no tokens and no hallucination
  risk. Swapping `replyForListing` for `askBoxie` in
  RealChatThread would turn the model on (one-line change).
- Storage: `messages.sender_role` ('user' | 'boxie'), added
  to `supabase/messages.sql` (in CREATE TABLE + an idempotent
  ALTER for tables created before it). A Boxie reply is stored
  with sender_id = the conversation's seller — Boxie is the
  listing's assistant, speaking on the seller's behalf — so
  the buyer gets an unread badge for it and the seller does
  not. The INSERT policy now lets a participant post a Boxie
  message as the conversation's seller. Known limitation: a
  participant could fake a Boxie message this way; a
  server-side post would close that.
- The Realtime publication adds in messages.sql are now
  guarded (safe to run twice).
- `isOffer` is exported from `src/lib/boxie.ts` for the
  offer check. `sendBoxieMessage` in messages-db.ts posts
  the reply (and bumps updated_at). The inbox unread count
  needs no change: a Boxie message counts as unread for the
  buyer (sender is the seller) and not for the seller.

To go live Lucas re-runs `supabase/messages.sql` once in
Supabase → SQL Editor (it is safe to run twice; the new
column and policy apply on top of the earlier run). Test:
account B asks "Ainda está disponível?" / "Quanto custa?" /
"Quais são as dimensões?" in a real thread — Boxie answers
from the listing, in the thread, with its mark; account A
(the seller) sees Boxie's answer too. An offer ("Aceitas
€70?") gets no Boxie reply — it is A's to answer.

## Inbox empty state (2026-12-11)

Lucas: when the user has no conversations, the inbox shows a
clear feedback instead of a blank list. The empty state is a
centred title + subtitle — "Ainda não tens conversas" /
"You don't have any conversations yet", with the hint to tap
"Ask seller" on a listing to start chatting. The "Não lidas"
and "Favoritas" filters keep their own one-line empty
messages. (The inbox already had a minimal one-line version
from the real-chat build; this makes it a proper feedback,
title + hint, in the app's empty-state pattern.)

## The 12 example listings are gone (2026-12-11)

Lucas: delete all listings not created by his two accounts.
The 12 Figma example listings (TONSTAD desk, sage sideboard
and 10 more, sellers João P., Marta S., ...) are deleted from
`src/data/listings.ts` — `LISTINGS` is now empty and the
catalogue is built only from real listings: the account's own
listings plus the public Supabase listings
(`useAllListings`). Only real listings show on Home, Explore
and in Boxie's find/search.

- Home mosaic: it was built on the mocks (MOCK_ORDER +
  `byId`, which would crash on an empty catalogue). It now
  takes the real listings, newest first, up to the 11 slots
  (3 rows of 3, then 2 tiles + the "See all" promo); a row
  renders only when it has a tile, so a short catalogue never
  leaves a blank row; with no listings at all the mosaic shows
  "No listings yet — publish your first item."
  (`home.noListings`, EN+PT).
- The João demo thread (/mensagens/joao) loses its item: the
  item card hides and the scripted pickup messages fall back
  to a generic desk in Lisbon. The pickup simulation itself
  still works (type a pickup question to start it, since the
  Make an offer / Reserve buttons lived on the item card).
  Boxie in the demo answers generally now (no listing to
  answer from).
- Detail pages for a former mock id fall through to
  UserListingDetail, which 404s. Boxie's find/search returns
  no matches from the (now empty) mock catalogue — it searches
  the real listings. DEFAULT_DRAFT (the example draft used
  when photo analysis fails) is a standalone draft object and
  is unchanged.
- The mock listing photos in public/listings (tonstad-desk.png,
  joao-avatar.png, marta-avatar.jpg, ...) are still on disk;
  only the TONSTAD desk photo and João's avatar are still
  referenced (by the demo thread's code paths that render
  them only when the listing exists — they no longer render).

## Sell flow top-left is a back arrow in every entry (2026-12-11)

Lucas (screenshot of the photos step): the X at the top-left
has to be a back button. The back arrow already existed for
the Boxie entry (`?from=boxie`), but his screenshot showed
the chat history — so he had entered via the Home composer
or the + button, where the X to Home was still showing. The
photos step (SellPhotos) and the analysing step now show a
back arrow in every entry: to /boxie from the Boxie "Sell
something" option, otherwise to the previous page
(`router.back()`, falling back to Home on a fresh tab with
no history). The X to Home is gone from the sell flow's
top bar. (The `Link`/`XIcon` imports in publicar/page.tsx
became unused and were removed.)

## Sell flow back arrow goes to the Boxie chat (2026-12-11)

Lucas, correcting the previous change: the back button has
to go back to the chat's main screen. The photos + analysing
steps' back arrow now always goes to /boxie (the Boxie chat
with the 3 options), in every entry — not to the previous
page. The sell flow is part of the chat, so back always
returns to it. The `goBack` (router.back + Home fallback)
and the `fromBoxie` conditional are gone.

## "Ask seller" / "Make an offer" open the seller's chat (2026-12-11)

Lucas: tapping "Ask seller" (and "Make an offer") must open
the chat with the user who published the listing. Both
buttons already called the same goToChat, but the publish
flow never saved the seller's account id on the local
listing — so `sellerId` was missing, the buttons were
disabled (`canMessage` false) and your own listing was not
recognised as yours (`isOwnListing` false). Fixed:

- Publish now saves `sellerId: user.id` on the listing.
- `useUserListings` backfills it for local listings published
  before this fix: the local key is per-account, so a listing
  there belongs to the current account. Guests keep no
  sellerId (no account).
- Supabase listings already carried sellerId (toListing), so
  the other account's listings open a chat with their seller
  once messages.sql is run.

Flow: logged out → Login (and back to the listing); a real
listing → find-or-create the conversation with its seller
and open /mensagens/<id>; if the chat tables are not set up
yet (messages.sql not run) it falls back to the inbox.
**Lucas still has to run supabase/messages.sql once in
Supabase → SQL Editor for the conversation to be created.**

## Composer active border is on the pill, not the input (2026-12-11)

- Lucas: the active border in the composer screenshot was wrong
  — it rang the text input inside, it has to be on the
  component's border. Cause: the global unlayered :focus-visible
  rule draws a 3px accent outline around any focused element,
  and the input's Tailwind focus:outline-none is layered, so it
  cannot override it (same root cause as the sell-form focus
  fix on 2026-12-10).
- Fix, same pattern as AuthField/SellReview: globals.css gains
  unlayered .composer input:focus-visible and .sell-composer
  input:focus-visible rules (outline: none), and both pill
  containers draw the active border themselves with
  focus-within:border-accent. Applied to both composers — the
  sell composer in the screenshot (SellComposer) and the shared
  Home/Boxie composer (Composer) — they had the identical bug.
- Verified: tsc + lint (1 pre-existing warning in user-listings.ts,
  the temporary prune code) + build pass; /, /boxie, /publicar 200.

## Photo recognition re-enabled (2026-12-11)

- Lucas: "Ative a api para identificar imagem". PHOTO_ANALYSIS_ENABLED
  in the analyse-photos route is true again — the route calls the
  model (Groq, first 3 photos) and the sell + donate flows get a
  real analysis instead of the example draft. The kill switch stays
  in the code: set it to false to disable recognition again.
- Verified: tsc + lint + build pass; POST to the route no longer
  takes the kill-switch branch — in the VM (no key) it logs "no
  key, fallback", so on the Mac, where the Groq key is in
  .env.local, the model call runs.

## Delete ALL listings, starting from zero (2026-12-11)

- Lucas: "apague todas as publicações pois vou inserir tudo do
  zero". Two parts, because listings live in two places:
  (1) Supabase — new supabase/delete-all-listings.sql, run once
  in the SQL Editor: delete from public.listings (the
  listing_private minimum-price rows cascade from it) and
  delete from storage.objects where bucket_id = 'listing-photos'.
  Accounts stay; conversations keep their denormalised
  title/image, and the file carries an optional commented block
  to delete the conversations too (their item card would link
  to a listing that no longer exists) — Lucas decides when he
  runs it. (2) This device — TEMPORARY one-time wipe in
  src/lib/user-listings.ts (wipeAllLocalListingsOnce, called from
  useUserListings on first load): deletes every local listings
  key — stoops:anuncios:<account-id> for both accounts, the
  guest key and the legacy shared key — then flags
  stoops:wiped-all-listings so it never runs again. The write
  notifies the storage hooks, so the catalogue empties on that
  same load. Favourites of deleted listings simply stop matching
  and show the empty state.
- The temporary prune from 2026-12-10 is removed in the same
  change (function, call and the now-unused getSupabase import):
  keeping Supabase listings while deleting local-only ones is
  moot when everything goes, and its removal was already pending
  — it also clears the lint warning its effect carried. The
  useAllListings comment is fixed too (LISTINGS is empty since
  the 12 examples were deleted on 2026-12-11).
- Verified: tsc + lint + build pass (lint clean). Still to do:
  Lucas runs delete-all-listings.sql in Supabase → SQL Editor,
  reloads the app (the wipe runs on load; the console logs
  "[listings] wiped all local listings: removed N"), confirms
  the catalogue is empty, then the temporary wipe code must be
  REMOVED and re-synced so it never ships as product behaviour.

## "Make an offer" bottom sheet (2026-12-11)

Lucas (Vinted modal screenshot): "Make an offer" opens a
bottom sheet like that modal, with the same information but
in Stoops' design. Tapping Offer goes to the chat with the
listing's owner. If the offer meets the minimum, Boxie says
it was accepted and shows the pickup dates/times; if it is
lower, Boxie says the offer was sent to the user.

- Sheet (`src/components/OfferSheet.tsx`): SellReview
  Edit-price sheet pattern (backdrop, rounded-t 28px, X
  close). Item row (photo, title, "Item price: €X"), three
  option cards — €X 10% off, €X 20% off (rounded to whole
  euros, so €10 → €9 / €8 like the reference), Custom ("Set
  a price") — the selected card gets the terracotta border,
  the offer amount below (an input when Custom), and a full
  width ink Offer button. Two Vinted lines are deliberately
  absent: Stoops has no buyer fee (so no "incl. fee" total —
  the offer amount is the total) and no daily offer limit
  (so no "offers left" note).
- Offer flow (ListingDetail.submitOffer): the offer is posted
  in the chat with the seller, then Boxie answers in the same
  thread. Acceptance is checked in Supabase, never in the
  browser: `supabase/offers.sql` adds `check_offer(listing,
  offer)` (SECURITY DEFINER, returns only a boolean) — true
  when the offer meets the seller's minimum
  (listing_private.min_price_cents), or the asking price when
  no minimum was set; false when the listing is not found.
  The buyer learns whether the offer was accepted, never what
  the floor is. Any check failure returns false, so the offer
  is treated as "sent" and never falsely claimed as accepted.
  Accepted → Boxie: "Offer accepted! … Pickup is in
  {location} — {pickup}" (or the no-pickup variant when the
  listing has no pickup times). Lower → Boxie: "Your offer
  was sent to {seller}." The listing status is NOT changed
  (the buyer cannot update the seller's row; reserving stays
  with the seller).
- "Ask seller" still goes straight to the chat; only "Make an
  offer" opens the sheet. Logged out, both go to Login first.
- **To go live Lucas runs `supabase/offers.sql` once in
  Supabase → SQL Editor (safe to run twice).** Until then the
  check returns false and every offer is treated as "sent".
  He also still has to run `supabase/messages.sql` for the
  conversation to be created.

## Edit + delete a published listing (2026-12-11)

- Lucas: Your listings (menu > Your listings) gets a ⋮ more-options
  icon per listing, opening a context menu with Edit and Delete.
  Edit reopens the listing's fields, photos included; Delete
  removes it from the app and the database.
- ⋮ menu (1e.1): ItemThumbRow gained an optional `trailing` slot;
  the anuncios page renders the EllipsisVerticalIcon button there
  (new PencilIcon/TrashIcon in icons.tsx), one menu open at a
  time, Edit + Delete rows in the attach-menu pattern (overlay tap
  / Escape closes it). Edit navigates to /publicar?edit=<id>.
  Delete opens a DeleteConfirmSheet (OfferSheet pattern): item,
  "this can't be undone", terracotta Delete + Cancel. The delete
  runs the database first, then the local copy — a failed delete
  keeps the listing and shows the error in the sheet instead of
  losing it. Guests have no remote copy, so only the local delete
  runs for them.
- Edit reuses the sell flow (/publicar?edit=<id>): the photos step
  with the listing's photo prefilled, no chat, no analysis (the
  fields are already filled), then the same review steps and
  preview. The draft comes from draftFromListing (sell-draft):
  title/description/category (reverse-mapped, Armchair →
  Armchairs)/material/condition/dimensions parsed back from the
  "85 × 120 × 45 cm" string/brand/weight/price/lowest, plus the
  offers + trust checks + structured pickup the listing now
  carries — picked days that fell out of the urgency window are
  dropped, and the save keeps the original pickup summary when
  nothing new is picked (listings published before the structured
  fields existed have nothing to prefill). Photos: Continue needs
  only 1 photo in edit mode (the listing already has one), and
  the "fill in the details yourself" links are hidden — they
  would blank the prefilled fields. The photos step's back arrow
  returns to Your listings (edit came from there, not the chat).
  The preview's button reads "Save changes", the done state
  "Your changes are live!", and the "Nothing is public yet" chip
  is hidden — the listing is already public.
- Saving an edit keeps the listing's id, status (a Reserved
  listing stays Reserved), seller, created date and tile; the
  place only changes when the profile has coordinates now.
  Locally it upserts (a listing that only exists in Supabase
  gets a local copy); remotely updateListingInSupabase writes
  every column except id/seller/status and replaces the photos
  (old files removed first, then the current set uploaded; the
  minimum is upserted, or deleted when cleared). New listings
  now carry the same fields (handleOffers/stable/smokeFree/
  petFree/pickupDays/pickupSlots/pickupUrgency) locally and via
  toListing, so the next edit prefills them fully. The listing
  lookup for edit is local first, then the Supabase row; a
  listing that is not the seller's (or a bad id) goes back to
  Your listings instead of opening an empty draft.
- Delete (listings-db): deleteListingFromSupabase removes the
  Storage files under <user>/<listing>/, then the row (the
  minimum-price row cascades); it returns true when there is no
  remote copy left, including when Supabase is not configured.
  No SQL change was needed: RLS already lets the seller
  update/delete their own rows and photos (listings.sql).
- Merge note: the parallel chat added its own update/delete
  functions to listings-db.ts and a duplicate deleteUserListing
  while this was being built — same feature, different shapes
  (its update took flat fields and skipped the pickup/flags
  columns; its delete took (userId, listingId)). The duplicates
  were removed, keeping the wired versions, and the seller_id
  guard (.eq("seller_id", …)) from its versions was kept on
  the update and the delete.
- Verified: tsc + lint + build pass; /perfil/anuncios,
  /publicar?edit=abc, /publicar, / 200. Not yet tested live:
  the full edit round-trip and the delete confirm on localhost
  (Lucas to try: edit a listing's price + photo, save, check
  Home/detail and Supabase; delete a listing, check it is gone
  from both).
- Free listings could not be edited (2026-12-11, found while
  checking the edit flow before Lucas tested it): step 3's
  Continue stayed disabled while price <= 0, and
  draftFromListing restores €0 for a genuinely free listing, so
  the seller got stuck on the price step. Fix: SellReview takes
  isEdit (passed from /publicar when editListing exists) and in
  edit mode €0 no longer blocks Continue — the listing is
  already public, so €0 means free, not "not set yet". New
  listings still need a price > €0 to continue. Verified:
  tsc + lint + build pass.

## Location permission shows only once, on first login (2026-12-11)

Lucas: the location permission confirmation does not need to
appear every time — only once, when logging in. The location
stays saved if the user allows it. Bug: after login the user
was sent to /localizacao on EVERY login, even after allowing
or declining. Cause: the login screen decided from the
location status in its render at submit time, which was still
the pre-login "undecided" (the profile loads after the
session). Fixed:

- `signIn` now returns the fresh location status from the
  profile it loads (ensureProfile is awaited inside signIn),
  and the login screen navigates with that status. A first
  session creates the profile as "undecided", so a new
  account still sees the screen once; "granted"/"declined"
  go straight back to where the user came from.
- The login screen's "already logged in" redirect now waits
  for the profile, not just the session: the profile load
  lags the session by a query, and deciding from the
  pre-load "undecided" would send a returning user to the
  location screen again.
- The decision + coordinates are saved on the profile
  (setLocation upserts location_status + latitude/longitude),
  so the next login reads them and skips the screen.

## Delete reflects at once, no refresh (2026-12-11)

- Lucas: deleting a listing had to reflect in the interface
  straight away, without a refresh. It did not: the row stayed
  until reload. Cause: useMyListings/useAllListings merge the
  local copy (reactive, via the storage hooks) with the Supabase
  rows, which load once per mount. Deleting removed only the
  local copy, so the stale remote twin reappeared in the merged
  list — deleting unmasked it. (Editing never had this: the
  updated local copy wins the merge by id.)
- Fix, all in src/lib/user-listings.ts: a module-level remote
  state ({version, deletedIds}) with invalidateRemoteListings(),
  subscribed via useSyncExternalStore. deleteUserListing calls
  it with the deleted id: the id is hidden from the merged lists
  at once (ids are UUIDs, never reused, so the tombstone can
  never hide a future listing), and the version bump refetches
  the remote rows in the background, so the lists stay correct.
  Applied to both useMyListings and useAllListings, so Home /
  Explore / Favourites get the same behaviour. The version and
  the deleted ids travel as one state object, so the hooks'
  memos can depend on it without an eslint exception; the
  server snapshot for the store returns the same object (the
  version starts at 0, same on server and first client render).
- Verified: tsc + lint (clean) + build pass; /perfil/anuncios,
  /, /explorar 200. Note: the first attempt missed the server
  snapshot, which broke the build's prerender of / (useSyncExternalStore
  requires one); fixed with the third argument. Not yet tested
  live: delete a listing on localhost and watch the row vanish
  without a reload.

## Chat buttons showed nothing when the chat could not open (2026-12-11)

Lucas: tapping "Make an offer" or "Ask seller" did not open
the chat. Cause: both buttons create the conversation with
the seller (`getOrCreateConversation`), and when that fails
they fell back to the inbox (`/mensagens`) silently — so a
tap landed on an empty inbox and looked like nothing had
happened. The conversation fails when the chat tables do not
exist yet, i.e. `supabase/messages.sql` has not been run in
Supabase → SQL Editor. Fixed: when the conversation cannot
be created, the detail stays put and shows a notice ("Não
foi possível abrir o chat. Corre o supabase/messages.sql no
Supabase → SQL Editor."), dismissible on tap, instead of
navigating to the inbox. The notice also covers the offer
sheet's Offer button (same failure) and a listing with no
seller to message. **Lucas still has to run
`supabase/messages.sql` once in Supabase → SQL Editor for
the chat to open at all** (safe to run twice; he also still
has to run `supabase/offers.sql` for offer acceptance).

## Preview 1:1 with Figma 121-1835 + offers toggle + carousel (2026-12-11)

- Lucas: the listing preview must be identical to Figma 16a.
  Preview (node 121-1835), keeping the map and the "This is
  what buyers will see…" message fixed and on top of the other
  components, like the buttons. "Open to offers" only appears
  when the seller marks "Let Boxie handle offers" in step 3;
  when unchecked, the lowest price must be disabled. The
  photos must scroll like a carousel.
- Figma 121-1835 (390×1171) read: hero 390×522, bottom sheet
  from y=455, chip 358×36 at x=16 y=1030 (bg #F6F3EF = surface,
  16px lock icon, 13px/18px text — the chip's style was already
  1:1), footer 390×89 from y=1082 with Edit 172 + Upload item
  170. The sheet shows title, price + "Open to offers",
  SELLER overline + description, DETAILS rows, seller row; the
  map is not drawn in this frame but stays in the preview per
  Lucas (it sits below the seller card in the scrollable sheet).
- Chip fix: it was already position:fixed, but with no z-index
  the sheet (z-10) scrolled OVER it — fixed in position but not
  on top. It now has z-40, like the footer, and sits 16px above
  the 89px footer (bottom-[105px], was 97px) as drawn (chip
  1030–1066, footer from 1082).
- Carousel: the hero was a single photo (photos[0]) with four
  static dots. SellPreview now takes all the photos and renders
  a horizontal snap carousel (one photo per swipe, scrollbar
  hidden); the pager dots follow the photo in view via the
  scroll position and are tappable to jump to a photo. The
  "It's live" card still uses the first photo.
- "Open to offers": the preview only shows it when
  draft.handleOffers is on. The same rule was applied to the
  detail page (ListingDetail): it showed the line for every
  Available item — the preview is "what buyers will see", so
  it must not promise offers the detail does not show, and
  vice versa. Listings from before the toggle existed have no
  value and the draft defaults it to on, so only an explicit
  off hides the line in either place.
- Step 3 (SellReview): turning "Let Boxie handle offers" off
  clears the minimum to €0 with it — without the toggle there
  is nothing to offer against, and the preview hides "Open to
  offers". The Lowest value (top row) and the lowest input in
  the Edit price sheet are both disabled while the toggle is
  off (dimmed, not focusable, not tappable); turning the toggle
  back on leaves €0 for the seller to set. The toggle's
  sub-line ("Yes from €X, counter below…") describes the
  on-state, so it is hidden while the toggle is off instead of
  reading "Yes from €0".
- Verified: tsc + lint + build pass; /publicar,
  /publicar?edit=abc, /anuncio/1, / 200. Not yet tested live:
  swipe the preview hero between photos, toggle offers off and
  check the lowest disables + the preview hides "Open to
  offers", and scroll the preview sheet to check the chip stays
  on top above the footer.

## Detail is the same as the preview (2026-12-11)

- Lucas: the listing detail screen must be the same as the
  preview. The preview is "what buyers will see", so the detail
  shows the same hero carousel, the same solid-white top bar,
  the same sheet blocks with the preview's 12px gaps, and the
  same "Open to offers" rule.
- Photos first: the detail could not have a carousel, because
  listings only kept the first photo — the rest were discarded
  at publish (the Supabase row already kept all the Storage
  URLs in image_urls, but toListing read only [0]). The
  listing now carries every photo (`Listing.photos`, first
  photo still `image`): toListing reads image_urls, publish /
  edit / donate save the full array locally (same data-URL
  pattern as the single photo already used — a few 1200px
  JPEGs per listing in localStorage, acceptable for the
  prototype), and the edit prefill reopens all the photos,
  not just the first. Older listings without the array fall
  back to [image] in the detail.
- Detail hero: the same snap carousel as the preview (one
  photo per swipe, scrollbar hidden), with the pager dots
  following the photo in view and tappable. The top bar is
  solid white now (the gradient scrim is gone) with the
  preview's surface back button; it keeps the listing's title
  and status (the detail cannot be titled "Preview").
- Sheet: the same blocks as the preview — title + price,
  SELLER + description, DETAILS, map, seller card — in a
  flex column with 12px gaps (Figma 2b drew 20px; the
  preview's 12px wins now that the detail follows it) and
  border-line separators (was border-line-subtle). The
  description overline follows the preview too ("Seller";
  Figma 2b reads "About" — the keys detail.description and
  detail.furniturePrefix are now unused and stay in i18n
  with the other unused keys). The category row follows the
  preview (Sideboards → "Storage › Sideboards", otherwise
  just the category — the "Furniture ›" prefix is gone), and
  the condition row follows it as well (Good → "Good, small
  chip on top", otherwise the translated condition + note).
- Deliberately still the detail's own: the footer actions
  (Make an offer / Ask seller, not Edit / Upload item), the
  seller's rating line when the listing has one (the preview
  shows the account's @handle / since year, and the listing
  carries no handle), no "Nothing is public yet" chip, and
  the desktop two-column layout (the preview is mobile-only).
- Verified: tsc + lint + build pass; /anuncio/1, /publicar,
  /publicar?edit=abc, /, /explorar 200. Not yet tested live:
  publish with 3 photos and swipe the detail hero, open the
  detail of a Supabase listing published from another device
  (photos come from image_urls), and edit a listing to check
  all its photos come back in the photos step.

## Boxie answers even when the catalogue has not loaded yet (2026-12-11)
- Lucas, 06:09: "a boxie nao ta respondendo no chat". He then confirmed
  (06:10) he had run the updated supabase/messages.sql, so the
  sender_role column and the Boxie insert policy are in place.
- Cause found in the code, beyond the SQL: RealChatThread resolved
  the listing only from useAllListings(), whose Supabase rows load
  in the background. A buyer who sent the first question before
  that fetch resolved hit `!listing` and handleSend returned early
  — Boxie stayed silent for that message, with no retry and
  nothing in the console. The same silence happened for any
  conversation whose listing never reached Supabase (publish sync
  is best-effort and only logs to the console), because the
  catalogue could never contain it.
- Fix: new loadListingById(listingId) in src/lib/listings-db.ts
  (single-row select, never throws, null on failure). handleSend
  now falls back to it when the catalogue has no listing for the
  conversation, and logs "[boxie] no listing found for
  conversation, staying quiet: <id>" when even that fails, so the
  cause is visible in the console instead of silent.
- The buyer / seller / offer / escalate rules are unchanged: Boxie
  still only answers the buyer's listing questions, never offers
  or transport.
- Verified: tsc + lint + build pass. Not yet tested live: buyer
  sends "Ainda está disponível?" in a fresh conversation right
  after opening the chat (before the catalogue finishes loading).

## Preview: price spacing 12px, footer buttons full width (2026-12-11)

Lucas (screenshot of the preview, price boxed in red): the
highlighted spacing must be 12px, and the buttons must be
full width up to 16px padding on the right and left. Fixed
in SellPreview:

- Price row: the gap between the price and "Open to offers"
  was 8px (gap-2); it is now 12px (gap-3), matching the
  title-to-price gap and the block's bottom padding, which
  were already 12px.
- Footer: the buttons were the Figma fixed widths (Edit
  172px, Upload item 170px) inside a 20px-padded container.
  They are now full width (flex-1 each) with 16px side
  padding (px-4) and a 12px gap between them — a deliberate
  deviation from the Figma 172px/170px widths, at Lucas's
  request.

## Logout then login goes home (2026-12-11)

- Lucas: when he logs out and logs in again, he must land on
  home. Before, the login sent him back to the gated tab that
  had asked for the login (usually /perfil) — the returnTo
  from the login gate — so a logout/login round trip ended on
  the profile instead of home.
- The logout (both "Terminar sessão" rows: /perfil and
  /perfil/configuracoes) now marks a sessionStorage flag
  (`stoops:just-logged-out`) before going home. On a
  successful login, `returnToAfterLogout` reads + clears the
  flag: if the login came from a bottom-nav tab (/perfil,
  /favoritos, /mensagens, /boxie) the user goes home
  instead. A login with a specific destination — a listing
  (/anuncio/…) or a conversation — still returns there, so
  "Ask seller" while logged out is not lost. The flag is
  consumed only on a successful login, so a wrong password
  keeps it for the retry. sessionStorage (not localStorage):
  it lives for this tab only, and a fresh visit behaves
  normally. The location screen still shows on a first login,
  now with returnTo=/ so it continues home after it.
- Verified: tsc + lint + build pass; /login, /perfil,
  /perfil/configuracoes, / 200; the flag logic checked in
  isolation (no flag → returnTo kept; flag + tab → home;
  flag consumed once; flag + listing/conversation → kept).
  Not yet tested live: log out from the profile, tap the
  user tab, log in, confirm home; then log out, tap "Ask
  seller" on a listing while logged out, log in, confirm
  the listing.

## Pickup time chips: multi-select, no "only" (2026-12-11)

Lucas (screenshot of the step-5 time shortcuts): more than
one chip can be selected, and the "only" goes out of the
labels. Changed in SellReview:

- The chips were single-select: tapping one replaced every
  picked day's slots with only that time, which is why the
  labels said "only". Now a chip toggles just its own slots:
  tapping "Afternoons" adds the afternoon slot to every
  picked day (keeping the ones already there) and tapping
  it again removes only the afternoon slot. "Any time" adds
  all four slots, or clears them all when every day already
  has all four. A chip is marked when every picked day
  includes its slots, so Morning + Afternoon can both be
  marked at once.
- Labels: EN "Mornings only" → "Mornings", "Afternoons
  only" → "Afternoons", "Evenings only" → "Evenings"; PT
  "Só de manhã" → "De manhã", "Só à tarde" → "À tarde",
  "Só à noite" → "À noite". "Any time" / "A qualquer hora"
  unchanged.

## Brand row removed from preview and detail (2026-12-11)

Lucas (screenshot of the detail rows, Brand empty): remove
Brand from the preview and from the listing detail too. The
Brand row is gone from SellPreview's detail rows and from
ListingDetail's detail rows. The brand field still exists in
the sell form and in the stored listing — only the row is
no longer shown to buyers.

**Correction the same day:** Lucas refined it — Brand only
appears in the details when the brand is identifiable. The
row is back in both places, but conditional: the preview
shows it only when `draft.brand` is set (non-empty), and
the detail only when `listing.brand` is set. An empty brand
no longer shows a bare "Brand" row.

## No price suggestion without a real analysis (2026-12-11)

Lucas reported the suggested price had always been €75 in
recent publications. Cause (confirmed in code, no hardcoded
€75 anywhere): it is the eBay median for used sideboards on
EBAY_DE, and it appeared whenever photo analysis failed or
hit the 10s cap — the sell flow called `suggestPrice` with
`analysis?.category ?? DEFAULT_DRAFT.category`, and the
example draft's category is "Sideboards". Tell-tale: the
review opened with the "Sage sideboard" example title. Lucas
chose the fix: when there is no real analysis, the flow
skips the price suggestion entirely and leaves the price at
€0 (lowest €0, no comps) for the seller to set by hand,
instead of pricing the example sideboard's category. Step-3
Continue stays disabled until the price is above €0, per
the existing rule. When the analysis succeeds, the
suggestion still runs on the detected category and title.

## Home mosaic is random on every visit + all listings for all users (2026-12-11)

- Lucas: on home the listings must show in a random order
  every time he enters home, and all listings must appear for
  all users.
- Random order: the mosaic is shuffled with a fresh seed per
  mount (a new seed every time Home mounts — entering home,
  coming back from a detail, "Back to home" after publishing).
  Each listing gets a sort key from seed + id, so the order is
  random on every visit but stays put while the page is open:
  a late Supabase row slots in by its own key instead of
  reshuffling the tiles, and a delete keeps the remaining
  order (the delete-reflects-at-once behaviour is untouched).
  The shuffle runs over the whole catalogue and then takes
  the 11 mosaic slots, so with more than 11 listings the
  ones shown rotate too.
- The first shuffle was broken and the test caught it: a
  plain multiply-add hash over `seed:id` produced 1 distinct
  order over 20 seeds — with short ids the common seed prefix
  barely moved the final value, so the order stayed sorted
  by id. The key now uses an avalanche mixer (murmur-style:
  multiply-xor + rotate + finalizer), verified in isolation:
  50 distinct orders over 50 seeds, uniform positions
  (82–115 per slot over 800 shuffles, expected ~100), and
  the late-arrival / removal stability checks pass.
- All listings for all users: verified, no code change was
  needed. `loadRemoteListings` selects all rows with no
  seller filter, and the RLS policy "Anyone can read
  listings" is `using (true)` for every role — so every
  synced listing appears in every user's catalogue (other
  account, or guest), on home, Explore and Favourites.
  Explore shows the full catalogue with no cap; home keeps
  the Figma 11 slots + "See all" to Explore. The only
  listings that do not travel are local-only ones: guest
  publishes (the insert policy needs an account, so they
  never reach Supabase) and a publish whose background sync
  failed — the console says "[listings] saved <id> to
  Supabase" on success and "[listings] insert failed" /
  "Supabase not configured" on failure.
- Verified: tsc + lint + build pass; /, /explorar,
  /favoritos 200. Not yet tested live: enter home twice and
  confirm the order changes; publish as account A and check
  the listing shows on home/Explore as account B (and as a
  guest).

## Listings no longer disappear and reappear on every visit (2026-12-11)

Lucas: whenever he refreshed or returned to the pages, the
listings disappeared and came back / changed order — on all
pages. Cause: `useAllListings` and `useMyListings` kept the
Supabase rows in component state (`useState`), so every
mount started with remote = [] and refetched. Each page
first rendered with local-only listings (or none), then the
remote rows arrived a moment later and the list repopulated
and reordered.

Fix in `src/lib/user-listings.ts`: the remote rows now live
in a module-level cache (same `useSyncExternalStore` pattern
as the delete invalidation), keyed by account, shared by
both hooks. Returning to a page shows the rows from the last
visit at once; every mount still refetches in the background
and the cache updates when the fresh rows arrive. Two
guards: the cache is keyed by account, because the rows
carry the minimum price attached to the caller's own
listings — another account must never read them; and a
failed fetch returns [] just like a genuinely empty
catalogue, so an empty result never wipes rows a previous
visit already loaded (listings deleted in the app are still
hidden at once by the deletedIds tombstones). A full reload
clears the cache (module state), so a stale cache never
survives one. Home keeps its per-visit random order (new
seed per mount, Lucas's request) — what is gone is the
empty-then-repopulate flash and the reorder while looking
at the page.

## Explore fixes: search focus, listed-only chips, scrollable chips, real location + range (2026-12-11)

- Lucas sent a screenshot of "Near you" with four fixes.
- 1. Search focus border: the terracotta border rang the
  text input inside the pill — the same root cause as the
  composer bug (the global unlayered :focus-visible rule
  draws around any focused element, and the input's
  Tailwind focus:outline-none is layered so it cannot
  override it). Same fix as the composers: globals.css
  gains an unlayered `.explore-search input:focus-visible`
  rule (outline: none), and the pill draws the active
  border itself with `focus-within:border-accent` (the
  unfocused border is transparent, so the pill looks
  exactly as Figma drew it until focused).
- 2. Only the chips for listed furniture: the chips were
  the static Figma set (All, Desks, Storage, Beds,
  Armchair, Table) whatever was listed. Now the row is
  derived from the catalogue: "All" plus a chip only when
  at least one listing has that category. (Chairs and
  Lighting have no Figma chip, so they only appear under
  "All" — flagged for Lucas if he wants chips for them.)
- 3. Scrollable chips: the row was `overflow-hidden`
  (Figma draws them cut off). It is now `overflow-x-auto`
  with the scrollbar hidden (same pattern as the hero
  carousels), so every listed category is reachable.
- 4. Real location + range: the top bar showed Figma's
  mock "Arroios · 1.5 km" as static text. The place is now
  real — the neighbourhood from the user's saved
  coordinates, resolved like the home chip (fallback
  "Arroios, Lisboa" without coordinates) — and the
  location line is a button that opens a range sheet
  (`RangeSheet`, the OfferSheet bottom-sheet pattern):
  a slider 1–30 km (the Settings Distance card's
  styling) with Done saving it. The range is persisted
  in localStorage (`stoops:search-radius-km`, default
  3 km, read reactively with useStoredValue) and filters
  the results by real haversine distance where the
  listing and the user both have coordinates; a listing
  (or a user) without coordinates has an unknown
  distance, so it stays — it cannot be proven out of
  range. The Settings distance slider is a separate,
  currently local-only setting and does not share this
  value — unifying the two is a follow-up if Lucas wants
  one radius everywhere.
- Verified: tsc + lint + build pass (the first version
  loaded the stored range with setState in an effect,
  which the linter forbids — it now reads through
  useStoredValue, the same pattern as the other stored
  values); /explorar, /explorar?q=wardrobe,
  /explorar?categoria=Storage, /, /perfil/configuracoes
  200. Not yet tested live: focus the search and confirm
  the border rings the pill; with only a wardrobe listed,
  confirm only All + Storage show; scroll the chip row;
  tap the location line, set a range, confirm the top
  bar and the results follow.

## Model calls now log their token usage (2026-12-11)

Lucas asked to confirm whether the image analysis blew the
tokens. The math is confirmed in code: one 3-photo analysis
uses ~7k tokens against Groq's ~8k/min free budget for
`qwen/qwen3.8-27b`, so a single analysis spends ~87% of the
minute budget and a second one inside the same minute
exceeds it (429 → fallback draft). But the app never logged
the actual count — `callChatModel` ignored the provider's
`usage` field, so the only signal was the 429 line. Now
`src/lib/boxie-model.ts` logs the exact usage for every
model call (chat + photo analysis): `[boxie] model usage:
<total> tokens (prompt <n> + completion <n>)` in the
terminal where `npm run dev` runs. To confirm a past
exceedance, look for `[boxie] analyse-photos:
rate-limited (429)` (or `[boxie] model request failed
429`) in that terminal — that line means the minute budget
was spent. Going forward, the usage line shows the count
for each analysis.

## Chat: Boxie always answers, don't-know notifies the seller, day picker (2026-12-11)

- Lucas's four points: (1) Boxie must answer automatically
  when a question is about the listing's data; (2) any other
  question gets a reply saying Boxie doesn't know and will
  notify the seller (by name); (3) align the conversation
  with Figma 2d (node 67:1475); (4) after an offer is
  approved automatically, Boxie replies with the available
  days (Figma 3d/4d/5e, nodes 67:1491/1518/1545).
- (1) Coverage widened in `replyForListing`: material,
  brand and weight questions now answer from the listing
  (checked before price, so "Quanto pesa?" is weight, not
  price); a field the listing does not carry escalates with
  the don't-know reply. The pickup regex gained PT verb
  forms (levantar, recolher, posso buscar, ir buscar) — the
  test caught "Onde posso levantar?" landing on the
  location branch. Pure greetings/thanks get a short warm
  reply instead of the don't-know (anchored regexes, so
  "Olá, quanto custa?" still hits price). Classification
  verified in isolation: 17 cases pass.
- (2) The real chat no longer stays silent: every buyer
  message gets a Boxie reply — data answer, picker prompt,
  offer-notify, or "Não sei isso — vou notificar {seller},
  que responde aqui." The offer branch of replyForListing
  now returns action "offer" (the demo thread still uses
  its texts to negotiate); the real chat maps it to the
  notify reply — Boxie never counters or accepts in words
  there, the offer sheet is the negotiation path. The
  seller's own messages are still never answered.
- (3) 2d alignment: the item card carries the meta line
  "€90 · Available" and, for the buyer, the two buttons
  (Make an offer on surface, Reserve now in ink, 36px as
  drawn); the card row stays a link to the listing, the
  buttons sit outside it. Top bar keeps the initial avatar
  + listing title (Figma draws a photo + "Online" — there
  is no presence or photo data, so a fake "Online" was not
  added). Chip/Confirm sizes measured from 4d metadata:
  selected chip 32px, unselected 36px, Confirm 48px — the
  demo's styles already match and are reused.
- (4) Day picker: chips are built from the listing's
  structured pickup (`pickupChipsForListing`: urgency
  window + picked days + slots, "Sáb 21 · 9–12"; past days
  drop out; a day without slots is one whole-day chip).
  The picker opens when the buyer asks about pickup, taps
  Reserve now (which posts "Quero reservar este artigo."
  first), or arrives from an accepted offer on the detail
  (`?pickup=1` handoff). Confirm posts the choices as the
  buyer's message + Boxie's "sent to {seller}" (5e). The
  picker is local UI state (messages stay text rows); if
  the buyer leaves without confirming, Reserve now or
  asking again reopens it. Without days set, Boxie answers
  with place + times as text, as before.
- Offer verdict shared: `postOfferVerdict` in offers.ts
  posts the offer + verdict for both the detail and the
  chat card. Accepted + days → the verdict asks to pick
  times (offer.acceptedPick) and the detail navigates with
  ?pickup=1. Still gated on offers.sql (unrun → every
  offer is "sent", never "accepted").
- Verified: tsc + lint + build pass; /, /mensagens,
  /mensagens/joao, /anuncio/1, /explorar 200. Not yet
  tested live: buyer asks availability/material/colour,
  pickup question → chips → Confirm; Reserve now; chat
  card Make an offer; accepted offer → picker.

## Detail top bar title truncates; footer buttons full width (2026-12-11)

Lucas (two screenshots of the listing detail): (1) the top
bar's title must not wrap to two lines — use ellipsis. The
detail top bar centres the short title + status over the
hero; a long title ("Glass Top Dining Table with Black
Metal Base") wrapped. The title is now a single truncated
line (`w-full truncate`, container `min-w-0`, text stays
centred), with the status below it as before. (2) The
footer buttons ("Make an offer" / "Ask seller") must be
full width with 16px side padding, like the preview
footer. They were the Figma fixed widths (155px / 187px)
inside a 20px-padded container; now flex-1 each, px-4,
12px gap — a deliberate deviation from Figma, same as the
preview footer.

## Chat: AI tag + "Say hi" vanish after the first message (2026-12-11)

- Lucas (screenshot of a real conversation): after the
  first message is sent, the highlighted infos — the AI
  agent tag and the "Say hi to {name}" line — must
  disappear.
- The "Say hi" line was already gated on an empty thread;
  the AI tag now has the same gate (`messages.length
  === 0`) in RealChatThread. Any first message (buyer,
  seller or Boxie) starts the conversation and both go.
  The item card stays. Deliberate deviation from Figma
  2d–5e, which draw the tag in every frame — Lucas's call.
  The João demo thread keeps the tag as Figma draws it.
- Verified: tsc + lint + build pass; /mensagens,
  /mensagens/joao, / 200. Not yet tested live: open an
  empty conversation (tag + Say hi visible), send a
  message, confirm both are gone.

## Chat bottom anchoring (2026-12-11)

- Lucas: the chat must have anchoring to follow the most
  recent message.
- Both threads scrolled to the bottom on every messages
  change — including a Realtime arrival while the user was
  scrolled up reading history, which yanked the view down.
  New shared hook `useBottomAnchor`
  (src/lib/use-bottom-anchor.ts): the view is pinned while
  the user is within 240px of the document bottom; a scroll
  listener unpins when they scroll up and re-pins when they
  return to the bottom. On a new message the thread follows
  only while pinned — except the user's own message, which
  always re-pins (and Boxie's reply right after it, since
  the view is pinned by then). The first load jumps
  straight to the latest message (behavior "auto", no
  animated sweep from the top); later arrivals scroll
  smoothly. The day picker opening also re-pins.
- Applied to RealChatThread and to the João demo thread
  (same screens). /boxie keeps its Claude-like top
  anchoring, which Lucas already approved.
- The hook exposes pin()/isPinned() instead of the raw ref:
  the React Compiler lint forbids mutating a value returned
  from a hook, so the mutation lives inside the hook.
- Verified: tsc + lint + build pass; /, /mensagens,
  /mensagens/joao, /mensagens/abc, /anuncio/1 200 (the
  previous smoke test's 500s were a stale test server
  serving a rebuilt .next — nothing was listening this
  time and all pages pass). Not yet tested live: open a
  long conversation (opens on the latest message), scroll
  up and have the other account send (view must stay),
  scroll down and send again (view follows), send a
  message (view follows yours + Boxie's reply).

## Chat presence: online / seen recently / last seen (2026-12-11)

- Lucas: the conversation top bar needs a mechanism showing
  whether the other user is online, seen recently, or last
  seen a long time ago. (Figma 2d draws "Online" as the
  sub-line; until now the sub-line kept the listing title
  because no presence data existed.)
- Online now = Supabase Realtime Presence: while signed in,
  the app joins the "online-users" channel (AuthContext
  starts it; src/lib/presence.ts holds the shared online
  set, read via useSyncExternalStore). No SQL needed.
- Last seen = profiles.last_seen_at: the app stamps its own
  row on sign-in, about once a minute while open, and when
  the tab comes back (AuthContext heartbeat). Other users
  read it through the new profiles_presence view (id +
  last_seen_at only, security_invoker = false, same pattern
  as profiles_nearby) — supabase/profiles-presence.sql,
  Lucas runs it once. Until then the heartbeat write fails
  silently, last seen reads unknown, and the sub-line keeps
  the listing title; Online already works.
- Display (top bar sub-line, replacing the listing title
  when known — the title is on the card below anyway):
  green dot (#4f6b2e, the app's active green) + "Online";
  last seen < 5 min → "Seen recently" / "Visto
  recentemente"; otherwise "Last seen {when}" / "Visto pela
  última vez {when}" with when = "{n} min/h ago" · "há
  {n} min/h", days up to 30, then "a long time ago" / "há
  muito tempo". The label recomputes on a once-a-minute
  tick (Date.now() in render is impure per the React
  Compiler lint, so the clock is state).
- Verified: tsc + lint + build pass; /, /mensagens,
  /mensagens/joao, /mensagens/abc 200. Not yet tested live
  (needs profiles-presence.sql run): both accounts open →
  "Online"; close one → within a minute it flips to "Seen
  recently", then to the last-seen time.

## Plan card: unread messages chip (notification) (2026-12-11)

- Lucas (screenshot of "Boxie's plan for today"): when there
  is an unread message it must also appear here — the card
  works as a notification.
- New chip, first in the card's list: "Unread messages: {n}"
  / "Mensagens não lidas: {n}" (perfil.planUnread), peach
  tile, linking to /mensagens. It counts as plan
  information, so an account whose only news is unread
  messages sees the chip instead of "Boxie has no plans
  for today yet".
- The count is the inbox's own semantics, shared via the
  new countUnreadMessages in messages-db.ts: messages in
  the account's conversations sent by someone else with
  read_at still null. Boxie's replies carry the seller as
  sender, so they count for the buyer, never the seller —
  the same totals as the inbox badges. Loaded when the
  profile opens (the page remounts on navigation, so
  reading the conversations clears the chip next visit).
- Verified: tsc + lint + build pass; /, /perfil,
  /mensagens 200. Not yet tested live: account B sends a
  message to account A; A's plan card shows the chip with
  the count; A reads the conversation; the chip is gone.

## Boxie replies read differently per viewer + Boxie silence diagnosed (2026-12-11)

(1) Per-viewer Boxie text (Lucas): "as respostas da boxie
no chat deve ser diferente para visão do vendedor e
comprador. Pro vendedor deve ser 'nome do usuario escolheu
os seguintes dias'." The day-pick confirmation is now stored
as a sentinel body (`PICK_NOTICE_BODY` in messages-db.ts)
instead of fixed text; the thread and the inbox render it
per viewer — the buyer reads chat.pickSent ("Your choices
for the days have been sent to {seller}…"), the seller reads
the new chat.pickChosen ("{buyer} chose the following days"
/ "{buyer} escolheu os seguintes dias"). The chosen days
still go as the buyer's own message (so the seller gets the
unread badge). The offer verdict (offers.ts) is unchanged —
it reads the same for both sides.

(2) "A boxie ainda não ta respondendo perguntas feitas
sobre o produto": traced the whole path again — Composer →
handleSend (buyer check) → ensureListing (catalogue, else
loadListingById) → replyForListing (always returns a reply:
data answer, don't-know + notify, greeting — never silence)
→ sendBoxieMessage. The code is correct; the one step that
can fail invisibly is the Boxie INSERT, which needs the
sender_role column AND the Boxie clause of the INSERT
policy from the updated messages.sql. A normal message
passes the base policy (send as yourself), so a database
still on the first version of the file shows exactly this
symptom: the buyer's messages send, Boxie never appears.
Compounding it, sendMessage/sendBoxieMessage swallowed the
Supabase error. Both now console.error the real error
("[chat] sendBoxieMessage failed: …"), so a rejected insert
is visible in the console instead of looking like silence.
Action for Lucas: re-run the current supabase/messages.sql
(synced to the Mac again; safe to run twice — it adds the
column/policy if missing), then ask a product question AS
THE BUYER (Boxie never answers the seller — the seller is
the human in the thread). If it still fails, the console
now names the exact error.

## Synonyms, chat anchoring reinforced, conversation composer full width (2026-12-11)

Lucas's batch before sleeping. (1) Synonyms: "preciso que a
AI seja capaz de entender sinónimos das palavras, exemplo:
preço = valor". The chat classifier (`replyForListing`,
`isListingQuestion`, `isOffer` in src/lib/boxie.ts) now
recognises synonym sets per intent, PT + EN — price: valor,
value, custa; availability: ainda tem, já vendeu, foi
vendido, sold, in stock, em stock, à venda; dimensions:
largura, altura, profundidade, comprimento, quanto mede,
how wide/tall/deep/long; material: metal, vidro, glass,
tecido, fabric, couro, leather, plástico, mármore; brand:
fabricante, manufacturer; weight: quilos, kilos, kg;
condition: conserva, defeito, risco, mancha, estrag, stain,
marks; pickup: buscar, apanhar, posso ir/passar, quando
posso, que dias, que horas, horário; location: zona,
bairro, morada, localização, onde fica; seller: avalia,
confiável; transport: envio, enviar, frete, correio; offer:
oferta, proposta, proponho, negoci, desconto, pago, dou-te;
greetings gained "boas"/"viva". Branch order unchanged, so
"Quanto pesa?" still hits weight before price, and "Onde
posso levantar?" still hits pickup before location.
(2) Anchoring: "o chat ainda ta faltando ancoragem para
conversa mais recente". The bottom anchor (parallel chat's
useBottomAnchor) did a single scrollIntoView on open, which
can land short when the thread's layout settles afterwards
(item-card image, picker). The open jump ("auto") now
repeats on the next frame and once more after 250ms while
still pinned, so a conversation opens ON its latest
message. Smooth follows and the unpin-on-scroll-up are
unchanged; applies to the real thread and the João demo.
(3) Composer full width: Lucas's screenshot of the
conversation composer ("Write a message…") — it was capped
at the Figma 358px and centred. It is now full width in the
thread's 560px column with 16px side padding, like the
detail/preview footers: new `fullWidth` prop on Composer
(drops the 358px cap), wrappers in RealChatThread and the
demo thread changed to `w-full max-w-[560px] px-4`. The
/boxie composer and the sell flow's floating composer keep
the Figma width.

## Detail/preview: last border and dead bottom space removed (2026-12-11)

Lucas's screenshot of the detail bottom: below the seller
card there was a long empty stretch and a closing border
line. Two causes: the seller card (the sheet's last block)
carried `border-y` — its bottom border was "a última
borda" — and the detail container's `pb-32` (128px)
overshot the fixed footer (90px: 9px top padding + 56px
buttons + 24px bottom padding + border) by ~38px on top of
the sheet's own 24px bottom padding. Fixes: the seller card
is now `border-t` + `pt-3` in BOTH the detail and the
preview (they are the same sheet by decision), and the
detail container is `pb-28` (112px), so the sheet clears
the footer with a normal gap instead of a dead band. The
preview has no container padding (its flow continues to the
publish actions), so only the border changed there.

## Chat anchoring: direction-aware pin; Boxie replies type out (2026-12-11)

Lucas reported the anchoring STILL did not follow the latest
message, and asked that Boxie replies always carry the
typing effect. (1) Anchoring root cause found:
`useBottomAnchor`'s scroll listener was distance-only — the
follow's own smooth scroll fires scroll events while it
animates toward the bottom, and at the start of the sweep
the distance is still >240px, so the listener read its own
animation as "the user scrolled away" and unpinned; Boxie's
reply, arriving mid-sweep, then no longer scrolled into
view. The listener is now direction-aware: moving down (the
follow, or the user scrolling back) never unpins and
re-pins inside 240px; only an upward move ending >96px
from the bottom unpins. (2) Typing effect: in the real
thread, Boxie messages used to render as plain text. Now
any Boxie reply that arrives while the thread is open (the
buyer's own question flow, or live via Realtime on either
side) renders through the shared TypingMessage (word by
word + blinking caret; it keeps itself in view while it
grows, which the anchoring relies on). History loaded on
open renders in full — the first listMessages load flips
`initialLoadDone`, and only ids added after it (appendMessage
/ Realtime) are marked in `typedIds`. The per-viewer pick
notice types its rendered text, not the sentinel. The João
demo now types its NEW Boxie messages too (restored history
stays full, via the existing isOld split).

## No "Make an offer" when the seller does not accept offers (2026-12-11)

- Lucas: when the user does not accept offers, "Make an
  offer" must be removed from the listings and the chat.
  "Does not accept offers" is the listing's handleOffers
  (step 3's "Let Boxie handle offers" off) — already stored
  (handle_offers column, default true) and already gating
  the "Open to offers" tag; the buttons did not respect it.
- Listing detail footer: the "Make an offer" button now
  renders only when listing.handleOffers !== false; "Ask
  seller" stays and takes the full width. Chat item card:
  the buyer's "Make an offer" button follows the same rule
  (activeListing?.handleOffers !== false — while the
  listing is unresolved the button stays, as today, and
  corrects when it resolves); "Reserve now" stays and
  takes the full width. With both entry points gone, the
  offer sheet cannot be opened for such a listing.
- Unchanged, deliberately: a typed offer in the chat
  ("Ofereço €50") still goes to Boxie's notify-the-seller
  reply — it is a message, not the offer affordance; Lucas
  can ask if Boxie should instead say offers are off. The
  sell preview has no buyer buttons (its footer is
  Edit/Upload), so nothing changed there.
- Verified: tsc + lint + build pass; /, /anuncio/1,
  /mensagens/abc 200. Not yet tested live: publish with
  "Let Boxie handle offers" OFF → the detail shows only
  "Ask seller" and the chat card only "Reserve now";
  publish with it ON → both buttons, as before.

## Chat anchoring: growth re-follow via ResizeObserver (2026-12-11)

Third report from Lucas: the anchoring still did not hold.
The direction-aware pin fixed the follow being cancelled by
its own scroll animation, but the open jump still landed
short in practice: after it lands, the page keeps growing —
the item card's photo loads, its price line appears when
the listing resolves, the presence sub-line swaps in — and
each growth pushes the latest message back under the fixed
composer with no new message to trigger another follow.
`useBottomAnchor` now also observes the document body with
a ResizeObserver: while pinned, any growth re-jumps to the
bottom instantly (scrolling does not resize the body, so
it cannot loop; unpinned readers are never moved). Together
with the repeated open jump and the direction-aware pin,
the thread now stays on its latest message through load,
late layout growth, typing growth and new arrivals. Applies
to the real thread and the João demo (shared hook).

## Typed offers on an offers-off listing + chat badge (2026-12-11)

- Typed offers, follow-up to the buttons change: Lucas
  chose that on a listing whose seller does not accept
  offers, Boxie answers a typed offer with "{seller} isn't
  accepting offers on this listing." / "{seller} não aceita
  ofertas neste anúncio." (chat.boxieOffersOff) instead of
  passing the offer on. Only the real chat's offer branch
  changed; the demo thread's negotiation texts are
  untouched, and offers-on listings keep the notify reply.
- Chat icon badge: Lucas asked for a notification on the
  bottom-nav chat icon when there are unread messages. The
  Messages tab now carries the total unread count as a
  terracotta pill (the inbox badge's own style: h-5 min-w-5,
  11px semibold white on accent, "99+" past 99) at the
  icon's top-right. The count is countUnreadMessages (the
  inbox/plan-chip semantics) via the new useUnreadCount
  hook: refetched on mount, on every route change (reading
  a conversation clears the badge as the user moves on)
  and when the tab comes back; keyed by account, 0 when
  signed out. Known timing: while the user is inside the
  thread that just got read, the badge can lag until the
  next navigation or tab return — the thread marks read on
  open, the nav refetches on navigation.
- Verified: tsc + lint + build pass; /, /mensagens,
  /perfil 200. Not yet tested live: account B messages
  account A → A's chat icon shows the count; A reads the
  conversation and navigates → badge gone. And: on an
  offers-off listing, type "Ofereço €50" as the buyer →
  Boxie answers that the seller doesn't accept offers.

## Chat badge redefined: conversations, acknowledged by the visit (2026-12-11)

- Lucas redefined the bottom-nav chat badge: (1) the
  number counts CONVERSATIONS with unread messages, not
  messages; (2) it shows only until the user clicks the
  chat icon — visiting /mensagens acknowledges everything
  currently unread and the badge clears, coming back only
  with a NEW message; (3) a conversation seen listed in
  the inbox does not count again (no accumulation) until a
  new message lands in it.
- Implementation (useUnreadCount rewritten): the
  acknowledgement moment is the last chat visit, persisted
  per account (stoops:chat-badge-seen:<id>, stamped on
  entering and on leaving the chat area). The count is
  countNewUnreadConversations (messages-db.ts):
  conversations with an unread message from someone else
  created AFTER that moment — so old acknowledged unreads
  stay out, a new message in any conversation (including
  an acknowledged one) brings it back as 1, and several
  messages in one conversation still count once. Reading
  a conversation drops it on its own (messages read).
  While the user is in /mensagens* the badge reads 0.
  Live arrivals: a Realtime subscription on the messages
  table refreshes the count (RLS delivers only the user's
  conversations); route changes and tab returns refetch as
  a backstop. First ever load (no stamp) counts all unread
  conversations until the first inbox visit.
- The plan-card chip is unchanged: it still counts unread
  MESSAGES (Lucas's rules named the icon notification).
- Verified: tsc + lint + build pass; /, /mensagens,
  /perfil 200. Not yet tested live: B messages A in two
  conversations → badge 2; A taps the chat icon (doesn't
  open them) → badge gone; B sends again in one of them →
  badge 1; A reads it → badge gone.

## Chat anchoring: instrumented diagnosis in progress (2026-12-11)

Fourth data point: Lucas's screenshot of the real thread
shows the view stopped ~one composer-height short of the
bottom — his latest message ("qual a condição?") sits cut
off under the fixed composer, while Boxie's answers above
render fine. Three mechanism fixes (repeated open jump,
direction-aware pin, ResizeObserver growth re-follow) did
not cure it on device, so the hook and thread are now
TEMPORARILY instrumented instead of guessing further:
`anchorDebug` counters in use-bottom-anchor.ts (stick,
distance, follow calls + behaviour, RO jumps, scroll
events), a small overlay in RealChatThread rendering them
live, and a faithful in-app repro at /anchor-test (same
layout, hook, effect logic and Composer; simulated async
load + late listing resolve; its own metrics readout).
All TEMP-DEBUG, to be removed once the follow is verified
on device.

## The badge also fires for Boxie's automatic replies (2026-12-11)

- Lucas: the notification must appear even when Boxie
  responds automatically.
- Gap: Boxie's replies are stored with sender_id = the
  seller (sender_role "boxie"), so the badge's "someone
  else sent it" test never counted them for the SELLER —
  Boxie acting in his own conversation (an automatic
  answer, an offer verdict, the day-pick prompt) could
  never light his badge on its own; only the buyer's
  messages could. For the buyer they already counted.
- countNewUnreadConversations now counts an unread
  message when sender_id != me OR sender_role = "boxie".
  The seller's own human messages (role "user") still
  never count for him, and every other badge rule is
  unchanged: conversations not messages, acknowledged by
  the inbox visit, no accumulation until something new.
  Note: markRead never marks Boxie's messages read for
  the seller (they carry his id), so for him the badge is
  governed by the visit stamp, as designed.
- Verified: tsc + lint + build pass; /, /mensagens 200.
  Not yet tested live: as the seller, clear the badge in
  the inbox; with the buyer, ask a question Boxie answers
  (or submit an offer so the verdict posts) after the
  seller has left the chat — the seller's badge shows 1.

## Home composer full width (2026-12-11)

Lucas's screenshot of Home: the "Ask Boxie anything" pill
stopped well short of the mosaic's width. It is the shared
Composer's default 358px cap (the Figma width at a 390px
screen) inside the 560px column. HomeComposer now passes
the same `fullWidth` prop the conversation composer got
earlier today, so the pill spans the whole column like the
tiles below it. The /boxie chat's floating composer keeps
its centred 358px wrapper — a different pattern, untouched.

## Settings "Use my location" is real now (2026-12-11)

- Lucas: "a localização não esta pegando minha localização
  atual". Root cause: the Settings toggle the onboarding
  A4b screen points to ("turn it on later — You › Settings
  › Location") was decorative — a useState inside Toggle
  that never read the profile, never asked the browser and
  never saved anything (pente fino 4.4). Toggling it could
  never pick up anyone's location.
- Toggle/SettingRow now accept optional controlled props
  (checked + onCheckedChange + disabled); every existing
  uncontrolled usage (further-away, report, SellReview)
  behaves exactly as before. The Settings location row is
  controlled by the profile: on = location_status
  "granted". Turning it on requests the current position
  and saves it via setLocation("granted", coords); turning
  it off saves "declined". A failure (denied/unavailable)
  keeps it off and shows settings.locationError under the
  row, naming the browser permission as the thing to check.
- The geolocation request (30s per attempt, one retry on
  timeout) moved to the shared src/lib/geolocation.ts;
  /localizacao uses it too, behaviour unchanged.
- Still true and worth knowing: if the browser prompt was
  denied once for localhost, the browser will not ask
  again — getCurrentPosition fails immediately until the
  site permission is reset in the browser settings. The
  new error line says exactly that.
- Verified: tsc + lint + build pass; /, 
  /perfil/configuracoes, /localizacao 200. Not yet tested
  live: Settings → turn "Use my location" on → browser
  prompt → switch stays on and the Explore distances use
  the new position; deny the prompt → switch stays off
  with the error line.

## DS 3.0 (Apple HIG) adaptation — foundation (2026-12-12, `ui` branch)

Lucas asked to adapt the app's visuals to Design System 3.0
(Figma P0Rg7IvonK03rUkLGRcdUX) on the `ui` branch. Full read
of the DS (137 variables, 22 components, Replica screens) and
the token mapping live in `ds3-mapping.md` at the project root.

Foundation applied in globals.css + layout.tsx:
- Colours: label #1C1B1A, secondaryLabel #484644,
  tertiaryLabel/placeholder #797674, tint #C8552F (was
  #C4552E), tintPressed #B84A2B, terracotta 050 #FBEEE8 /
  100 #F7E3D9, secondarySystemBackground #F7F5F2, separator
  #C7C3C0 (one separator — line/line-subtle/line-focus all
  point to it), success #34C759 (Apple green, was olive
  #4F6B2E), warning #FF9500, destructive #FF3B30,
  link #007AFF. Legacy brand/ink-muted aliases re-pointed.
- Type: DM Sans removed (next/font gone from layout.tsx);
  --font-sans is the SF Pro system stack (SF is not licensed
  for web embedding; the stack renders real SF on Apple
  devices). Dynamic Type scale added as text tokens
  (large-title 34/41/-0.4 … caption-2 11/13/+0.1), plus the
  radius scale and the three DS shadows as tokens.
- Kept, no DS 3.0 equivalent: tile palette, info-bg,
  success-bg, tag-ai (the Replica mosaic reuses the tile
  hexes raw).

Calls made under Lucas's standing rules, flagged to him:
Dark mode NOT adopted yet (DS specifies it; the app stays
Light-only until he says). space/12 and space/20 adopted as
DS-sanctioned exceptions (multiples of 4; rounding them
would break 1:1 with the DS he chose). The Alert body stays
at the 14px rule, not the DS's 13pt footnote. The DS's
disabled-button drawing (white on #EDEAE7, ~1.2:1) is a slip
— the app will use tertiary text there. Next batches:
components (button 50h, field 56h, composer 52, tab bar 83,
chips 36, sheet r20…), then screens against the Replicas.

## DS 3.0 adaptation — components (2026-12-12, `ui` branch)

Second batch, specs from ds3-mapping.md §2. New token:
--color-fill #EDEAE7 (warmgray/100 — gray button, unselected
chip, other-side bubble, search field, segmented track).

- TabBar (BottomNav): DS pattern — 83px total (6 + 56 tab +
  21 indicator zone), five LABELLED tabs (icon 24 + Caption 2),
  selected = terracotta/050 pill r16 + tint semibold label,
  unselected tertiary. The Sell ink circle is gone — Sell is a
  normal tab, as drawn. Unread badge stays (tint, on the icon).
- Composer: 52 high, separator border, input is Body 17,
  send = 32px tint circle on a 44px hit area; conversation
  variant = 32px fill circle with the right arrow. Attach and
  mic stay (DS draws neither — app flows use them).
- Buttons (auth): primary = Button/Filled (50, r12, tint,
  Body Semibold; was 56 pill ink), secondary = Button/Gray
  (50, r12, fill #EDEAE7, no border).
- TextField (AuthField): DS pattern — 56 white box, r12,
  separator border, label INSIDE (Footnote tertiary, 15px
  inset), value Body below it. Eye toggle kept (8px from the
  right, Lucas's rule). Errors use destructive #FF3B30.
- ListingCard: photo 150 (was 190), card radius 16, save
  button 32px circle on a 44px hit area at 12px inset; text
  reordered to the DS: price Body Semibold, title
  Subheadline, meta "place · distance" Footnote tertiary.
  MosaicTile untouched (Home is the screens batch; the Replica
  price-label treatment is still to settle there).
- Sheets (OfferSheet, DeleteConfirmSheet): top radius 20,
  grabber 36×5 separator, NO X button (backdrop dismisses),
  titles Title 3 Semibold. Offer options are now full-width
  52px rows (selected terracotta/050, unselected grouped
  fill; label left, amount right) instead of the 3-column
  cards; CTA = Button/Filled, disabled = fill + tertiary
  text. Delete: Cancel = Button/Gray, Delete =
  Button/Destructive (system red replaces terracotta).
- Chat (real thread + João demo): bubbles r18, padding 12,
  Subheadline 15 — mine = tint with white text (was surface
  gray; the small tail corner is dropped), other = fill
  #EDEAE7 (was tile-peach), Boxie gets the other-bubble (was
  bare text next to the mark; /boxie and the sell chat keep
  their bare-text design — the DS bubble belongs to the
  messaging threads). Item card: radius 16 grouped fill, no
  border; its buttons are Tinted/Filled at 44px. Pickup
  chips = DS chips (36, selected tint/white semibold,
  unselected fill); Confirm = Button/Filled (olive gone).
  Thread header: name Headline, presence Subheadline; the
  online dot now uses the success token (was a hardcoded
  olive hex). Demo slot chips follow the same pattern
  (confirmed state = tinted soft).
- Explore: SearchField = DS (44, fill bg, r12, Body);
  filter chips = DS chips.
- Switches (SellReview Toggle, perfil settings switch):
  DS geometry 60×36, knob 32, on = success green (both had
  hardcoded olive greens), off = fill.
- Sell-flow chips: Chip and SuggestionChip follow the DS
  chip pattern (selected tint/white; suggestion selected =
  tinted soft with tint text, peach gone). TimeChip (44px
  slot buttons) left for the screens batch.

Not in this batch (screens batch): Home mosaic geometry and
price label, screen-level titles/nav bars, detail/preview
sheets and footers, settings rows, inbox ListCells, the
SegmentedControl pattern (language), TimeChip.

## DS 3.0 adaptation — section headers / text pass (2026-12-12)

Lucas (screenshot of sell step 2): the section titles must
follow Apple's pattern too. The app used web-style overlines
everywhere — 10–11px, semibold, UPPERCASE, tracking 1–1.2px
("CONDITION", "QUICK CHECK"). iOS section headers are
Footnote (13) in the secondary label colour, sentence case,
no tracking. All 25 occurrences converted to
text-footnote + secondary (coloured notice eyebrows keep
their colour as Footnote Medium): SellReview (11), SellPreview
(4), ListingDetail (3), perfil _components (3, incl. the
shared Overline component), doar (2), notificacoes (1),
Notice (1), SellPhotos error label (1). The auth Notice's
hardcoded reds/blues also moved to the DS tokens
(destructive / link). Kept on purpose: the Home wordmark
"STOOP." (a logo, not a label). Screen titles and the rest of
the type-scale pass stay with the screens batch.

## Pickup map — Google Maps when a key is set (2026-12-12)

Lucas asked whether the listing's pickup map could be Google
Maps and approved creating a Google Cloud key himself.
PickupMap now renders Google Maps (Maps JavaScript API,
loaded at runtime, no new dependency) when
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set in .env.local, and
falls back to the keyless Leaflet + Esri map when it is not —
or if the Google script or key fails (gm_authFailure is
hooked) — so the card never breaks. Same drawing either way:
centre on the listing coordinates, zoom 15, 500 m terracotta
circle, no pin, no default UI, scroll-wheel zoom off (Google
gestureHandling "greedy" for Leaflet drag parity). Applies to
all three PickupMap uses: ListingDetail, SellPreview, doar.
NearbyUsersMap stays Leaflet (not asked). Lucas's part:
create the key in Google Cloud Console (billing enabled,
Maps JavaScript API on, key restricted to localhost:3002 +
the production domain and to that API), paste it into
.env.local and restart the dev server. The key is a
NEXT_PUBLIC var — visible in the browser by design; the
referrer restriction is what protects it. Google pricing
(verified 2026-12-10): 10,000 free Dynamic Maps loads/month,
then $7/1,000, no hard stop by default.

## Boxie welcome — the 3 options must clear the composer (2026-12-12)

Lucas, testing on his phone (screenshot of /publicar): the
third welcome option ("Give something away") sat half-hidden
behind the floating composer. Cause, in both copies of the
welcome (SellChat and /boxie): the picker had a fixed
mt-[140px] spacer and NO bottom padding, so on shorter
viewports the rows ran under the 52px pill at bottom-6 and
could not even be scrolled clear. Fix in both files: the
picker wrapper is now mt-auto + pt-10 + pb-24 — the gap
above the rows is flexible, the rows pin fully above the
composer, and pb-24 (the thread's own clearance) keeps them
clear when the page does scroll. Deviation flagged to Lucas:
on tall screens the greeting-to-options gap is no longer
exactly Figma's 140px — it grows/shrinks with the viewport;
the alternative (fixed 140px) is what hid the third option.

## Donate — charity shops are a real directory now (2026-12-12)

Lucas (screenshot of /doar's Charity shops step): research
real nearby places that accept used-furniture donations.
The two Figma placeholders (Loja Solidária Arroios, Cáritas
Lisboa) are replaced in src/lib/donate.ts by four verified
organisations, each checked on 2026-12-12 against its own
site/listing: Espaço do B.E.M. — Marvila (ACRAS social store,
Av. João Paulo II 562 — takes furniture in good condition,
drop-off; ~0.5 km from Lucas's map area), Banco de Bens
Doados / ENTRAJUDA (Alcântara warehouse; collects or takes
delivery, phone first), Remar — Loja Solidária, Benfica
(collects, evaluated per request) and Associação Betel
(free collection; anchored to its Barreiro shop). Entries
now carry coordinates, address, phone and website;
charityShopsNear() recomputes the straight-line distance
from the donor's profile location (the same coordinates as
the step's map) and sorts by it — the page calls it instead
of mapping CHARITY_SHOPS raw; the stored distanceKm is the
Lisbon-centre fallback. Checked and deliberately left out:
AMI Porta Amiga Olaias/Chelas (closer, but their official
ReuseMap listings take clothes and books, not furniture)
and Cáritas Lisboa (head office, not a drop-off point).
Production path, when wanted: a Places-API lookup at
runtime instead of this curated list.

## Boxie replies in chat are not speech bubbles (2026-12-12)

Lucas (screenshot of the day-pick confirmation in the real
thread): "quando for resposta do chat, nao precisa estar no
balao de fala". Boxie's messages in a conversation thread —
data answers, offer verdicts, pickup prompts and the
day-pick notice — now render as bare text beside the Boxie
mark, with no bubble background, exactly how Boxie already
speaks in /boxie and the sell chat. Only the two people's
own messages keep bubbles (mine accent, theirs fill).
Applied in both threads: RealChatThread and the João demo
(mensagens/[id]). This reverses the DS 3.0 components batch,
which had put Boxie into the fill bubble; Lucas's call wins.
The typing effect on arriving Boxie replies is unchanged.

## TEMP-DEBUG anchor overlay removed (2026-12-12)

Lucas (screenshot of the metrics label in the real thread):
"remove isso". The AnchorDebugOverlay component, its usage
and its imports are out of RealChatThread. The anchorDebug
counters stay in use-bottom-anchor.ts and the /anchor-test
page stays for now — they are invisible in the product and
the anchoring follow is still not proven; removing them is
a separate call.

## Camera fallback — the phone's own camera over HTTP (2026-12-12)

Lucas, testing on the phone over the hotspot/LAN address:
"nao estou conseguindo tirar foto com a camera durante o
fluxo de publicação". Root cause: the in-app camera uses
getUserMedia, which only exists in secure contexts (HTTPS
or localhost); over plain HTTP navigator.mediaDevices is
undefined — the same family as the crypto.randomUUID
failure fixed earlier today. The sell flow dead-ended on
the noCamera error inside the dialog; doar/boxie fell back
to the gallery picker instead of a camera. Fix, in the
shared PhotoAttachCard plus the three parents (SellPhotos,
doar, boxie): the card now also carries a native capture
input (capture="environment"); when getUserMedia is
unavailable, "Take photo" — in the card and in the
ActionTray — opens the phone's own camera, which works in
any context; when the in-app camera exists but fails, the
parents' catch falls back to the same capture input. The
in-app camera stays the primary path on localhost/HTTPS.

## DS 3.0 adaptation — Liquid Glass (2026-12-12, `ui` branch)

Lucas approved applying Liquid Glass (iOS 26) to the app too,
after the DS itself was updated in Figma (see the Glass
collection; full read in ds3-glass-mapping.md). CSS per the
mapping's translation table: .glass-regular / -clear /
-prominent / -tinted classes in globals.css (translucent fill
+ backdrop blur 24/16/20/16 + drop shadow with inset specular
highlight; NO saturate term — the Figma spec has none), plus
the --color-glass-* tokens and a prefers-reduced-transparency
fallback to solid (foundations rule 5).

Applied: TabBar = floating capsule (inset 16, height 64,
radius 32, Regular + edge stroke; tabs in equal flex — the
Figma file never reflowed the classic tab x-positions, gap
flagged in the mapping; selected pill stays SOLID
terracotta/050, no glass on glass); Composer = Regular +
edge stroke (send stays a solid tint circle, as drawn);
Button/Filled = Prominent (auth primary, sheet CTAs, chat
Confirm, Reserve), Button/Gray = Regular (auth secondary,
Delete cancel), Button/Tinted = Tinted fill + Clear effects
(Make an offer); Sheets (Offer, DeleteConfirm, Range) =
Regular glass, radius 28, scrim now black/35 (the mapping's
natural reading of glass/dimming for modals — the file only
documents dimming under Clear-over-media); SearchField =
Regular glass capsule (radius 32); Delete button stays SOLID
destructive (rule 6).

NOT glassified, deliberately: selected chips stay solid tint
— the Figma chip draws a white label on the 16% tinted fill
(~1.3:1, illegible; treated as a drawing slip like the
disabled button, flagged for Lucas). Cards, list cells,
bubbles, switches stay solid per rule 1. Navigation bars and
the SegmentedControl (settings language) come with the
screens batch. Dark glass values are in the mapping, unused
while the app is Light-only.

## Corrections from Lucas (2026-12-12, after testing)

1. **Glass exactly as Apple draws it.** Lucas: "pode aplicar
   exatamente igual ao da apple sem problemas" — this reverses
   the chip call from the Liquid Glass entry above: selected
   chips (sell-flow Chip, Explore filter chips) are now
   glass-tinted with the white label, exactly as the DS draws
   them, low contrast notwithstanding. His standing preference
   is fidelity to the DS over my contrast vetoes.
2. **Section headers are Headline, not Footnote.** Lucas
   (screenshot of sell step 2): the Footnote/secondary headers
   from the text pass "estão muito pequenos". The 21 section
   headers converted earlier (sell flow, preview, detail,
   doar, perfil Overline) are now text-headline font-semibold
   in the label colour. Status eyebrows (Notice, notification
   success/warning, photo error label) keep Footnote Medium —
   they are status labels, not section titles.

## Button size audit (2026-12-12, Lucas asked to verify)

DS 3.0 Button standard: 50 high, radius 12, Body (17)
Semibold label; HIG minimum touch target 44. Audit found the
shared components conforming (auth, sheets, chat Confirm at
50) but a legacy pill pattern everywhere else — primary CTAs
at 48 (h-12) or 56 (h-14), fully rounded, ink background,
14–16px labels. All converted to the DS Button (50 / r12 /
Body Semibold; primary = Prominent glass, secondary = Regular
glass): sell footer Back/Continue, preview footers, detail
primary, edit-profile save, Boxie page CTA, SellPhotos CTAs,
PhotoAttachCard pair, ActionTray (was olive), demo-thread
pickup footer pair, report submit, doar CTA, chat empty-state
CTA. The chat item-card buttons went 44 → 50 to match the DS
component exactly (44 was the HIG minimum; flagged to Lucas
in case the card reads bulky). Saved tab toggles were 32 —
below even the DS chip height — now 36. Conforming and
untouched: chips 36, composer send 32 on a 44 hit area,
favourite heart 32 on 44, switches 60×36.

## Button radius — Lucas's call (2026-12-12)

Lucas: buttons get 100% radius (capsule). The DS 3.0 Button
token says radius 12, but capsule is also the Apple pattern
used across his DS (Composer, SearchField, TabBar, chips are
all capsules), so the app now deviates deliberately: every
50px DS button (primary Prominent glass, secondary Regular
glass, destructive solid, chat Confirm, item-card pair, auth)
is rounded-full at the DS size and typography — 32 class
strings across 15 files. TextFields keep radius 12 (that one
is the DS TextField spec, not a button), cards 16, sheets 28.
Standing rule alongside the 14px reading rule: on conflict
between the DS token and Lucas's stated preference, his
preference wins and the deviation is recorded here.

## Primary buttons back to ink (2026-12-12, Lucas's call)

Lucas: primary buttons go back to the old colour — solid ink
(the pre-DS prototype look), keeping the capsule radius and
the 50px DS size. All 20 Prominent-glass primary surfaces
(auth, sell/preview/detail footers, sheets CTA, chat Confirm
and Reserve, doar, report, edit profile, Boxie CTA) are now
bg-ink with the old hover. Secondary buttons stay Regular
glass, Make an offer stays Tinted glass, destructive stays
solid red. The .glass-prominent class remains defined in
globals.css but is currently unused by buttons.
Correction to the entry above (same day): the ActionTray
"Continue" (the photo tray over the Boxie composer) is the
exception — Lucas asked for its old olive green back
(bg-tile-olive), not ink. All other primaries stay ink.

## Selected-chip readability fix (2026-12-12, Lucas)

Lucas screenshotted the selected condition chip ("Good"):
the glass-tinted fill with the white label was illegible —
the exact slip flagged in ds3-glass-mapping.md §8.3, which
he had first waved through ("exatamente igual") and now,
seeing it live, asked to fix. Resolution: selected chips
(sell-flow Chip, Explore filter chips) keep the Tinted glass
fill but take the TINT label — the same pairing the DS itself
uses for Button/Tinted. If it still reads weak live, the
fallback is the solid tint fill with the white label.

## DS 3.0 adaptation — screens batch (2026-12-12)

Lucas: "Aplicar o lote dos ecrãs agora" (06:37); implemented
in the VM workspace copy only, not synced to the Mac yet.
His overriding calls stay in force throughout: capsule
buttons at the 50px DS size, primary solid ink (no Prominent
glass anywhere), ActionTray Continue olive, secondary Regular
glass, Make an offer Tinted glass, destructive solid red,
selected tab pill capsule, selected chips tinted glass +
tint label, section headers Headline, 14px minimum reading
text, Light only, no centred Alert.

1. **Top bars / titles.** Every sticky top bar is now Liquid
   Glass Regular with no edge stroke (`.glass-regular`):
   Publish/analysing, Boxie, SellChat, SellPhotos, SellReview,
   SellPreview (live + hero bar), ListingDetail hero bar,
   both chat threads, doar, Explore, the profile TopBar
   (now sticky; Settings margins 20 → 16 so the bar bleeds
   to the column edge) and the auth header (now sticky).
   Centred nav titles are Headline Semibold; nav subs
   (step, preview sub, doar sub, listing status, Explore
   location) are Subheadline tertiary — the section-header
   sweep had left three of them at Headline. Screen titles
   on the DS scale: Home headline, Messages and Saved are
   Large Title Bold 34/41; Profile greeting, public-profile
   name, analysing, doar stages, SellPreview live title and
   404 are Title 1 28 Semibold; Boxie/SellChat welcome,
   listing title + price (detail and preview), auth heading,
   auth-callback titles, sell price figures and Stat values
   are Title 2 22 Semibold (Stat small: Title 3); report
   sheet, plan card, edit-details and empty-state titles are
   Title 3 20 Semibold. Home wordmark/location follow the
   Replica (Subheadline Bold / Subheadline secondary).
   The diagnostic /anchor-test page is untouched.
2. **ListCells.** NavRow and SettingRow are DS ListCells:
   solid white (never glass), radius 16, min-height 56 (64
   for the profile account rows, `tall`), title Body, sub
   Subheadline tertiary, chevron tertiary where the row
   navigates, Shadow/Small so the white cell reads on the
   white page (the DS cell sits on grouped background; the
   app pages stay white — flagged). The Settings distance
   card and the RangeSheet card take the same white-cell
   treatment. Messages inbox rows are ListCells at 64px:
   avatar 40 radius 20 on terracotta/100 with the initial,
   title Body, subtitle Subheadline tertiary, time
   Subheadline tertiary right, 20px tint unread badge under
   the time. The listing photo is gone; the listing title
   folds into the subtitle ("Title · last message") so two
   chats with the same person stay distinguishable —
   flagged for Lucas. Filter chips (Messages, Saved, and the
   shared FilterChip) are DS Chips: 36 pill, selected tinted
   glass + tint label, unselected fill.
3. **SegmentedControl (Settings language).** Glass track
   with the DS's mixed pairing — Regular fill + Clear
   effects — as a new `.glass-segmented` class (blur 16,
   Clear shadow, no edge; reduced-transparency fallback
   included). 36 high, radius 10, selected segment solid
   white radius 8 inset 3 with Subheadline Semibold,
   unselected Subheadline Regular secondary. The selected
   segment carries Shadow/Small so it reads on the
   translucent track over the white page; the DS draws no
   shadow there — flagged. PT/EN behaviour unchanged.
4. **Sell chips + fields.** TimeChips are DS Chips: 36 pill,
   selected tinted glass + tint label, unselected fill
   (multi-select pickup logic untouched; SuggestionChips
   aligned to the same selected state). Sell form fields
   (title, brand, category, material, dimensions, and the
   price sheet's price/lowest) are DS TextFields: 56, white,
   radius 12, separator border, Footnote tertiary label
   inside, Body value, focus border on the box. The
   description is multiline, which the DS does not draw:
   same box and label, height from its 4 rows — noted, not
   1:1. The Edit-price sheet itself now follows the DS sheet
   pattern (glass Regular radius 28, grabber, Title 3, no
   X, scrim black/35). Validation, amount-field behaviour
   and edit mode unchanged.
5. **RangeSheet.** Title 3 Semibold, X removed (grabber +
   backdrop dismiss like the other sheets), glass Regular
   radius 28 kept, Done is the 50px ink capsule. Range
   behaviour unchanged.
6. **Home mosaic.** It was off-spec (165px rows, 4px gaps,
   one rounded-24 container, 11px price pill inset 12).
   Now Replica geometry: 150px rows, 8px column / 16px row
   gaps (114×150 tiles at the 358px column), radius 16 per
   tile, price label Subheadline Semibold in the label
   colour inset 8 bottom-left. The white pill behind the
   price stays: the Replica draws the label over flat tile
   fills, here it sits over a photo — flagged. Randomised
   order, tile palette, See-all promo (radius 16 only, to
   match the tiles) and composer untouched.

Also fixed while checking Lucas's button rule: the 56px
buttons the earlier audit missed (doar primary/secondary/
done, detail Make an offer — now Tinted glass 50, preview
secondaries, public-profile footer, report-return and
your-listings footers, auth-callback, empty-state CTAs)
are 50px capsules, primary ink / secondary Regular glass.

Not 1:1 / for Lucas to decide: inbox listing photo dropped
(title folded into the subtitle); white ListCells carry
Shadow/Small on white pages instead of a grouped
background; segmented selected segment shadow; mosaic
price pill kept over photos; multiline description field
has no DS drawing; inline nav title at Headline is an
inference (the DS draws only the Large Title bar); day
pills in sell step 4 keep their ink selected state (not a
DS chip, left as drawn).

## Inbox listing photo restored (2026-12-12, Lucas's veto)

The screens batch had replaced the inbox row's listing photo
with the DS ListCell initial avatar. Lucas vetoed it the same
morning ("Voltar a pôr a foto do anúncio nas Mensagens"): the
row leads with the listing photo again (48×48, radius 12,
next/image, from the conversation's denormalised
listing_image); the initial avatar remains only as the
fallback for conversations without a photo. Everything else
about the DS ListCell row (Body title, listing title folded
into the subtitle, time + unread badge) is unchanged.

## Home tab icon fixed (2026-12-12, Lucas)

The selected Home tab showed a blobby house with a white
slit under the roof. Cause: the tab's `filled` state
force-fills the Heroicons OUTLINE home path, whose open
subpaths (roof line, walls) close into that blob when
filled. HomeIcon now renders the Heroicons SOLID home
paths in the filled state (roof chevron + body with a real
door notch); the outline state is unchanged. Verified by
rasterising old vs new before shipping. The other tab
icons fill acceptably from their outline paths (simple
closed shapes); only Home needed the solid variant.

## Publish crash on phone-over-LAN fixed (2026-12-12)

Publishing from the phone (http://192.168.x.x:3002) crashed
with "crypto.randomUUID is not a function": randomUUID only
exists in secure contexts (HTTPS/localhost), and a LAN IP
over HTTP is not one. New `src/lib/id.ts` `newId()` uses
randomUUID when present and otherwise builds a v4 UUID from
crypto.getRandomValues (available in insecure contexts).
Both call sites switched: publicar/page.tsx (sell publish)
and doar/page.tsx (give publish). Same class of bug to watch
for: other secure-context-only APIs (e.g. clipboard) will
also be missing on the phone-over-HTTP test setup.

## Pickup map wrong place — location capture hardened (2026-12-12)

Lucas: the Google map on a published listing shows, but not
the correct location. Audit: PickupMap draws the listing's
stored coordinates correctly (no lat/lng swap, Google and
Leaflet agree); the listing snapshots the profile
coordinates at publish time, and editing re-snapshots them.
So the saved profile fix itself was coarse/wrong. Two
causes fixed: (1) requestCurrentPosition used the browser
default enableHighAccuracy=false and never checked
coords.accuracy, so a coarse IP/Wi-Fi/cell fix was saved
as-is for a 500 m pickup circle — now enableHighAccuracy:
true, maximumAge: 0. (2) setLocation("declined") kept the
old coordinates in the session while nulling them in the
database — now both clear, and a status change without
fresh coordinates keeps both. Not changed: updating the
profile location does not rewrite already-published
listings; edit + save the listing to re-snapshot. Also
note: geolocation is a secure-context API, so re-saving
from the phone over http://<LAN-IP>:3002 always fails
(same class as the randomUUID crash) — use localhost or
HTTPS. Still open: which place Lucas's map showed vs the
expected neighbourhood (screenshot requested), and whether
Settings should show the detected neighbourhood/accuracy
before saving so a coarse fix is visible.

## Settings shows the detected place; capture is always current (2026-12-12, Lucas)

Lucas approved showing the detected neighbourhood in
Settings and asked for the user's CURRENT location to be
the one captured. Settings → "Use my location" now, after a
capture, shows "Detected: {place} · accuracy ±{accuracy}"
under the row (place reverse-geocoded from the fresh fix;
accuracy formatted m/km), and on later visits shows the
place resolved from the profile's stored coordinates. The
capture itself was already a fresh high-accuracy fix via
the shared helper (no cache) — the toggle had simply never
surfaced where the fix landed, which is how a coarse fix
silently poisoned a listing's pickup map. New i18n keys
settings.locationDetected / locationDetectedAccuracy
(PT/EN). This is an addition beyond the Figma Settings
screen, at Lucas's explicit request.

## Top bars lose their drop shadow (2026-12-12, Lucas)

Lucas screenshotted the Boxie top bar: "remove esse
shadow". The sticky bars use .glass-regular, whose DS
shadow (0 8px 24px black 16%) is drawn for FLOATING glass;
on a full-width bar glued to the top edge it reads as a
heavy grey band. New .glass-bar class in globals.css
(box-shadow: only the inset specular highlight) added
alongside .glass-regular on all 12 sticky top bars
(publicar, explorar, boxie, mensagens/[id], perfil TopBar,
doar, SellChat, SellPhotos, SellPreview, SellReview,
AuthScreen, RealChatThread). Floating glass — TabBar
capsule, Composer, sheets, glass buttons — keeps the full
shadow. Implementation note: the glass classes are
unlayered author CSS, so Tailwind's layered shadow-none
utility loses the cascade against them; a sibling class
was required (verified in the compiled CSS).

## Location rule: precise always, control is the Settings toggle (2026-12-12, Lucas)

Lucas's rule: precise location is always on — the app
never captures a coarse position — and the only control is
the on/off switch in Settings. That is how it already
works, verified in code: the shared requestCurrentPosition
helper (onboarding + Settings) always asks
enableHighAccuracy with maximumAge 0, and Settings → "Use
my location" turning on captures the current precise fix
and saves it, turning off saves "declined" and clears the
coordinates in session and database alike. No accuracy
choice is offered to the user anywhere.

## Next.js dev indicator hidden (2026-12-12)

Lucas: "consegue ocultar o icone do next js na aplicação?
vou gravar a tela do celular". `next.config.ts` now sets
`devIndicators: false` — the floating "N" badge no longer
renders over the app in dev. Compile/runtime error badges
still appear (per the Next 16 docs), and production builds
never showed the indicator anyway. Takes effect on the
Mac after the dev server restarts (config change).

## Chip shadows removed (2026-12-12)

Lucas: "remova os shadows dos chips". Selected chips used
the tinted glass, whose drop shadow (0 6px 18px) sat oddly
on a 36px pill. New companion class `.glass-chip` in
globals.css (same pattern as `.glass-bar`): keeps the
tinted fill, blur and inset highlight, drops the drop
shadow. Applied at every chip site — SellReview's Chip /
SuggestionChip / TimeChip, Explore category chips, Saved
and Inbox filter chips, and the profile settings chip.
The 50px tinted action buttons (listing detail, chat
card) are buttons, not chips, and keep the full shadow.

## Card distance is real now (2026-12-12)

Lucas (screenshot of Home → Near you, the two "Marvila,
Lisboa · 0 m" lines boxed in red): "preciso dos valores
certos aqui da distancia do anuncio pra onde o usuario
esta". This was pente fino 1.1: `Listing.distanceM` is a
mock-era field hardcoded to 0 in every construction path
(publicar, doar, listings-db). ListingCard now computes
the distance live — viewer's saved profile coordinates to
the listing's pickup coordinates (haversineKm, the same
helper Explore's radius filter uses) — formatted with the
existing formatDistance (sub-km rounded to 10 m). When
either side has no coordinates the card shows the place
only, never an invented "0 m". The stored distanceM field
stays in the type but nothing renders it anymore.
Verified: Campolide → Marvila computes 4.98 km, so the
card from Lucas's screenshot now reads "· 5.0 km".

## Centre tab is labelled "Boxie" (2026-12-12)

Lucas (screenshot of the bottom-nav centre button):
"ao inves de sell an item, deixe Boxie escrito". The
centre tab's label — visible text and aria-label, both
languages — now reads "Boxie" (the `nav.sell` values in
i18n.ts; the key name stays). The tab still opens
/publicar, the Boxie chat where selling starts; only the
wording changed, per his ask.

## Centre tab icon is the Boxie mark (2026-12-12)

Lucas sent the Figma UI file node 141:4379 — the Boxie
mark (four dots) — "queria usar esse icone ao inves o
icone de plus no menu". The centre tab now renders the
app's existing BoxieMark component at 24px (the other
tabs' icon size) instead of PlusIcon; the mark's colours
are the established in-app ones and were not recoloured,
per the Figma component note ("Never recolour the dots").
PlusIcon's import was removed from BottomNav.

## Publish quota crash fixed (2026-12-12)

Lucas hit an uncaught QuotaExceededError at publish:
localStorage (~5 MB) was full because every locally saved
listing embeds its photos as base64 data URLs in the single
`stoops:anuncios:<uid>` value — a handful of listings with
photos exhausts the quota, and `writeStoredValue` threw,
killing the publish. Three-part fix:
1. `writeStoredValue` (storage.ts) catches the setItem
   failure: the in-memory cache stays authoritative for the
   session and persistence degrades with a console warning
   — a full store can never crash a flow again.
2. After a successful Supabase sync, the local copy's data
   URLs are swapped for the hosted Storage URLs
   (`swapListingPhotosToRemote` in user-listings.ts;
   saveListingToSupabase / updateListingInSupabase now
   return the hosted URLs). Wired into sell publish, sell
   edit and donate publish. The swap requires an exact
   count match of http URLs, because uploadListingPhotos
   skips failed photos. A synced listing's local copy
   shrinks from ~1 MB to a few KB.
3. Photo ingestion downscales a bit more (1024px, JPEG
   0.8), so unsynced/guest listings also weigh less.
Recovery note: listings saved before this fix still hold
data URLs locally; deleting old test listings (or clearing
site data — everything reloads from Supabase) frees the
space they already occupy.

## Centre tab change reverted (2026-12-12)

Lucas: "volta com a alteração feita no icone e label do
menu". The two centre-tab changes from earlier today are
undone: the label is "Sell an item" / "Vender um artigo"
again and the icon is the plus again (BottomNav renders
PlusIcon; the BoxieMark import is removed). The tab still
opens /publicar, as it always did.

## Find: named items must actually match (2026-12-12)

Lucas: in Find an item, "clothing rack" showed several
items that are not clothing racks. Cause, in
src/lib/boxie-find.ts: "clothing rack" matched no category
or attribute, leaving only keywords — and keywords only
SORTED the results, never filtered them. With every strict
check vacuous, all buyable listings came back as "exact"
matches, cheapest first (up to 6 cards).
Fix: extractSearchFilters now also derives `itemKeywords`
— the query words the structured filters did not capture
(category/colour/condition vocabularies) and that are not
price fragments. findListings' exact pass requires a
listing to hit at least one item word in its text when
item words exist. Attribute-only searches ("sofá verde
até 200€") produce no item words and behave exactly as
before. The Storage vocabulary also learned
rack/cabideiro/charriot, so a clothing-rack search lands
in the right category (and the relaxed pass stays in it).
Verified against a test catalogue: "clothing rack" →
only the rack; "sofá verde até 200€" → the green sofa;
"mesa" → tables only.

## Find could not see sofas: category stored in draft form (2026-12-12)

Lucas: find does not locate the sofa — "nem com nome
armchair". Root cause, in src/lib/listings-db.ts:
listingRowColumns wrote the DRAFT category into the
Supabase row ("Armchairs", "Sideboards"), while the
catalogue taxonomy — find's strict category check, the
Explore chips — uses the listing form ("Armchair",
"Storage"). Six of the eight names coincide in both
taxonomies (Desks, Beds, Tables, Chairs, Storage,
Lighting), which is why most items were findable and
sofas/sideboards-as-storage never were — on any device
reading the remote row (a local copy on the publishing
device carries the mapped form and masked it there).
Fix: listings-db now writes the canonical listing
category (DRAFT_TO_LISTING_CATEGORY in listingRowColumns)
and normalizes on read in toListing, so rows already
stored in the draft form heal without a republish.
Verified with the real find code + the real map: a sofa
row stored as "Armchairs" matched nothing for sofa /
armchair / sofá before, and is an exact match for all
three after normalization.

## 2026-12-14 — Bottom nav label centering (Lucas)

Lucas asked to centre the "Sell an item" label and to
confirm the menu follows Apple's tab bar component.
Audit against DS 3.0 / iOS 26 HIG: the bar is correct —
floating glass capsule (inset 16, h64, radius 32), five
equal-flex labelled tabs, icon 24 over Caption 2 label,
selected = solid terracotta/050 capsule pill, Sell as a
normal tab. The defect was in the label span: no
text-center and no full width, so a label wider than its
fit-content box wrapped left-aligned — visible in PT
("Vender um / artigo" hugging the left of the slot) and
the reason the centre label read as off-centre.
Fix (BottomNav): w-full + text-center + leading-tight
on the Sell label span only — Lucas narrowed the scope
the same evening ("deixa so o sell"); the other tabs
keep the original fit-content label. Verified by geometry
measurements (label centre == tab centre in EN and PT,
at 390 and 375) and screenshots: PT now wraps centred
under the plus icon; EN unchanged.
Follow-on (same evening): Lucas clarified the centre
label itself should be one word — nav.sell is now
"Sell" / "Vender" (i18n.ts; the key is used only by
BottomNav). sell.title ("Sell an item" / "Vender um
artigo", the sell flow's top bar) is a different key
and stays as it was. With the one-word label the tab
reads Home / Picks / Sell / Chats / You, all centred;
the sellLabel centring classes stay in place.

## 2026-12-14 — Home bottom gap 16 + icon-only menu (Lucas, localhost test)

Lucas circled the empty space between the last mosaic
row and the floating menu on Home and asked for 16px,
and for the menu labels removed, to test on localhost.
The gap was ~128px: layout main pb-28 (112) stacked
with Home's own pb-24 (96), over the capsule's 80px
(16 bottom + 64 high). Fix: layout main pb-28 → pb-24
(96 = 80 + 16) and Home's container pb-24 removed, so
the end-of-content gap over the capsule is exactly
16px (other menu pages inherit the same 16 from the
layout padding). Lucas then set it to 24 the same
night: layout main went to pb-[104px] (80 + 24) and
then to pb-28 (112 = 80 + 32) at his word — the gap
is 32px, with Home's own pb-24 staying removed. BottomNav: the five label spans are
gone — icon-only tabs; aria-labels stay on the links.
The nav.sell centring classes went with the labels.
Localhost test only for now; not pushed.

## 2026-12-15 — Demo auto-login with the test account (Lucas)

At Lucas's word ("Implementa o login automático com a conta
de teste"): when the app loads with no session of the
visitor's own, AuthProvider now signs in to the shared test
account automatically, so anyone opening the prototype
(recruiters, reviewers) lands inside the app instead of on
the login gate. Credentials come from NEXT_PUBLIC_DEMO_USERNAME
/ NEXT_PUBLIC_DEMO_PASSWORD (username resolved to its email
via the same RPC as the manual sign-in); Lucas adds them to
the Mac .env.local and to Vercel himself — the account is the
throwaway test account whose password already goes out in
his cover letters, never a personal account. Guards: with
the vars unset or Supabase unconfigured nothing changes; a
manual sign-out sets localStorage stoops:demo-off so the
visitor is not bounced back in, and the next manual sign-in
clears that flag. The attempt is awaited inside the initial
getSession, so gated screens never flash the login gate
first. Verified: tsc clean; the VM copy (no keys, no demo
vars) renders unchanged. End-to-end proof needs the vars set
on the Mac/Vercel.
