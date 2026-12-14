# Stoops — Design System 3.0 (Apple HIG) → App Mapping

Source: Figma file `Stoops — Design System 3.0 (Apple HIG)`, fileKey `P0Rg7IvonK03rUkLGRcdUX`
(user link pointed at node `8:320`, a TextField instance on Replica — A · Conta).
Target: `src/app/globals.css` `@theme` tokens of the Stoops prototype.
Read on 2026-12-12. No app code was changed by this document.

## How this was read (method + honesty notes)

- Pages inventoried with `get_metadata` (16 pages: Cover; Foundations — Color / Typography /
  Layout & Accessibility; Components — Buttons / Navigation / Lists & Cards / Forms & Controls /
  Sheets & Alerts / Boxie & Chat; Examples — HIG Screens; Replica — A Conta, B Descobrir,
  C Vender & Doar, D Mensagens & Boxie, E Perfil).
- `get_variable_defs` was called on the foundation frames (`1:270`, `1:348`, `1:386`) and returned
  `{}` — the foundation boards are documentation drawings whose swatches/labels are **not**
  variable-bound, so that tool has nothing to resolve there. On the user-linked node `8:320`
  (TextField) it returned: `--font-family = SF Pro`, `--font-size-body = 17`,
  `--font-line-height-body = 22`, `--font-size-footnote = 13`, `--font-line-height-footnote = 18`,
  `--text-field-radius = 12`.
- The complete, exact variable list below (all 137 variables, resolved per mode) was obtained with
  one **read-only** Plugin API enumeration of the file's local variable collections
  (`figma.variables.getLocalVariableCollectionsAsync()`), cross-checked against the foundation
  boards' printed labels via `get_design_context` (Color board: all 12 printed Light/Dark hex pairs
  match the `Color` collection exactly).
- Alias chains in the raw dump resolve against the first mode; Dark values for `Component Color`
  entries that alias a two-mode `Color` variable were re-resolved per mode by hand and are marked
  "(via … Dark)".
- Component specs come from `get_design_context` on every component symbol (22 symbols), and the
  replica section from `get_design_context` on Replica / Home (`3:7`), Replica / Chat Thread
  (`4:152`) and Replica / Login (`4:2`), plus the Examples — HIG Screens metadata.

## 1. Variables — exact values

Totals: **137 variables in 6 collections** — Primitives 19 · Color 15 (Light/Dark) ·
Spacing & Radius 18 · Typography 38 · Components 26 · Component Color 21 (Light/Dark).
Plus 3 effect styles (Shadow/Small, Medium, Large) at the end of this section.

### Collection — Primitives (19 variables; modes: Value)

| Variable | Type | Value |
|---|---|---|
| `color/terracotta/600` | COLOR | #B84A2B |
| `color/terracotta/500` | COLOR | #C8552F |
| `color/terracotta/400` | COLOR | #D96F47 |
| `color/terracotta/100` | COLOR | #F7E3D9 |
| `color/terracotta/050` | COLOR | #FBEEE8 |
| `color/warmgray/900` | COLOR | #1C1B1A |
| `color/warmgray/700` | COLOR | #484644 |
| `color/warmgray/500` | COLOR | #797674 |
| `color/warmgray/300` | COLOR | #C7C3C0 |
| `color/warmgray/100` | COLOR | #EDEAE7 |
| `color/warmgray/050` | COLOR | #F7F5F2 |
| `color/white` | COLOR | #FFFFFF |
| `color/black` | COLOR | #000000 |
| `color/system/green` | COLOR | #34C759 |
| `color/system/green-dark` | COLOR | #30D158 |
| `color/system/orange` | COLOR | #FF9500 |
| `color/system/red` | COLOR | #FF3B30 |
| `color/system/red-dark` | COLOR | #FF453A |
| `color/system/blue` | COLOR | #007AFF |

### Collection — Color (15 variables; modes: Light, Dark)

| Variable | Light | Dark |
|---|---|---|
| `color/label` | alias->color/warmgray/900 = #1C1B1A | alias->color/white = #FFFFFF |
| `color/secondaryLabel` | alias->color/warmgray/700 = #484644 | alias->color/warmgray/100 = #EDEAE7 |
| `color/tertiaryLabel` | alias->color/warmgray/500 = #797674 | alias->color/warmgray/300 = #C7C3C0 |
| `color/placeholderText` | alias->color/warmgray/500 = #797674 | alias->color/warmgray/500 = #797674 |
| `color/systemBackground` | alias->color/white = #FFFFFF | alias->color/black = #000000 |
| `color/secondarySystemBackground` | alias->color/warmgray/050 = #F7F5F2 | alias->color/warmgray/900 = #1C1B1A |
| `color/groupedBackground` | alias->color/warmgray/050 = #F7F5F2 | alias->color/black = #000000 |
| `color/secondaryGroupedBackground` | alias->color/white = #FFFFFF | alias->color/warmgray/900 = #1C1B1A |
| `color/separator` | alias->color/warmgray/300 = #C7C3C0 | alias->color/warmgray/700 = #484644 |
| `color/tint` | alias->color/terracotta/500 = #C8552F | alias->color/terracotta/400 = #D96F47 |
| `color/tintPressed` | alias->color/terracotta/600 = #B84A2B | alias->color/terracotta/500 = #C8552F |
| `color/success` | alias->color/system/green = #34C759 | alias->color/system/green-dark = #30D158 |
| `color/warning` | alias->color/system/orange = #FF9500 | alias->color/system/orange = #FF9500 |
| `color/destructive` | alias->color/system/red = #FF3B30 | alias->color/system/red-dark = #FF453A |
| `color/link` | alias->color/system/blue = #007AFF | alias->color/system/blue = #007AFF |

### Collection — Spacing & Radius (18 variables; modes: Value)

| Variable | Type | Value |
|---|---|---|
| `space/2` | FLOAT | 2 |
| `space/4` | FLOAT | 4 |
| `space/8` | FLOAT | 8 |
| `space/12` | FLOAT | 12 |
| `space/16` | FLOAT | 16 |
| `space/20` | FLOAT | 20 |
| `space/24` | FLOAT | 24 |
| `space/32` | FLOAT | 32 |
| `space/40` | FLOAT | 40 |
| `space/48` | FLOAT | 48 |
| `space/64` | FLOAT | 64 |
| `radius/8` | FLOAT | 8 |
| `radius/12` | FLOAT | 12 |
| `radius/16` | FLOAT | 16 |
| `radius/20` | FLOAT | 20 |
| `radius/28` | FLOAT | 28 |
| `radius/44` | FLOAT | 44 |
| `radius/999` | FLOAT | 999 |

### Collection — Typography (38 variables; modes: Value)

| Variable | Type | Value |
|---|---|---|
| `font/family` | STRING | SF Pro |
| `font/style/regular` | STRING | Regular |
| `font/style/medium` | STRING | Medium |
| `font/style/semibold` | STRING | Semibold |
| `font/style/bold` | STRING | Bold |
| `font/size/large-title` | FLOAT | 34 |
| `font/line-height/large-title` | FLOAT | 41 |
| `font/letter-spacing/large-title` | FLOAT | -0.4 |
| `font/size/title-1` | FLOAT | 28 |
| `font/line-height/title-1` | FLOAT | 34 |
| `font/letter-spacing/title-1` | FLOAT | -0.3 |
| `font/size/title-2` | FLOAT | 22 |
| `font/line-height/title-2` | FLOAT | 28 |
| `font/letter-spacing/title-2` | FLOAT | -0.2 |
| `font/size/title-3` | FLOAT | 20 |
| `font/line-height/title-3` | FLOAT | 25 |
| `font/letter-spacing/title-3` | FLOAT | 0.0 |
| `font/size/headline` | FLOAT | 17 |
| `font/line-height/headline` | FLOAT | 22 |
| `font/letter-spacing/headline` | FLOAT | 0.0 |
| `font/size/body` | FLOAT | 17 |
| `font/line-height/body` | FLOAT | 22 |
| `font/letter-spacing/body` | FLOAT | 0.0 |
| `font/size/callout` | FLOAT | 16 |
| `font/line-height/callout` | FLOAT | 21 |
| `font/letter-spacing/callout` | FLOAT | 0.0 |
| `font/size/subheadline` | FLOAT | 15 |
| `font/line-height/subheadline` | FLOAT | 20 |
| `font/letter-spacing/subheadline` | FLOAT | 0.0 |
| `font/size/footnote` | FLOAT | 13 |
| `font/line-height/footnote` | FLOAT | 18 |
| `font/letter-spacing/footnote` | FLOAT | 0.0 |
| `font/size/caption-1` | FLOAT | 12 |
| `font/line-height/caption-1` | FLOAT | 16 |
| `font/letter-spacing/caption-1` | FLOAT | 0.0 |
| `font/size/caption-2` | FLOAT | 11 |
| `font/line-height/caption-2` | FLOAT | 13 |
| `font/letter-spacing/caption-2` | FLOAT | 0.1 |

### Collection — Components (26 variables; modes: Value)

| Variable | Type | Value |
|---|---|---|
| `button/height` | FLOAT | 50 |
| `button/min-height` | FLOAT | 44 |
| `button/padding-x` | FLOAT | 20 |
| `button/radius` | FLOAT | 12 |
| `button/gap` | FLOAT | 8 |
| `card/radius` | FLOAT | 16 |
| `listing-card/width` | FLOAT | 175 |
| `listing-card/photo-height` | FLOAT | 150 |
| `tab-bar/height` | FLOAT | 83 |
| `nav-bar/height` | FLOAT | 96 |
| `composer/height` | FLOAT | 52 |
| `composer/radius` | FLOAT | 26 |
| `text-field/height` | FLOAT | 56 |
| `text-field/radius` | FLOAT | 12 |
| `chip/height` | FLOAT | 36 |
| `chip/radius` | FLOAT | 18 |
| `switch/width` | FLOAT | 60 |
| `switch/height` | FLOAT | 36 |
| `segmented/height` | FLOAT | 36 |
| `segmented/radius` | FLOAT | 10 |
| `sheet/radius` | FLOAT | 20 |
| `alert/radius` | FLOAT | 14 |
| `bubble/radius` | FLOAT | 18 |
| `bubble/padding` | FLOAT | 12 |
| `list-cell/height` | FLOAT | 56 |
| `avatar/size` | FLOAT | 40 |

### Collection — Component Color (21 variables; modes: Light, Dark)

| Variable | Light | Dark |
|---|---|---|
| `button/filled/background` | alias->color/tint = alias->color/terracotta/500 = #C8552F | #D96F47 (via color/tint Dark) |
| `button/filled/background-pressed` | alias->color/tintPressed = alias->color/terracotta/600 = #B84A2B | #C8552F (via color/tintPressed Dark) |
| `button/filled/label` | alias->color/white = #FFFFFF | alias->color/white = #FFFFFF |
| `button/gray/background` | alias->color/warmgray/100 = #EDEAE7 | alias->color/warmgray/900 = #1C1B1A |
| `button/tinted/background` | alias->color/terracotta/050 = #FBEEE8 | alias->color/terracotta/100 = #F7E3D9 |
| `button/tinted/label` | alias->color/tint = alias->color/terracotta/500 = #C8552F | #D96F47 (via color/tint Dark) |
| `button/destructive/background` | alias->color/destructive = alias->color/system/red = #FF3B30 | #FF453A (via color/destructive Dark) |
| `chip/selected/background` | alias->color/tint = alias->color/terracotta/500 = #C8552F | #D96F47 (via color/tint Dark) |
| `chip/unselected/background` | alias->color/warmgray/100 = #EDEAE7 | alias->color/warmgray/900 = #1C1B1A |
| `bubble/mine/background` | alias->color/tint = alias->color/terracotta/500 = #C8552F | #D96F47 (via color/tint Dark) |
| `bubble/other/background` | alias->color/warmgray/100 = #EDEAE7 | alias->color/warmgray/900 = #1C1B1A |
| `composer/background` | alias->color/systemBackground = alias->color/white = #FFFFFF | #000000 (via color/systemBackground Dark) |
| `composer/border` | alias->color/separator = alias->color/warmgray/300 = #C7C3C0 | #484644 (via color/separator Dark) |
| `tab-bar/background` | alias->color/systemBackground = alias->color/white = #FFFFFF | #000000 (via color/systemBackground Dark) |
| `nav-bar/background` | alias->color/systemBackground = alias->color/white = #FFFFFF | #000000 (via color/systemBackground Dark) |
| `card/background` | alias->color/secondaryGroupedBackground = alias->color/white = #FFFFFF | #1C1B1A (via color/secondaryGroupedBackground Dark) |
| `sheet/background` | alias->color/systemBackground = alias->color/white = #FFFFFF | #000000 (via color/systemBackground Dark) |
| `alert/background` | alias->color/systemBackground = alias->color/white = #FFFFFF | #000000 (via color/systemBackground Dark) |
| `switch/on/background` | alias->color/success = alias->color/system/green = #34C759 | #30D158 (via color/success Dark) |
| `badge/background` | alias->color/tint = alias->color/terracotta/500 = #C8552F | #D96F47 (via color/tint Dark) |
| `search/background` | alias->color/warmgray/100 = #EDEAE7 | alias->color/warmgray/900 = #1C1B1A |

### Effect styles (shadow)

| Style | Type | Blur (radius) | Offset | Colour |
|---|---|---|---|---|
| `Shadow/Small` | Drop shadow | 8 | x 0 · y 2 | #000000 @ 8% |
| `Shadow/Medium` | Drop shadow | 16 | x 0 · y 4 | #000000 @ 12% |
| `Shadow/Large` | Drop shadow | 32 | x 0 · y 12 | #000000 @ 16% |

CSS equivalents: `0 2px 8px rgb(0 0 0 / .08)`, `0 4px 16px rgb(0 0 0 / .12)`,
`0 12px 32px rgb(0 0 0 / .16)`.

### Typography styles (variables composed — from the Typography board + bound variables)

Family for all styles: **SF Pro**. Weights below are the `font/style/*` variable each style uses
in the components/specimen.

| Style | Size | Line-height | Letter-spacing | Weight |
|---|---|---|---|---|
| Large Title | 34 | 41 | −0.4 | Bold |
| Title 1 | 28 | 34 | −0.3 | Bold |
| Title 2 | 22 | 28 | −0.2 | Bold |
| Title 3 | 20 | 25 | 0 | Semibold |
| Headline | 17 | 22 | 0 | Semibold |
| Body | 17 | 22 | 0 | Regular |
| Callout | 16 | 21 | 0 | Regular |
| Subheadline | 15 | 20 | 0 | Regular |
| Footnote | 13 | 18 | 0 | Regular |
| Caption 1 | 12 | 16 | 0 | Regular |
| Caption 2 | 11 | 13 | +0.1 | Regular |

⚠️ Specimen discrepancy (flag, do not silently pick one): the Typography board's live specimen
text nodes render slightly different line-heights — Title 1 at 36, Title 2 at 29, Title 3 at 26,
Footnote at 17, Caption 2 at 14 — while the bound variables (and the board's own "Variables /
Typography (bound)" panel, node `9:612`) say 34 / 28 / 25 / 18 / 13. The variables are what the
22 components are bound to, so this mapping treats the **variable values as canonical**.

### Layout & Accessibility foundation rules (board `1:386`, verbatim substance)

- 8pt grid: "All spacing is a multiple of 8 (2/4 only for fine detail): 8 · 16 · 24 · 32 · 40 · 48."
- Margins: 16pt on compact width, 20pt for large-title screens. Safe areas always respected.
- Touch targets: minimum 44 × 44pt for every interactive element (replaces the old 32pt small button).
- Corner radius: continuous corners — 8 small, 12 medium, 16 cards, 20 sheets, 28 large cards, 44/full pill.
- Dynamic Type: layout must survive AX5; stack, don't shrink text below the scale.
- Contrast & modes: design in Light and Dark from the start; check Increased Contrast; never colour alone.
- Motion: prefer Reduce Motion alternatives; sheets/pushes follow iOS timing and easing.
- Colour board rule: "Use semantic names, never raw hex, in product UI. Terracotta is the tint only."
- Typography board rule (Stoops-specific, kept in DS 3.0): "long reading text is Body 17pt by
  default and never below Footnote in running copy; captions keep their HIG sizes" — and the Colour
  board adds "Stoops keeps long text at 17pt Body (min. 14pt in compact contexts)".

## 2. Components — key specs

Common: every component text node is bound to the Typography variables (family/size/line-height);
fills, radii, padding and heights are bound to the Components / Component Color variables.
Sizes below are the symbol's frame size; colours are given as variable → resolved Light value
(Dark in §1 tables). "Body" = 17/22, "Subheadline" = 15/20, "Footnote" = 13/18, "Caption 2" = 11/13.

### Buttons (all: height `button/height` 50, min-height 44, radius `button/radius` 12, padding-x `button/padding-x` 20, padding-y 13 as drawn, label = Body Semibold, centred; symbol width 220, stretches full-width in screens)

| Variant | Fill (variable → Light) | Label colour |
|---|---|---|
| Button/Filled (`1:412`) | `button/filled/background` → #C8552F (tint) | White (#FFFFFF, `button/filled/label`) |
| Button/Filled — pressed | `button/filled/background-pressed` → #B84A2B (tintPressed) | White |
| Button/Gray (`1:414`) | `button/gray/background` → #EDEAE7 (warmgray/100) | Label #1C1B1A |
| Button/Tinted (`1:416`) | `button/tinted/background` → #FBEEE8 (terracotta/050) | Tint #C8552F (`button/tinted/label`) |
| Button/Plain (`1:418`) | none (transparent) | Tint #C8552F |
| Button/Destructive (`1:420`) | `button/destructive/background` → #FF3B30 | White |
| Button/Filled — Disabled (`1:422`) | `button/gray/background` → #EDEAE7 | White as drawn ⚠️ (white on #EDEAE7 — see conflicts) |

### NavigationBar / Large Title (`1:425`) — 390 × 96
- Fill `nav-bar/background` → systemBackground #FFFFFF.
- Eyebrow/location line at top 12, left 16: Subheadline Regular, tertiaryLabel #797674 ("Lisbon · within 5 km").
- Large Title at top 44, left 16: Large Title Bold 34/41, letter-spacing −0.4, label #1C1B1A.

### TabBar (`1:428`) — 390 × 83 (49pt bar + home-indicator area)
- Fill `tab-bar/background` → systemBackground #FFFFFF; anchored to the bottom of the screen,
  home indicator bar (134 × 5, label colour, radius 3) centred at top 70.
- 5 tabs (Home, Saved, Sell, Messages, Profile), each 72 wide × 56 high starting at top 6,
  x = 8 / 84 / 160 / 236 / 312; icon placeholder 24 × 24 at top 6, label Caption 2 (11/13) at top 34.
- Selected tab: pill fill terracotta/050 #FBEEE8, radius 16; icon + label tint #C8552F, label Semibold.
- Unselected: icon + label tertiaryLabel #797674, label Regular.

### SearchField (`1:445`) — 358 × 44
- Fill `search/background` → #EDEAE7 (warmgray/100); radius `text-field/radius` 12.
- Search icon 18 × 18 at left 10; placeholder Body Regular, placeholderText #797674, at left 36.

### ListingCard (`1:449`) — `listing-card/width` 175 × 248, radius `card/radius` 16
- Fill `card/background` → secondaryGroupedBackground #FFFFFF.
- Photo area 175 × 150 (`listing-card/photo-height`), top, radius 16, placeholder fill #EDEAE7.
- Save button: 32 × 32 white circle (radius 16) at top 12, right 12.
- Price at left 12, top 162: Body Semibold, label. Title at top 186: Subheadline Regular, label, width 150.
- Meta at top 208: Footnote Regular, tertiaryLabel ("Estrela · 1.2 km").

### ListCell (`1:455`) — 358 × `list-cell/height` 56
- Fill systemBackground white (as drawn). Avatar `avatar/size` 40 × 40, radius 20, fill terracotta/100 #F7E3D9, at left 0, top 8.
- Title at left 52, top 8: Body Regular, label. Subtitle at top 30: Subheadline Regular, tertiaryLabel.
- Time at right (left 310), top 8: Subheadline, tertiaryLabel. Unread badge: 20 × 20 tint circle
  (`badge/background`) at left 330, top 30.

### TextField (`1:463`) — 358 × `text-field/height` 56, radius `text-field/radius` 12
- Fill systemBackground white; 1px border separator #C7C3C0.
- Floating label at left 15, top 5: Footnote Regular, tertiaryLabel/placeholder #797674.
- Value at left 15, top 25: Body Regular, label.

### Switch / On (`1:466`) — `switch/width` 60 × `switch/height` 36, radius 18 (pill)
- Fill `switch/on/background` → success #34C759. Knob: 32 × 32 white circle at left 26 (on), top 2.
  ⚠️ Not the iOS-standard 51 × 31 switch — DS 3.0 draws 60 × 36 (see conflicts).

### SegmentedControl (`1:468`) — 358 × `segmented/height` 36, radius `segmented/radius` 10
- Track fill #EDEAE7 (warmgray/100, as drawn — no dedicated Component Color variable).
- Selected segment: white fill, radius 8, inset 3 (height 30); label Subheadline Semibold, label colour.
- Unselected label: Subheadline Regular, secondaryLabel #484644.

### Chip / Selected (`1:472`) & Chip / Unselected (`1:474`) — 120 × `chip/height` 36, radius `chip/radius` 18 (pill)
- Selected: fill `chip/selected/background` → tint #C8552F; label Subheadline Semibold, white, left 16.
- Unselected: fill `chip/unselected/background` → #EDEAE7; label Subheadline Regular, label #1C1B1A, left 18.

### Sheet / Make an Offer (`1:477`) — 390 × 360, top radius `sheet/radius` 20
- Fill `sheet/background` → systemBackground #FFFFFF. Grabber 36 × 5, separator #C7C3C0, radius 3, at top 8, centred.
- Title at left 16, top 28: Title 3 Semibold (20/25), label. Sub-line at top 60: Body Regular, secondaryLabel.
- Option rows 358 × 52 at left 16, radius 12, spaced 12 apart (tops 96 / 160 / 224): selected option
  fill terracotta/050 #FBEEE8 with Body Semibold label; unselected fill #F7F5F2
  (secondarySystemBackground) with Body Regular label; labels inset left 16.
- CTA at top 292: Button/Filled pattern, 358 × 50, radius 12, tint fill, white Body Semibold label.

### Alert (`1:489`) — 270 × 150, radius `alert/radius` 14
- Fill `alert/background` → systemBackground #FFFFFF.
- Title centred, top 16, width 238: Body Semibold, label. Message centred, top 44: Footnote Regular,
  secondaryLabel #484644. ⚠️ Message is running text at 13pt — see conflicts.
- Action at top 104: Body Semibold, destructive #FF3B30 ("Delete").

### Composer / Boxie (`1:494`) — 358 × `composer/height` 52, radius `composer/radius` 26 (pill)
- Fill `composer/background` → systemBackground #FFFFFF; 1px border `composer/border` → separator #C7C3C0.
- Placeholder at left 19: Body Regular, placeholderText #797674 ("Ask Boxie anything").
- Send button: 32 × 32 tint circle (radius 16) at right (left 313), top 9. (In the current app the
  composer also carries a "+" attach button at the left — DS 3.0 draws send only; see gaps.)

### ChatBubble / Boxie (`1:497`) — 280 × 64 as drawn (hugs content), radius `bubble/radius` 18, padding `bubble/padding` 12
- Fill `bubble/other/background` → #EDEAE7 (warmgray/100); text Subheadline Regular 15/20, label #1C1B1A,
  inset 12 (text width 256 in the symbol).

### ChatBubble / Mine (`1:499`) — 240 × 48 as drawn, radius 18, padding 12
- Fill `bubble/mine/background` → tint #C8552F; text Subheadline Regular, white.

### Boxie / Typing (`1:501`) — 72 × 36, radius 18
- Fill `bubble/other/background` #EDEAE7; three 8 × 8 dots, tertiaryLabel #797674, at left 16 / 32 / 48, top 14.

## 3. Replica / Example screens — composition notes

All screens are 390 × 844. Page background is systemBackground (#FFFFFF Light). Content column is
x 16 → 374 (358 wide) unless full-bleed (TabBar, Sheet).

### Replica / Home (`3:7`, Replica — B · Descobrir) — also Examples / Home (`1:505`)
- Status bar drawn at top (time 9:41, Subheadline Semibold). Wordmark row at top 54: "STOOP."
  (Subheadline Bold, label) left; location "Arroios, Lisboa" (Subheadline Regular, secondaryLabel)
  right, with a 36 × 36 avatar at top 46, right 16.
- Headline in two lines at top 96 and 138 (Large Title Bold 34/44 as drawn): line 1 label colour,
  line 2 ("near you.") tint #C8552F.
- Composer (Boxie) full column width at top 190 — 8 below the headline block.
- Mosaic (Replica only; the Example screen uses ListingCards instead): tiles 114 wide × 150 high,
  radius 16, columns at x 16 / 138 / 260 (gap 8), rows at top 262 / 428 / 594 (gap 16). Tile fills
  are the **old app tile palette as raw hex** (#BCD0E3, #EED3BB, #C8CCB2, #EBC6BA, #BFE0D6,
  #EBDDCB, #5F6B4C, #E2A35E, #DDE6B0) — DS 3.0 defines **no tile variables** (see gaps). Price label
  inside each tile, bottom-left inset 8: Subheadline Semibold, label colour.
- A "See all" tile row starts at top 760 and runs **under** the TabBar — content scrolls beneath it.
- TabBar instance anchored at top 761 (height 83, flush bottom), fill systemBackground.
- Examples / Home variant: NavigationBar / Large Title (96) at top, Composer at top 110 (x 16),
  ListingCards 2-up at x 16 / 199 (gap 8), rows top 180 / 444 (gap 16), TabBar at bottom (top 761).

### Replica / Chat Thread (`4:152`, Replica — D · Mensagens & Boxie)
- **No TabBar in the thread.** Header at top 48: avatar 40 × 40 at left 16; name at left 64
  (Headline Semibold 17/22, label); presence line below ("Online", Subheadline Regular, success
  green #34C759 as drawn).
- Item card at top 104: 358 × 72, fill secondarySystemBackground #F7F5F2, radius 16; inside,
  title line (Subheadline Semibold, label) and action line "Make an offer · Reserve now"
  (Subheadline Semibold, tint) inset 16.
- Bubbles start top 196, left 16 (Boxie, width 300 as drawn) / right-aligned (Mine, left 134,
  width 240); vertical gaps ≈ 16 between blocks (196 → 286 → 350 → 440).
- Pickup chips row at top 510: Chip instances 120 × 36, gap 12 (x 16 / 148 / 254 as drawn, the
  third narrower by content). Confirm = Button/Filled full width at top 566.
- Composer at top 760 (52 high → bottom edge 812, i.e. 32 above the screen bottom / home-indicator
  zone) — the thread's bottom treatment is composer-only, floating over the white background,
  no tab bar and no extra safe-area panel drawn.

### Replica / Login (`4:2`, Replica — A · Conta)
- No TabBar. Wordmark at top 54 (Subheadline Bold). Large Title ("Welcome back", 34/44 Bold) at top 110.
- Body intro at top 158: Body Regular 17/22, secondaryLabel #484644, width 358.
- TextFields at top 230 and 302 (56 high → 16 gap), full column width.
- Button/Filled ("Log in") at top 386 (28 below the last field); Button/Plain ("Forgot password?")
  at top 448 (12 below). Body line "New to Stoops?" at top 540; Button/Gray ("Create account") at top 576.
- The same skeleton (wordmark 54 → title 110 → body 158 → fields from 230, 16 gaps → filled button)
  repeats across Create Account / Forgot / New Password / Location / Welcome on Replica — A.

## 4. Mapping table — DS 3.0 → current app tokens → new value

Current tokens are the `@theme` block in `src/app/globals.css` (read 2026-12-12). The app today is
**Light-only** and has **no spacing/radius tokens** in `@theme`; DS 3.0 values for those are listed
as "new token" rows. Dark values are in §1 — adopting them means adding a dark-mode layer the app
does not currently have (decision for Lucas, not assumed here).

| DS 3.0 variable | Current app token | Current value | New value (Light) |
|---|---|---|---|
| `color/label` | `--color-ink` | #2A211B | **#1C1B1A** |
| `color/secondaryLabel` | `--color-ink-secondary` | #6F6359 | **#484644** |
| `color/tertiaryLabel` | `--color-ink-tertiary` | #8E8074 | **#797674** |
| `color/placeholderText` | `--color-ink-disabled` (nearest) | #A89B8E | **#797674** (same as tertiaryLabel) |
| `color/tint` | `--color-accent` | #C4552E | **#C8552F** ⚠️ close but different hex |
| `color/tintPressed` | — (none) | — | new: #B84A2B |
| `color/terracotta/050` | `--color-accent-soft` (nearest, used as tinted bg) | #F6E3DC | **#FBEEE8** |
| `color/terracotta/100` | — (tinted surfaces) | — | new: #F7E3D9 |
| `color/systemBackground` | `--color-page` | #FFFFFF | #FFFFFF (unchanged) |
| `color/systemBackground` | `--color-raised` | #FFFFFF | #FFFFFF (unchanged) |
| `color/secondarySystemBackground` | `--color-surface` | #F6F3EF | **#F7F5F2** |
| `color/groupedBackground` | — (grouped screens bg) | — | new: #F7F5F2 |
| `color/secondaryGroupedBackground` | — (card bg; app uses `--color-raised`) | #FFFFFF | #FFFFFF (unchanged value, new semantic name) |
| `color/separator` | `--color-line` | #E6DED3 | **#C7C3C0** (visibly darker) |
| `color/separator` | `--color-line-subtle` | #ECE6DE | **#C7C3C0** (DS has one separator, not two) |
| `color/separator` | `--color-line-focus` | #E8E5E2 | **#C7C3C0** |
| `color/success` | `--color-success` | #4F6B2E | **#34C759** ⚠️ olive → Apple system green |
| `color/warning` | — (none) | — | new: #FF9500 |
| `color/destructive` | — (none; destructive actions reuse accent) | — | new: #FF3B30 |
| `color/link` | — (none) | — | new: #007AFF |
| (on tint/filled/destructive) | `--color-on-ink` | #FFFFFF | #FFFFFF (unchanged) |
| `color/systemBackground` | `--color-info-bg` | #E3ECF5 | no DS 3.0 equivalent — keep or drop (gap) |
| `color/success` bg use | `--color-success-bg` | #E9EFCB | no DS 3.0 equivalent — keep or drop (gap) |
| `color/tint` (AI tag) | `--color-tag-ai` | #DDE6B0 | no DS 3.0 equivalent — keep or drop (gap) |
| tile palette (no DS variables) | `--color-tile-sky` … `--color-tile-butter` (10 tokens) | #BCD0E3 / #EED3BB / #EBC6BA / #C8CCB2 / #BFE0D6 / #EBDDCB / #5F6B4C / #E2A35E / #DDE6B0 / #F1E3B6 | **keep as-is** — Replica mosaic reuses these exact hexes; DS 3.0 defines no tile tokens |
| `font/family` = SF Pro | `--font-sans` | DM Sans (`var(--font-dm-sans)`) | **SF Pro stack** ⚠️ see conflicts (web licensing) |
| Typography scale (§1) | (no type tokens in @theme; sizes are per-component Tailwind classes) | — | new tokens: large-title 34/41/−0.4 · title-1 28/34/−0.3 · title-2 22/28/−0.2 · title-3 20/25 · headline 17/22 semibold · body 17/22 · callout 16/21 · subheadline 15/20 · footnote 13/18 · caption-1 12/16 · caption-2 11/13/+0.1 |
| `space/*` 2/4/8/12/16/20/24/32/40/48/64 | (no spacing tokens in @theme) | — | new tokens, same values |
| `radius/8,12,16,20,28,44,999` | (no radius tokens in @theme) | — | new tokens, same values |
| Components numbers (§1) | (component sizes are per-component classes today) | — | new tokens: button h50/min44/px20/r12/gap8 · card r16 · listing-card 175×150 photo · tab-bar h83 · nav-bar h96 · composer h52/r26 · text-field h56/r12 · chip h36/r18 · switch 60×36 · segmented h36/r10 · sheet r20 · alert r14 · bubble r18/pad12 · list-cell h56 · avatar 40 |
| Shadows (§1) | (no shadow tokens in @theme) | — | new: small `0 2px 8px rgb(0 0 0/.08)` · medium `0 4px 16px rgb(0 0 0/.12)` · large `0 12px 32px rgb(0 0 0/.16)` |
| Component Color (§1) | (component fills reference the colour tokens above) | — | per-component aliases as listed in §1 |

Legacy aliases in globals.css (`--color-brand-*`, `--color-ink-muted`) have no DS 3.0 counterpart;
if the palette above is adopted they should be re-pointed (brand-700 → label #1C1B1A, brand-50 →
#F7F5F2, ink-muted → secondaryLabel #484644) or removed with their usages.

## 5. Conflicts with the app's standing rules — flagged, NOT silently adopted

Standing rules: spacing snapped to multiples of 8 (multiples of 2 for fine detail);
minimum 14px for long reading text (titles/captions excluded); Figma 1:1 otherwise.

1. **`space/12` and `space/20` contradict DS 3.0's own 8pt foundation text.** The foundation board
   declares multiples of 8 (2/4 fine detail) and lists 8·16·24·32·40·48, yet the Spacing collection
   contains 12 and 20, and real components use them: colour/type grids gap 12, button padding-x 20,
   bubble padding 12, sheet option gaps 12, margins "20pt for large-title screens". Adopting DS 3.0
   1:1 means accepting 12/20 as sanctioned exceptions (they are multiples of 4); the alternative is
   rounding (12→8/16, 20→16/24), which breaks 1:1. **Decision needed.**
2. **Non-multiple-of-8 component numbers** (fine-detail territory, mostly defensible as 2/4-multiples
   or HIG standards): button height 50 and padding-y 13 as drawn (13 is odd — not even a multiple
   of 2); TextField inner offsets 15px left / 5px top; chip height 36; segmented height 36 and
   radius 10; alert radius 14; composer radius 26; switch 60 × 36; tab-bar height 83; nav-bar 96
   (multiple of 8 ✓); list-cell 56 ✓; text-field 56 ✓. These are HIG-native sizes; flagging per the
   rule, not blocking.
3. **Alert message at Footnote 13pt is long-reading text below the 14px minimum.** The Alert body
   ("This removes the listing for everyone. This cannot be undone.") is running copy at 13/18.
   The app's rule (and DS 3.0's own note: min 14pt in compact contexts) says bump to ≥14 — the app
   already bumped five similar notes to 14px in Dec 2026. 1:1 adoption would regress that.
4. **Chat bubble text is Subheadline 15/20** — passes the 14px rule (≥14) but is a change from the
   app's current 14px chat text; fine per rules, noted so it isn't a surprise.
5. **Footnote/Caption sizes (13/12/11)** are used in DS 3.0 only for labels, metadata, tab labels,
   field labels and timestamps — titles/captions/metadata are excluded from the 14px rule, so these
   are compliant **as long as** they are never used for running copy (see #3 for the one violation).
6. **SF Pro on the web.** `--font-sans` is currently DM Sans. SF Pro is not licensed for embedding
   on websites; the practical web equivalent is the system stack
   (`-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, …`), which renders real SF on
   Apple devices (Lucas's Mac/iPhone) and a system sans elsewhere. Adopting the *name* "SF Pro"
   in tokens is fine; shipping the font files would not be.
7. **Button/Filled — Disabled as drawn is white text on #EDEAE7** (gray background with the Filled
   variant's white label left in place) — ~1.2:1 contrast, fails WCAG. Almost certainly a drawing
   slip in the DS; the app should use tertiaryLabel/secondaryLabel text for the disabled state
   instead. Flagged rather than copied.
8. **Tint hex changes**: app accent #C4552E → DS tint #C8552F. One-digit difference, easy to miss;
   every terracotta surface shifts slightly. Also app success olive #4F6B2E → Apple green #34C759
   (used for "Online" presence and Switch-on) — a visible identity change, Lucas's call.
9. **Dark mode**: DS 3.0 ships full Light/Dark values (§1); the app is Light-only today. This
   mapping lists Dark values for completeness but does **not** assume dark mode is adopted.
10. **Typography specimen vs variables line-height mismatch** — see §1 note (Title 1 36 vs 34, etc.).
    This mapping follows the variables.

## 6. Gaps — what DS 3.0 does not cover

- **Tile palette**: no variables; Replica mosaic reuses the current app's tile hexes as raw fills.
  Keep the app's `--color-tile-*` tokens.
- **`--color-info-bg`, `--color-success-bg`, `--color-tag-ai`**: no DS 3.0 equivalents found.
- **Composer attach ("+") button**: the app's composer has one; DS 3.0's Composer draws only the
  send button. No DS spec for the attach affordance.
- **Switch / Off** state: only "Switch / On" exists as a symbol/variable set (off presumably
  track = warmgray/100 with the knob left — not specified in the file).
- **Mosaic vs ListingCard on Home**: the Replica Home uses mosaic tiles; the Examples Home uses
  ListingCards. DS 3.0 does not say which is canonical for the adapted UI.
- Foundation boards' printed colour list shows 12 semantic colours; the `Color` collection has 15
  (it adds `placeholderText`, `secondaryGroupedBackground`, `tintPressed`). The collection is
  authoritative; the board is a subset.
