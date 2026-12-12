import { LISTINGS, type Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import { conditionLabel, type Lang } from "@/lib/i18n";

/**
 * Boxie, phase 1 — data-driven replies, no backend, no model yet.
 *
 * Rules (from boxie-agente-desenho-v1.md):
 * - Boxie only answers from the listing's own data. It never invents
 *   availability, price, dimensions or pickup times.
 * - The seller's minimum price (`minPriceCents`) is NEVER shown to
 *   buyers. It only decides whether Boxie may counter an offer, and
 *   the counter is the midpoint between the offer and the asking price.
 * - Anything with no answer in the data is passed to the seller
 *   (`action: "escalate"` in the text — the reply says so in plain
 *   words; the chat page keeps the seller in the loop).
 * - Understands English and Portuguese input. Replies follow the
 *   user's language setting (`lang`, default English, the Figma
 *   language). Listing data (title, seller, location, condition,
 *   description) is never translated.
 */

export type BoxieAction = "none" | "sell" | "pickup" | "escalate" | "offer";

export interface BoxieReply {
  text: string;
  action: BoxieAction;
}

function reply(text: string, action: BoxieAction = "none"): BoxieReply {
  return { text, action };
}

function has(text: string, re: RegExp): boolean {
  return re.test(text);
}

/** First € amount in the text, e.g. "€70", "70 euros", "70". */
function parseEuros(text: string): number | null {
  const m = text.match(/€\s*(\d+)|(\d+)\s*(?:euros?|eur)\b/i);
  if (!m) return null;
  return Number(m[1] ?? m[2]);
}

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}

/** Distinctive title words (length > 3) used to resolve "the TONSTAD desk". */
export function findListing(text: string): Listing | undefined {
  const t = text.toLowerCase();
  let best: Listing | undefined;
  let bestScore = 0;
  for (const listing of LISTINGS) {
    const words = listing.title
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const score = words.filter((w) => t.includes(w)).length;
    if (score > bestScore) {
      bestScore = score;
      best = listing;
    }
  }
  return bestScore > 0 ? best : undefined;
}

export function isOffer(text: string): boolean {
  return has(
    text,
    /offer|oferta|proposta|proponho|aceit|accept|pay|pago|bid|negotiat|negoci|desconto|€|euros?|vou dar|faço por|dou-te|levas por/i,
  );
}

export function isListingQuestion(text: string): boolean {
  return has(
    text,
    /available|dispon[ií]vel|ainda tem|j[aá] vendeu|price|valor|how much|quanto|pre[cç]o|cost|custa|dimension|dimens|measure|size|medida|tamanho|how big|width|height|depth|largura|altura|profundidade|comprimento|quanto mede|condition|estado|conserva|defeito|material|marca|brand|pesa|peso|weight|pick ?up|collect|levantamento|levantar|recolha|recolher|buscar|where|onde|location|localiza|zona|bairro|seller|vendedor|rating|review|deliver|delivery|transport|entrega|transporte|envio/i,
  );
}

/**
 * Answer about ONE listing, from that listing's data only.
 * Used in /mensagens/[id] (the listing is the conversation's item)
 * and in /boxie when the user names a specific item.
 */
export function replyForListing(
  text: string,
  listing: Listing,
  lang: Lang = "en",
): BoxieReply {
  // Pick the English or Portuguese template. Listing data is
  // interpolated into both, unchanged.
  const L = (en: string, pt: string) => (lang === "pt" ? pt : en);
  const t = text.toLowerCase();
  const asking = listing.priceCents / 100;
  const min =
    listing.minPriceCents != null
      ? listing.minPriceCents / 100
      : null;

  // 1. Offer / negotiation — checked first, so "Aceitas €70?" is not
  //    mistaken for a price question. Every return here carries
  //    action "offer": the demo thread negotiates with these texts,
  //    but the real chat never counters or accepts in words — it
  //    notifies the seller instead (Lucas, 2026-12-11), because the
  //    structured offer sheet is the negotiation path there.
  const bareAmount = /^\s*€?\s*\d+\s*$/.test(text);
  if (isOffer(t) || bareAmount) {
    const offer = parseEuros(text) ?? (bareAmount ? Number(text.replace(/\D/g, "")) : null);
    if (offer == null) {
      return reply(
        L(
          `How much are you offering? The ${listing.title} is listed at ${formatPrice(listing.priceCents)}.`,
          `Quanto queres oferecer? ${listing.title} está anunciado a ${formatPrice(listing.priceCents)}.`,
        ),
        "offer",
      );
    }
    if (offer >= asking) {
      return reply(
        L(
          `€${offer} works — that's the asking price. I can reserve it for you at €${offer}. Want to pick a pickup time?`,
          `€${offer} serve — é o preço pedido. Posso reservá-lo para ti por €${offer}. Queres escolher uma hora de levantamento?`,
        ),
        "offer",
      );
    }
    if (min == null) {
      return reply(
        L(
          `€${offer} is below the asking price of ${formatPrice(listing.priceCents)}. I'll pass your offer to ${listing.seller} and they'll reply here.`,
          `€${offer} está abaixo do preço pedido de ${formatPrice(listing.priceCents)}. Vou passar a tua oferta a ${listing.seller}, que responde aqui.`,
        ),
        "offer",
      );
    }
    if (offer < min) {
      return reply(
        L(
          `€${offer} is below what ${listing.seller} can accept for this one. The asking price is ${formatPrice(listing.priceCents)} — I'll pass your offer to them in case they want to decide themselves.`,
          `€${offer} está abaixo do que ${listing.seller} aceita por este artigo. O preço pedido é ${formatPrice(listing.priceCents)} — vou passar-lhe a tua oferta, caso queira decidir.`,
        ),
        "offer",
      );
    }
    // offer >= min and < asking: counter at the midpoint, never
    // revealing the minimum.
    const counter = Math.max(
      offer + 5,
      Math.min(asking - 5, roundTo5((offer + asking) / 2)),
    );
    return reply(
      L(
        `€${offer} is a bit below the asking price. I can offer €${counter} — does that work for you?`,
        `€${offer} está um pouco abaixo do preço pedido. Posso oferecer €${counter} — serve-te?`,
      ),
      "offer",
    );
  }

  // 2. Availability — synonyms included (Lucas, 2026-12-11: the
  //    AI must understand synonyms, e.g. "já vendeu?" or "ainda
  //    tem?" are availability too, like "valor" is price below).
  if (
    has(
      t,
      /available|dispon[ií]vel|still there|ainda est[aá]|ainda tem|j[aá] vendeu|foi vendido|\bsold\b|in stock|em stock|à venda|for sale/i,
    )
  ) {
    if (listing.status === "Collected") {
      return reply(
        L(
          `This one was already collected — it's no longer available.`,
          `Este artigo já foi levantado — já não está disponível.`,
        ),
      );
    }
    if (listing.status === "Available") {
      return reply(L(`Yes — it's still available.`, `Sim — ainda está disponível.`));
    }
    if (listing.status === "Reserved") {
      return reply(
        L(
          `It's reserved at the moment. I can let you know if it becomes available again.`,
          `Está reservado neste momento. Posso avisar-te se voltar a ficar disponível.`,
        ),
      );
    }
    return reply(L(`Yes — it's available again.`, `Sim — está disponível outra vez.`));
  }

  // 3. Dimensions
  if (
    has(
      t,
      /dimension|dimens|measure|size|medida|tamanho|how big|width|height|depth|largura|altura|profundidade|comprimento|quanto mede|how (wide|tall|deep|long)|\bcm\b/i,
    )
  ) {
    if (listing.dimensions) {
      return reply(
        L(`It's ${listing.dimensions}.`, `Tem ${listing.dimensions}.`),
      );
    }
    return reply(
      L(
        `I don't know the dimensions — I'll notify ${listing.seller} and they'll reply here.`,
        `Não sei as dimensões — vou notificar ${listing.seller}, que responde aqui.`,
      ),
      "escalate",
    );
  }

  // 3b. Material / brand / weight — listing data too (Lucas,
  //     2026-12-11: a question about the listing's data gets an
  //     automatic answer). Checked before price, so "Quanto
  //     pesa?" is a weight question, not a price one. A field the
  //     listing does not carry escalates with the don't-know
  //     reply, like dimensions above.
  if (has(t, /material|madeira|wood|made of|feito de|metal|vidro|glass|tecido|fabric|couro|leather|pl[aá]stico|plastic|m[aá]rmore|marble/i)) {
    if (listing.material) {
      return reply(
        L(`It's ${listing.material}.`, `Material: ${listing.material}.`),
      );
    }
    return reply(
      L(
        `I don't know the material — I'll notify ${listing.seller} and they'll reply here.`,
        `Não sei o material — vou notificar ${listing.seller}, que responde aqui.`,
      ),
      "escalate",
    );
  }
  if (has(t, /marca|brand|fabricante|manufacturer/i)) {
    if (listing.brand) {
      return reply(
        L(`The brand is ${listing.brand}.`, `A marca é ${listing.brand}.`),
      );
    }
    return reply(
      L(
        `I don't know the brand — I'll notify ${listing.seller} and they'll reply here.`,
        `Não sei a marca — vou notificar ${listing.seller}, que responde aqui.`,
      ),
      "escalate",
    );
  }
  if (has(t, /pesa|peso|weight|heavy|pesado|quilos|kilos|\bkg\b/i)) {
    if (listing.weightKg != null) {
      return reply(
        L(`It weighs ${listing.weightKg} kg.`, `Pesa ${listing.weightKg} kg.`),
      );
    }
    return reply(
      L(
        `I don't know the weight — I'll notify ${listing.seller} and they'll reply here.`,
        `Não sei o peso — vou notificar ${listing.seller}, que responde aqui.`,
      ),
      "escalate",
    );
  }

  // 4. Price — "valor" is price too (Lucas, 2026-12-11:
  //    synonyms, e.g. preço = valor).
  if (has(t, /price|valor|value|how much|quanto|pre[cç]o|cost|custa/i)) {
    if (listing.priceCents === 0) {
      return reply(L(`It's free.`, `É grátis.`));
    }
    return reply(
      L(
        `It's ${formatPrice(listing.priceCents)}.`,
        `Custa ${formatPrice(listing.priceCents)}.`,
      ),
    );
  }

  // 5. Condition
  if (has(t, /condition|estado|conserva|defeito|risco|mancha|estrag|wear|scratch|chip|damage|stain|marks/i)) {
    return reply(
      L(
        `It's in ${listing.condition.toLowerCase()} condition. ${listing.description}`,
        `Condição: ${conditionLabel(listing.condition, lang)}. ${listing.description}`,
      ),
    );
  }

  // 6. Pickup / location — "pickup" triggers the slot picker in the
  //    chat page, so the action is returned alongside the text.
  if (
    has(
      t,
      /pick ?up|collect|levantamento|levantar|recolha|recolher|buscar|apanhar|posso buscar|ir buscar|posso (ir|passar)|quando posso|que dias|que horas|hor[aá]rio|where can i|when (can|could) i/i,
    )
  ) {
    return reply(
      L(
        `Pickup is in ${listing.location} — ${listing.pickup ?? "times to be confirmed"}. Pick a time that works for you and I'll send it to ${listing.seller}`,
        `O levantamento é em ${listing.location} — ${listing.pickup ?? "horas a confirmar"}. Escolhe uma hora que te dê jeito e eu envio-a a ${listing.seller}`,
      ),
      "pickup",
    );
  }
  if (has(t, /where|onde|location|localiza|address|morada|area|zona|bairro|neighbourhood|neighborhood|located|onde fica|fica onde/i)) {
    return reply(
      L(
        `It's in ${listing.location}${listing.pickup ? ` — pickup ${listing.pickup}` : ""}.`,
        `Está em ${listing.location}${listing.pickup ? ` — levantamento ${listing.pickup}` : ""}.`,
      ),
    );
  }

  // 7. Seller
  if (has(t, /seller|vendedor|rating|review|avalia|confi[aá]vel|who is|quem [eé]/i)) {
    const rating =
      listing.sellerRating != null
        ? L(
            `, rated ${listing.sellerRating}/5${listing.sellerSales != null ? ` from ${listing.sellerSales} sales` : ""}`,
            `, com ${listing.sellerRating}/5${listing.sellerSales != null ? ` em ${listing.sellerSales} vendas` : ""}`,
          )
        : "";
    return reply(
      L(
        `${listing.seller} has been selling since ${listing.sellerSince}${rating}.`,
        `${listing.seller} vende desde ${listing.sellerSince}${rating}.`,
      ),
    );
  }

  // 8. Transport / delivery — no transport data in any listing yet
  //    (flow H is diagram-only), so this always escalates.
  if (has(t, /deliver|delivery|transport|entrega|transporte|envio|enviar|frete|ship|correio/i)) {
    return reply(
      L(
        `I don't know about transport for this one — I'll notify ${listing.seller} and they'll reply here.`,
        `Não sei sobre o transporte deste artigo — vou notificar ${listing.seller}, que responde aqui.`,
      ),
      "escalate",
    );
  }

  // 8b. A pure greeting or thanks is not a question about the
  //     listing — Boxie answers warmly and says what it can do,
  //     instead of the don't-know reply below (Lucas, 2026-12-11).
  //     Anchored, so "Olá, quanto custa?" still hits the price
  //     branch above.
  if (
    /^(olá|ola|oi|boas|viva|bom dia|boa tarde|boa noite|hello|hi|hey)[\s!.]*$/i.test(
      text.trim(),
    )
  ) {
    return reply(
      L(
        `Hi! Ask me anything about this item — or message ${listing.seller} directly.`,
        `Olá! Pergunta-me o que quiseres sobre este artigo — ou fala diretamente com ${listing.seller}.`,
      ),
    );
  }
  if (/^(obrigad[oa]|thanks|thank you|valeu)[\s!.]*$/i.test(text.trim())) {
    return reply(
      L(
        `You're welcome! Anything else about the item, just ask.`,
        `De nada! Se precisares de mais alguma coisa sobre o artigo, pergunta.`,
      ),
    );
  }

  // 9. Anything else: Boxie says it does not know and that it
  //    will notify the seller (Lucas, 2026-12-11) — never
  //    silence, never an invented answer.
  return reply(
    L(
      `I don't know that one — I'll notify ${listing.seller} and they'll reply here.`,
      `Não sei isso — vou notificar ${listing.seller}, que responde aqui.`,
    ),
    "escalate",
  );
}

const CATEGORY_WORDS: Array<{ re: RegExp; category: string }> = [
  { re: /desk/i, category: "Desks" },
  { re: /sideboard|storage/i, category: "Storage" },
  { re: /\bbed\b/i, category: "Beds" },
  { re: /armchair/i, category: "Armchair" },
  { re: /\btable\b/i, category: "Tables" },
  { re: /\bchair\b|pouf/i, category: "Chairs" },
  { re: /lamp|lighting/i, category: "Lighting" },
];

function searchListings(text: string): Listing[] {
  const category = CATEGORY_WORDS.find((c) => c.re.test(text))?.category;
  const max =
    /under|below|less than|at[eé]|up to|m[aá]ximo/i.test(text)
      ? parseEuros(text)
      : null;
  return LISTINGS.filter((l) => {
    if (l.status === "Reserved" || l.status === "Collected") return false;
    if (category && l.category !== category) return false;
    if (max != null && l.priceCents / 100 > max) return false;
    return true;
  }).slice(0, 3);
}

/**
 * General Boxie chat (/boxie): sell / find / give, plus answers about
 * a specific item when the user names one.
 */
export function replyForBoxie(text: string, lang: Lang = "en"): BoxieReply {
  const L = (en: string, pt: string) => (lang === "pt" ? pt : en);
  const t = text.toLowerCase();

  // Selling always wins: "I want to sell my green sideboard" is a
  // sell intent, not a question about the sideboard listing.
  if (has(t, /\bsell\b|sell my|quero vender|vender|selling/i)) {
    return reply(
      L(
        "Got it — send me a photo of the piece and I'll write the post for you: title, description, price and pickup times.",
        "Percebido — envia-me uma foto da peça e eu escrevo o anúncio por ti: título, descrição, preço e horas de levantamento.",
      ),
      "sell",
    );
  }

  // A named item + a listing question → answer from that listing.
  const listing = findListing(text);
  if (listing && isListingQuestion(t)) {
    return replyForListing(text, listing, lang);
  }

  if (
    has(
      t,
      /find|looking for|procuro|procurar|encontrar|procura|search|show me|i need|i want a|quero um|quero uma/i,
    )
  ) {
    const matches = searchListings(text);
    if (matches.length === 0) {
      return reply(
        L(
          "I couldn't find anything like that near you right now. Tell me the budget or the area and I'll keep looking.",
          "Não encontrei nada assim perto de ti neste momento. Diz-me o orçamento ou a zona e eu continuo à procura.",
        ),
      );
    }
    const lines = matches
      .map(
        (l) =>
          `${l.title} — ${formatPrice(l.priceCents)}, ${l.location}, ${l.status.toLowerCase()}`,
      )
      .join("\n");
    return reply(L(`Here's what I found near you:\n${lines}`, `Encontrei isto perto de ti:\n${lines}`));
  }

  if (has(t, /give|donate|doar|oferecer|dar/i)) {
    return reply(
      L(
        "Lovely — send me a photo and I'll find someone nearby who needs it.",
        "Ótimo — envia-me uma foto e eu encontro alguém por perto que precise dela.",
      ),
    );
  }

  return reply(
    L(
      "Got it — I'll handle the boring bits. Tell me a little more?",
      "Percebido — eu trato das partes chatas. Conta-me um pouco mais?",
    ),
  );
}
