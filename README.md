# Stoop. — Prototype

Second-hand furniture marketplace prototype, built with Next.js
(App Router), TypeScript and Tailwind CSS v4. The screens are built
1:1 from the Figma file `UI` (fileKey `QsaunIDhEukS4Ac8ru8dp6`,
node `7:1606`), using the Design System tokens from
`Stoop-Design-System-2.0`. See `DECISIONS.md` for every place Figma
was silent and what was chosen instead.

## How to run on a Mac (localhost)

Prerequisite: Node.js 20 or higher installed.

```bash
cd ~/Documents/Muse/Stoops
npm install
npm run dev
```

Then open <http://localhost:3002> in the browser.

Other commands:

```bash
npm run build   # production build (validates the project)
npm run start   # serve the production build on http://localhost:3002
npm run lint    # check the code with ESLint
```

## Routes (Figma screen → route)

- **`/`** — Home (1a/2a): "Good finds, near you." + "Ask Boxie
  anything" composer + Finds mosaic + bottom nav.
- **`/explorar`** — See all (3a): "Near you", search field, filter
  chips, results grid (`?q=`, `?categoria=`).
- **`/favoritos`** — Your picks (1b): Items / Alerts, item rows.
- **`/anuncio/[id]`** — Detail (2b/3b): hero photo, bottom sheet,
  "Make an offer" / "Ask seller" footer actions.
- **`/boxie`** — Chat with Boxie (1c/2c): welcome, picker, composer,
  typing + thinking states, canned replies.
- **`/mensagens`** — Chat list (1d) and **`/mensagens/joao`** —
  conversation (2d–5e): AI tag, day/time picker, Confirm, sending
  state, seller reply.
- **`/publicar`** — sell flow "Typing to sell" (1a–16a): Boxie chat,
  photos/camera, analysis, 5-step review (details, condition, price,
  pick-up days, pick-up times), preview and "It's live". Published
  listings are saved in the browser and appear on Home / See all /
  detail. Entry: `?entry=sell` jumps straight to the photos step;
  `?say=...` goes through the chat first.
- **`/perfil`** — minimal "You" page (no profile screen in this
  batch of Figma screens).
- Custom 404 page.

## What is included

- **Furniture-only catalogue, Lisbon** — 12 listings in
  `src/data/listings.ts` (Arroios / Estrela), prices in whole euros,
  "Free" for €0. Four photos are the real Figma photos
  (`public/listings/`); the rest are `picsum.photos` placeholders
  (internet needed for them to load).
- **Bottom nav** — Home / Picks / + (Sell) / Chats / You, with the
  terracotta active dot. Mobile-first; on desktop the content
  expands (See all grid, Detail two-column) while Home/Picks/Boxie/
  chat stay in a centred phone-width column.
- **Accessibility** — semantic HTML, visible focus, `aria-labels`,
  contrast AA where the DS allows (see DECISIONS.md for the one
  adjustment: the Detail top-bar scrim), `prefers-reduced-motion`.

## What is mock (and what is missing)

Everything is a prototype, no backend:

- No database, accounts, authentication or payments.
- Picks live only in the browser (localStorage).
- Boxie's replies and the seller's reply are canned mock text.
- The sell flow's suggested title, price range and details are mock:
  the price range (€100–€180, 6 sold nearby) comes from
  `src/data/comps.ts`; in the real product Boxie must set these values
  from searches across marketplaces (see DECISIONS.md).
- Published listings use the photos you upload (or the example
  sideboard photo when none are uploaded).
- Not built yet: login, transport, post-pickup / reputation, manage
  listings, donate, account/support, checkout. See DECISIONS.md for
  the full list.

## Next steps

1. Connect a database and API (listings, users, picks).
2. Real Boxie: photo analysis and price suggestions from marketplace
   searches, instead of the mock comps in `src/data/comps.ts`.
3. Authentication, real messaging and payments.
4. Real photo upload and listing moderation.

## Structure

```
src/
  app/
    page.tsx            # Home (1a/2a)
    explorar/page.tsx   # See all (3a)
    favoritos/page.tsx  # Picks (1b)
    anuncio/[id]/page.tsx  # Detail (2b/3b)
    boxie/page.tsx      # Boxie chat (1c/2c)
    mensagens/          # Chat list (1d) + conversation (2d–5e)
    publicar/page.tsx   # "Typing to sell" flow (Boxie sell flow)
    perfil/page.tsx     # minimal "You" page
    not-found.tsx
    layout.tsx          # DM Sans, BottomNav
    globals.css         # Figma UI tokens
  components/           # BottomNav, Composer, ListingCard, …
  context/              # Picks (React Context + localStorage)
  data/listings.ts      # furniture listings
  lib/                  # formatting and user listings
public/listings/        # real Figma photos (4)
DECISIONS.md            # every Figma-silent decision, recorded
```
