# Stoops — Design System 3.0 · Liquid Glass layer → App Mapping

Source: Figma file `Stoops — Design System 3.0 (Apple HIG)`, fileKey `P0Rg7IvonK03rUkLGRcdUX`.
Companion to `ds3-mapping.md` (the classic-HIG read, 2026-12-12). That document stays canonical
for everything the glass update did not touch; this document is the **delta** — the Liquid Glass
(iOS 26) update applied to the DS later the same day. Read on 2026-12-12. No app code and no
Figma content was changed by this document.

## How this was read (method + honesty notes)

- Same method as `ds3-mapping.md`: one **read-only** Plugin API enumeration of all local variable
  collections (now **147 variables in 7 collections** — the classic 137 + 6 `Glass` + 4 new
  `Components` tokens) and all local effect styles (now 6 — the classic 3 `Shadow/*` + 3 new
  `Glass/*`), plus a read-only deep inspection of all 22 component symbols (fills, strokes,
  effects, bound variables, geometry, child positions) and of the 6 specimen frames on the new
  page `Foundations — Liquid Glass` (`13:538`, board `13:539`).
- Component symbols kept their classic node IDs (edited in place, not recreated). Only the
  TabBar's frame size changed.
- Paint alpha in Figma is stored as paint colour + paint opacity; both are reported. Component
  inspections were read in Light mode; Dark component values follow the `Glass` collection
  table in §1 because the components bind those variables.
- The `Color`, `Spacing & Radius`, `Typography`, `Primitives` and `Component Color` collections
  were re-enumerated and are **byte-identical to the classic read** — the glass layer did not
  retune any classic colour token. (`Component Color` still aliases the classic tokens; the
  glass fills are bound directly from the `Glass` collection on the component nodes, not via
  `Component Color`.)

---

## 1. Glass variable collection (new — 6 variables; modes: Light, Dark)

All six are raw `COLOR` values (no aliases). Alpha is part of the value.

| Variable | Light | Dark | Resolved (Light) |
|---|---|---|---|
| `glass/regular/fill` | #FFFFFF @ 66% | #1C1C1F @ 62% | `rgba(255, 255, 255, 0.66)` |
| `glass/clear/fill` | #FFFFFF @ 22% | #FFFFFF @ 12% | `rgba(255, 255, 255, 0.22)` |
| `glass/prominent/fill` | #C8552F @ 92% | #C8552F @ 88% | `rgba(200, 85, 47, 0.92)` |
| `glass/tinted/fill` | #C8552F @ 16% | #C8552F @ 30% | `rgba(200, 85, 47, 0.16)` |
| `glass/edge` | #FFFFFF @ 55% | #FFFFFF @ 28% | `rgba(255, 255, 255, 0.55)` |
| `glass/dimming` | #000000 @ 35% | #000000 @ 35% | `rgba(0, 0, 0, 0.35)` |

Notes:

- `#C8552F` is `color/terracotta/500` (the tint). The Prominent/Tinted fills hard-code the Light
  tint hex in **both** modes — Dark does **not** switch to terracotta/400 (#D96F47) the way
  `color/tint` Dark does. As drawn; flagged in §8.
- `glass/dimming` is the underlay for Clear glass over bright media (see §4): on the foundations
  board it is drawn as a plain black rectangle at 35% opacity with exactly the glass control's
  geometry, stacked **behind** the Clear glass frame, over the photo strip.
- Dark `glass/regular/fill` base #1C1C1F is a near-black neutral that does not exist in the
  classic `Primitives` (warmgray/900 is #1C1B1A — one step warmer). As drawn.

## 2. Components collection — diff vs the classic read (26 → 30 variables)

| Variable | Classic | Now | Note |
|---|---|---|---|
| `sheet/radius` | 20 | **28** | the only classic component token that changed value |
| `glass/tab-bar-height` | — | **64** | new; bound to the TabBar's height |
| `glass/tab-bar-inset` | — | **16** | new; screen-edge inset of the floating capsule (placement token — not bound inside the component) |
| `glass/radius-capsule` | — | **32** | new; bound to TabBar + SearchField corner radii |
| `glass/blur` | — | **24** | new; matches the Glass/Regular background-blur radius (Clear uses 16, Prominent 20 — per-style, §3) |

Everything else in `Components` is unchanged, including `tab-bar/height` = 83, which still
exists but is **no longer bound to the TabBar** (the component's height now binds
`glass/tab-bar-height`). Treat `tab-bar/height` as legacy. `composer/radius` stays 26,
`button/radius` stays 12, `alert/radius` stays 14, `chip/radius` stays 18,
`segmented/radius` stays 10, `card/radius` stays 16, `bubble/radius` stays 18.

## 3. Glass effect styles (new — exact parameters)

Each style = background blur + drop shadow + specular inner highlight (top edge light).
`showShadowBehindNode` is true on all three drop shadows; all effects visible; blend Normal;
spread 0 everywhere.

| Style | Background blur | Drop shadow (offset · blur · colour) | Inner highlight (offset · blur · colour) |
|---|---|---|---|
| `Glass/Regular` | 24 | 0/8 · 24 · #000000 @ 16% | 0/1 · 2 · #FFFFFF @ 45% |
| `Glass/Clear` | 16 | 0/6 · 18 · #000000 @ 12% | 0/1 · 2 · #FFFFFF @ 35% |
| `Glass/Prominent` | 20 | 0/8 · 20 · #000000 @ 22% | 0/1 · 2 · #FFFFFF @ 30% |

Pairing as applied on the components (note the two mixes):

- Regular **fill** + Regular **effects**: TabBar, NavigationBar, SearchField, Button/Gray,
  Sheet, Alert, Composer.
- Prominent **fill** + Prominent **effects**: Button/Filled only.
- Tinted **fill** + Clear **effects**: Button/Tinted, Chip/Selected.
- Regular **fill** + Clear **effects**: SegmentedControl (the one mixed-Regular pairing).

The classic `Shadow/Small|Medium|Large` styles are unchanged.

## 4. "Foundations — Liquid Glass" page (`13:538`, board `13:539`) — the documented rules

Intro (verbatim substance): *"Liquid Glass — the current Apple material (iOS 26). A translucent
meta-material that reflects and refracts what is behind it. In Figma it is approximated with
background blur + translucent fills + a specular edge — real refraction is native-only. **On the
web prototype: backdrop-filter.**"*

Variant usage, as labelled on the specimens over a simulated photo strip:

- **Glass / Regular** — "tab bars, nav bars, sheets, composer" (the default).
- **Glass / Clear** — "only over photos & video"; "Clear over bright media needs the 35% dimming
  layer" (drawn as the black 35% underlay of §1 behind the Clear specimen).
- **Glass / Prominent** — "primary action (terracotta)".
- **Glass / Tinted** — "selected chips, secondary actions".

Rules (board heading "Rules (Apple HIG — Materials)", numbered as written):

1. Glass lives ONLY on the navigation/control layer floating above content — never on content
   itself: no glass cards, lists, cells or photos.
2. Regular is the default variant. Clear is only for controls floating over rich media, with a
   35% dark dimming layer when the media is bright.
3. One continuous glass layer per region — do not stack glass on glass.
4. Geometry is concentric and capsule-shaped: floating tab bar inset 16pt from the edges,
   radius 32.
5. Respect the person's settings: Reduce Transparency and Increase Contrast replace glass with
   solid, more opaque surfaces.
6. Destructive confirmations stay solid — no glass on error or destructive surfaces.

Tokens line (as written): collection "Glass" (6 colours, Light/Dark) · `glass/tab-bar-height`
64 · `glass/tab-bar-inset` 16 · `glass/radius-capsule` 32 · `glass/blur` 24 · `sheet/radius`
is now 28 · effect styles Glass/Regular, Glass/Clear, Glass/Prominent ("background blur + soft
shadow + specular inner highlight").

Applied-to line (as written): "Applied to: TabBar (floating capsule), NavigationBar,
SearchField, Button/Filled (Prominent), Button/Gray, Button/Tinted, Sheet, Alert, Composer,
SegmentedControl, Chip/Selected. Deliberately NOT glass: ListingCard, ListCell, chat bubbles
and all content."

Web guidance written on the board is exactly one line — the intro's "On the web prototype:
backdrop-filter." Everything else about the web translation is §7 of this document.

## 5. Updated component specs — the glassified components

Common: geometry, typography and interior layout are unchanged from `ds3-mapping.md` §2 unless
stated. "Fill" gives the bound variable and its resolved Light value (Dark from §1).

### TabBar (`1:428`) — REBUILT as a floating capsule: 390 × 83 → **358 × 64**

- Frame: 358 wide × 64 high; height bound to `glass/tab-bar-height`, all corner radii bound to
  `glass/radius-capsule` (32). Placement on screen: inset 16 on the sides (`glass/tab-bar-inset`;
  358 = 390 − 2×16) and floating above the bottom edge — the replica screens place the instances
  at x16 / y764 on the 390 × 844 canvas, i.e. a 16pt bottom inset too, with content scrolling
  underneath.
- Fill: `glass/regular/fill` → rgba(255, 255, 255, 0.66). Effects: `Glass/Regular`.
- **Edge: 1pt stroke INSIDE, bound to `glass/edge`** → rgba(255, 255, 255, 0.55). (Only the
  TabBar and the Composer carry this stroke — see the other components.)
- Tabs: the same five 72 × 56 tab frames (Home, Saved, Sell, Messages, Profile), y = 6,
  corner radius 16; icon placeholder 24 × 24 on top, Caption 2 (11/13) label below — same
  internal structure as classic.
- Selected tab (Home as drawn): pill fill **solid terracotta/050 #FBEEE8** (radius 16), icon +
  label tint #C8552F, label Semibold. This is the classic selected pill, **not** `glass/tinted/
  fill` — the Tinted variant is used on chips/secondary buttons, not on the tab pill.
- Unselected tabs: no fill; icon + label tertiaryLabel #797674, label Regular.
- The home-indicator child is still inside the component at (128, 70), 134 × 5, radius 3 —
  i.e. 6pt **below** the capsule's bottom edge, in the bottom-inset zone (a leftover carried
  over from the 83pt bar; on web there is no indicator to draw).
- ⚠️ Tab x-positions were **not** adjusted when the bar shrank — see §8, gap 1.

### NavigationBar / Large Title (`1:425`) — 390 × 96, geometry unchanged

- Fill: was solid `nav-bar/background` (systemBackground white) → now `glass/regular/fill`
  rgba(255, 255, 255, 0.66) + `Glass/Regular` effects. **No edge stroke.**
- Interior unchanged: Subtitle (Subheadline, tertiaryLabel) above, Large Title (34/41 Bold,
  label) below.

### SearchField (`1:445`) — 358 × 44, becomes a capsule

- Corner radius: 12 (`text-field/radius`) → **32**, now bound to `glass/radius-capsule`.
- Fill: was solid `search/background` #EDEAE7 → now `glass/regular/fill`
  rgba(255, 255, 255, 0.66) + `Glass/Regular` effects. **No edge stroke** (classic had none
  either).
- Interior unchanged: 18 × 18 search icon left, placeholder Body Regular in placeholderText
  #797674.

### Button/Filled (`1:412`) — Prominent glass; geometry unchanged (220 × 50, radius 12, pad 13/20)

- Fill: was solid `button/filled/background` (tint #C8552F) → now `glass/prominent/fill`
  rgba(200, 85, 47, 0.92) + `Glass/Prominent` effects. No stroke. Label still white, Body
  Semibold.
- There is no separate pressed-state symbol in the file; the classic pressed token
  (`button/filled/background-pressed` → tintPressed) is untouched in `Component Color` but the
  glassified symbol binds the Prominent fill — a pressed treatment for glass is not specified
  (see §8).

### Button/Gray (`1:414`) — Regular glass; geometry unchanged

- Fill: was solid `button/gray/background` #EDEAE7 → now `glass/regular/fill`
  rgba(255, 255, 255, 0.66) + `Glass/Regular` effects. No stroke. Label still label #1C1B1A,
  Body Semibold.

### Button/Tinted (`1:416`) — Tinted glass; geometry unchanged

- Fill: was solid `button/tinted/background` #FBEEE8 → now `glass/tinted/fill`
  rgba(200, 85, 47, 0.16) + `Glass/Clear` effects. No stroke. Label still tint #C8552F, Body
  Semibold.

### Sheet / Make an Offer (`1:477`) — radius 20 → **28**, Regular glass

- All corner radii now bind `sheet/radius` = 28 (the component frame carries 28 on all four
  corners; in screens only the top two show).
- Fill: was solid `sheet/background` (systemBackground white) → now `glass/regular/fill`
  rgba(255, 255, 255, 0.66) + `Glass/Regular` effects. **No edge stroke.**
- Grabber: unchanged — 36 × 5, radius 3, separator #C7C3C0, centred at top 8.
- Interior unchanged: Title 3 Semibold title, Body sub-line, 52-high option rows (selected
  terracotta/050 solid, unselected #F7F5F2 solid — the rows did **not** become glass), CTA is a
  Button/Filled instance (Prominent glass, above).

### Alert (`1:489`) — Regular glass; geometry unchanged (270 × 150, radius 14)

- Fill: was solid `alert/background` (white) → now `glass/regular/fill`
  rgba(255, 255, 255, 0.66) + `Glass/Regular` effects. No stroke.
- Interior unchanged: centred Body Semibold title, Footnote message (secondaryLabel), Body
  Semibold destructive action #FF3B30.
- ⚠️ This sits in tension with foundations rule 6 — see §8, gap 2.

### Composer / Boxie (`1:494`) — Regular glass + edge; geometry unchanged (358 × 52, radius 26)

- Fill: was solid `composer/background` (white) → now `glass/regular/fill`
  rgba(255, 255, 255, 0.66) + `Glass/Regular` effects.
- Border: was 1pt `composer/border` (separator #C7C3C0) → now **1pt INSIDE stroke bound to
  `glass/edge`** rgba(255, 255, 255, 0.55). (The `composer/border` token still exists in
  `Component Color`, unbound here now.)
- Interior unchanged: placeholder Body placeholderText at left 19; send button still a **solid**
  tint 32 × 32 circle at right — the send button did not become Prominent glass.

### SegmentedControl (`1:468`) — glass track; geometry unchanged (358 × 36, radius 10)

- Track fill: was solid #EDEAE7 (warmgray/100, drawn) → now `glass/regular/fill`
  rgba(255, 255, 255, 0.66) + **`Glass/Clear`** effects (the mixed pairing of §3). No stroke.
- Selected segment unchanged: solid white, radius 8, inset 3 (height 30), label Subheadline
  Semibold label colour; unselected label Subheadline Regular secondaryLabel.

### Chip / Selected (`1:472`) — Tinted glass; geometry unchanged (120 × 36, radius 18)

- Fill: was solid `chip/selected/background` (tint #C8552F) → now `glass/tinted/fill`
  rgba(200, 85, 47, 0.16) + `Glass/Clear` effects. No stroke.
- Label unchanged: Subheadline Semibold, **white** — ⚠️ see §8, gap 3 (white on a 16% tint is
  near-illegible over light backgrounds; as drawn in the file).

## 6. What did NOT change — verified solid

Re-inspected root-by-root; none of these carries a glass fill, a glass effect style, or any
effect at all, and their geometry/fills match `ds3-mapping.md` §2 exactly:

- **ListingCard** (`1:449`) — solid white `card/background`, radius 16. ✓ (per rule 1)
- **ListCell** (`1:455`) — solid white. ✓
- **ChatBubble / Boxie** (`1:497`) and **ChatBubble / Mine** (`1:499`) — solid #EDEAE7 /
  solid tint #C8552F, radius 18. ✓
- **Boxie / Typing** (`1:501`) — solid #EDEAE7. ✓
- **Button/Destructive** (`1:420`) — solid `button/destructive/background` #FF3B30, no
  effects. ✓ (consistent with rule 6)
- **Button/Plain** (`1:418`) — no fill, no effects (unchanged).
- **Button/Filled — Disabled** (`1:422`) — still solid #EDEAE7 with the white label (the
  classic contrast slip is still there; not glassified).
- **Chip / Unselected** (`1:474`) — solid #EDEAE7, no effects.
- **TextField** (`1:463`) — solid white + 1pt separator stroke; not in the applied-to list and
  indeed untouched.
- **Switch / On** (`1:466`) — solid success #34C759.
- All other collections (`Primitives`, `Color`, `Spacing & Radius`, `Typography`,
  `Component Color`) and the three `Shadow/*` styles: unchanged.

Nothing outside the applied-to list was glassified, and nothing on the list was missed.
Unexpected changes are confined to the flags in §8.

## 7. CSS translation table — Figma glass → web (the app's 1:1 target)

Figma's glass is an approximation (board, §4); on web the same stack is a translucent
`background` + `backdrop-filter: blur()` + a two-part `box-shadow` (drop shadow + inset
specular highlight). Figma has no saturation control, so no `saturate()` term is specified —
Apple's native glass does boost saturation; adding `saturate(180%)` is a common web extra but
it is **not** in the Figma spec and is left out here for 1:1.

| Figma spec | CSS (Light) |
|---|---|
| `glass/regular/fill` + `Glass/Regular` | `background: rgb(255 255 255 / 0.66); backdrop-filter: blur(24px); box-shadow: 0 8px 24px rgb(0 0 0 / 0.16), inset 0 1px 2px rgb(255 255 255 / 0.45);` |
| `glass/clear/fill` + `Glass/Clear` | `background: rgb(255 255 255 / 0.22); backdrop-filter: blur(16px); box-shadow: 0 6px 18px rgb(0 0 0 / 0.12), inset 0 1px 2px rgb(255 255 255 / 0.35);` |
| `glass/prominent/fill` + `Glass/Prominent` | `background: rgb(200 85 47 / 0.92); backdrop-filter: blur(20px); box-shadow: 0 8px 20px rgb(0 0 0 / 0.22), inset 0 1px 2px rgb(255 255 255 / 0.30);` |
| `glass/tinted/fill` + `Glass/Clear` | `background: rgb(200 85 47 / 0.16); backdrop-filter: blur(16px); box-shadow: 0 6px 18px rgb(0 0 0 / 0.12), inset 0 1px 2px rgb(255 255 255 / 0.35);` |
| `glass/edge` stroke (TabBar, Composer only) | `border: 1px solid rgb(255 255 255 / 0.55);` (Figma stroke is INSIDE — with `box-sizing: border-box` a CSS border is the equivalent; over a white page this edge is invisible, exactly as in Figma — it reads only over content) |
| `glass/dimming` underlay | a layer behind the Clear control, same geometry/radius: `background: rgb(0 0 0 / 0.35);` (no blur, no shadow) |
| TabBar capsule geometry | `position: fixed; left: 16px; right: 16px; bottom: 16px; height: 64px; border-radius: 32px;` + the Regular stack above. Inside: five equal tabs (`flex: 1`), selected pill `background: #FBEEE8; border-radius: 16px;` with tint icon/label — solid, not glass (rule 3: no glass on glass) |
| Sheet | `border-radius: 28px 28px 0 0;` + the Regular stack above (fill, blur 24, shadows) |
| Dark fills (for when dark mode is adopted) | Regular `rgb(28 28 31 / 0.62)` · Clear `rgb(255 255 255 / 0.12)` · Prominent `rgb(200 85 47 / 0.88)` · Tinted `rgb(200 85 47 / 0.30)` · Edge `rgb(255 255 255 / 0.28)` · Dimming unchanged. Effect parameters (blur/shadow/highlight) are the same styles in Dark — Figma effect styles have no per-mode values |

Suggested app tokens (matching the existing `--color-*` naming in `globals.css`):
`--color-glass-regular: rgb(255 255 255 / 0.66)`, `--color-glass-clear: rgb(255 255 255 / 0.22)`,
`--color-glass-prominent: rgb(200 85 47 / 0.92)`, `--color-glass-tinted: rgb(200 85 47 / 0.16)`,
`--color-glass-edge: rgb(255 255 255 / 0.55)`, `--color-glass-dimming: rgb(0 0 0 / 0.35)`;
shadows `--shadow-glass-regular / -clear / -prominent` with the `box-shadow` values above;
`--radius-capsule: 32px`. Blur is applied per component via `backdrop-filter`, not a token.

Accessibility fallback (foundations rule 5): under reduced transparency the glass stack is
replaced by the solid surface — on web, `@media (prefers-reduced-transparency: reduce)` where
supported: drop `backdrop-filter`, set Regular surfaces to solid `systemBackground` (white in
Light). The DS does not specify an intermediate opacity — solid is the documented behaviour
("replace glass with solid, more opaque surfaces").

## 8. Gaps & ambiguities — flagged, not silently resolved

1. **TabBar tab positions overflow the capsule.** The five tab frames still sit at the classic
   x = 8 / 84 / 160 / 236 / 312 (72 wide each): the last tab ends at x = 384 inside a 358-wide
   component — 26pt past the capsule's right edge (the positions were carried over from the
   390-wide bar and never reflowed). The file does not resolve the intended distribution.
   §7's equal-flex distribution is the natural implementation, but it is an inference, not a
   spec. Relatedly, the home-indicator child still sits at y = 70, outside the 64-high capsule.
2. **Alert vs rule 6.** The foundations board says "Destructive confirmations stay solid", yet
   the Alert component — whose drawn content is literally a destructive confirmation ("Delete
   this listing?") — was glassified with Glass/Regular, and the board's own applied-to list
   includes Alert. Button/Destructive stayed solid, so the rule seems to govern the action
   surface, not the dialog — but the file contradicts itself on the surface reading. Implement
   the component as drawn (glass) and treat rule 6 as "no glass on the destructive button /
   error fills" until Lucas rules otherwise.
3. **Chip/Selected label contrast.** The selected chip's fill dropped from solid tint to
   `glass/tinted/fill` at 16% while its label stayed white Semibold — over the app's white/light
   backgrounds that is ~1.3:1, effectively illegible. (Button/Tinted, the other Tinted user,
   keeps a tint-coloured label and is fine.) Either the chip label should become tint (like
   Button/Tinted) or the DS intends selected chips to sit over media. Not resolved in the file;
   do not ship white-on-tinted as-is without a decision.
4. **Edge stroke is applied inconsistently.** Only TabBar and Composer carry the 1pt
   `glass/edge` stroke; NavigationBar, SearchField, Sheet, Alert, Button/Gray and
   SegmentedControl have the same Regular fill + effects with **no** edge stroke, and the
   foundations specimens show no stroke either (their "specular edge" is the inner-shadow
   highlight). CSS §7 follows the components as drawn.
5. **Mixed effect pairings.** SegmentedControl pairs the Regular fill with Clear effects;
   Button/Tinted and Chip/Selected pair the Tinted fill with Clear effects. There is no
   `Glass/Tinted` effect style. As drawn — but a "Tinted" effect style (or pairing Tinted with
   Regular effects) would be the systematic option.
6. **No pressed/hover states for glass.** The glassified symbols are single-state; the classic
   pressed token (`tintPressed`) survives in `Component Color` but nothing binds it on the
   glass Button/Filled. Web hover/pressed treatment for Prominent glass is unspecified.
7. **Dark tint base differs from `color/tint`.** Glass Prominent/Tinted keep #C8552F in Dark
   while `color/tint` Dark is #D96F47 — glass terracotta will read slightly deeper than solid
   terracotta in Dark mode. As drawn in the collection.
8. **`tab-bar/height` = 83 is now dead** but still in the `Components` collection (and
   `composer/border`, `tab-bar/background`, `sheet/background`, `alert/background`,
   `nav-bar/background`, `search/background` tokens in `Component Color` are no longer bound
   by their components). Harmless, but the app should not re-adopt them for these components.
9. **Sheet scrim unspecified.** The board documents `glass/dimming` only as the underlay for
   Clear-over-media. Which scrim sits behind a glass Sheet/Alert in screens is not stated;
   using `glass/dimming` (black 35%) as the modal scrim is the natural reading, not a spec.
