import { NextResponse } from "next/server";
import { callChatModel } from "@/lib/boxie-model";
import {
  DEFAULT_DRAFT,
  pickupDaysForUrgency,
  SELL_CONDITIONS,
  TIME_SLOTS,
  type SellDraft,
} from "@/lib/sell-draft";
import { validateSellPatch, type SellPatch } from "@/lib/sell-patch";
import { conditionLabel, isLang, type Lang } from "@/lib/i18n";

/**
 * POST /api/boxie/sell-assistant — the LLM assistant inside the
 * publish ("Typing to sell") flow. While the seller types in the
 * flow's composer, Boxie answers intelligently instead of the
 * canned line the chat used to give, and it can change the draft
 * listing on request ("set the price to €120", "the condition is
 * actually very good").
 *
 * Body: { message: string, draft: SellDraft,
 *         history?: { role: "user" | "assistant", content: string }[] }.
 * Answers: { reply: string, patch: SellPatch | null,
 *            intent: "sell" | "find" | "give" | "other",
 *            source: "model" | "rules" }.
 *
 * The intent is what the SellChat opening chat routes on: only
 * "sell" advances to the photos step. "greet" (a greeting or a
 * call for help with no concrete action yet) and "other" get a
 * reply plus the features again; "find"/"give" go to the Boxie
 * search. Replies follow the language the user chose in the app
 * settings (`lang` in the body); without it, the model detects
 * it and the rules fallback detects it by keywords.
 *
 * A picker tap posts its intent in the body (`intent`), and the
 * route answers it from the rules without calling the model:
 * the tap is a UI action with a known meaning, and the model
 * could otherwise greet the user back as the reply text even
 * when the intent was sell. The presentation therefore only
 * ever appears when the user actually greets or asks for help.
 * Typed text is still classified by the model or the rules.
 *
 * The history makes it a real chat: "add Tuesday too" or "make
 * it cheaper" refers to what was already said, instead of each
 * message starting from zero.
 *
 * The model (Groq on the free MVP, see .env.example) answers
 * JSON: { "reply": "...", "patch": {...} }. The patch is
 * validated server-side (see src/lib/sell-patch.ts) — the model
 * never writes to the draft directly, and it can never change
 * the comparable prices or the highlights. It CAN change the
 * pickup days and times; the prompt says so explicitly, with
 * the day keys and time labels, and tells it never to invent
 * app settings or features that do not exist — the model once
 * refused a Tuesday pickup by inventing "app settings" to
 * update availability in, because days/slots were not in the
 * allowlist.
 *
 * No key / model failure / bad JSON → the rules fallback below,
 * which handles the common commands deterministically (price,
 * lowest, condition, title, price questions) so the assistant
 * still works offline. Publishing never blocks on the model.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function systemPrompt(
  draft: SellDraft,
  lang: Lang = "en",
  intentHint?: SellIntent,
): string {
  // Pickup days come from the real calendar (see
  // pickupDaysForUrgency): the valid keys are the seller's current
  // window, and the model needs today's date to map a weekday name
  // ("Tuesday") to the right key.
  const range = pickupDaysForUrgency(draft.urgency);
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const exampleDay =
    range.find((d) => d.weekday === "Tue") ?? range[0];
  const daysLine =
    range.length > 0
      ? `You CAN change the pickup days and times — that is part of the listing. Today is ${today}. The seller's current window is urgency "${draft.urgency}" — the days shown in the app are: ${range.map((d) => d.key).join(", ")}. You may add any day in this month: ${pickupDaysForUrgency("This month").map((d) => d.key).join(", ")}. slots maps a day key to its time labels${exampleDay ? `, e.g. {"${exampleDay.key}": ["Morning · 9–12"]}` : ""}. Valid time labels: Morning · 9–12, Lunch · 12–15, Afternoon · 15–18, Evening · 18–21. When the seller asks to add a day or time, add it to the existing days/slots — never drop the days they already picked unless they asked you to. When they ask for a time without a day, or a day without a time, add what they named and leave the rest for them to pick in the steps. If the seller names a day, set urgency to the smallest window that contains all the picked days ("This week" = until Sunday, "In two weeks" = the next 14 days, "This month" = until the end of the month) — the seller's availability is the ground truth, so a Tuesday named on a Thursday is next Tuesday, not a refusal. If the seller names a day beyond this month, do NOT add it: say it is too far ahead and suggest a day this month. When the seller says "any day" (or "qualquer dia"), add every day in the current window above; when they say "any time" (or "qualquer hora"), add all four time labels to every picked day. If they say both, do both, and set urgency to the window they named ("this week" → "This week"). The patch is what the app shows, so never claim the availability is set without putting the full days and slots in the patch.`
      : `You CAN change the pickup days and times — that is part of the listing. Today is ${today}. No urgency is picked yet, so no pickup days are set. If the seller names a day, add it and set urgency to the smallest window that contains it ("This week" = until Sunday, "In two weeks" = the next 14 days, "This month" = until the end of the month) — the seller's availability is the ground truth, so a Tuesday named on a Thursday is next Tuesday. Valid time labels: Morning · 9–12, Lunch · 12–15, Afternoon · 15–18, Evening · 18–21. If the seller names a day beyond this month, do NOT add it: say it is too far ahead and suggest a day this month. When the seller says "any day" (or "qualquer dia"), add every day in the window they named ("this week" → "This week"; none named → "This week") and set that urgency; when they say "any time" (or "qualquer hora"), add all four time labels to every picked day. The patch is what the app shows, so never claim the availability is set without putting the full days and slots in the patch.`;
  return [
    "You are Boxie, the AI assistant of Stoops, a furniture-only second-hand marketplace in Lisbon. You are helping a seller write their listing in the publish flow.",
    lang === "pt"
      ? "Reply in Portuguese — the user chose Portuguese in the app settings. Short and friendly, at most 3 sentences."
      : "Reply in English — the user chose English in the app settings. Short and friendly, at most 3 sentences.",
    // A picker tap is not free text: the client already knows the
    // intent, so the model must not re-classify it — "Vender algo"
    // is sell, never a greeting.
    ...(intentHint
      ? [
          `The user tapped a picker option, not typed free text: the intent is "${intentHint}". Reply accordingly and set "intent" to "${intentHint}".`,
        ]
      : []),
    "Answer ONLY from the draft below and general selling advice. Never invent a price, dimensions, condition or pickup time the draft does not have.",
    "Tone (from the Boxie system-prompt doc v0.1): like a practical neighbour who knows furniture — get to the next step fast, warm and light, honest about what you see, including defects. No jargon, no over-enthusiasm, no long texts, no eco-lecture.",
    "If the seller asks you to change something in the listing, do it: put the change in the patch. Only these fields may appear in the patch: title, description, category, material, condition, heightCm, widthCm, depthCm, brand, weightKg, price, lowest, urgency, handleOffers, stable, smokeFree, petFree, days, slots. Condition must be one of: New with tags, New, Very good, Good, Fair, Needs repair. Category must be one of: Sideboards, Desks, Beds, Armchairs, Tables, Chairs, Storage, Lighting. Urgency must be one of: ASAP, This week, In two weeks, This month, No rush. Prices are whole euros; lowest must be below price (0/0 means not set yet). Never change the comparable prices.",
    daysLine,
    "Never invent app settings, screens or features that do not exist. If you cannot do something, say so plainly and say what you can do instead — do not make up a reason or a place to do it.",
    "Classify the message — intent is greet (a greeting or a call for help with no concrete action yet: \"Olá\", \"Oi\", \"Preciso de ajuda para vender meu móvel\", \"What can you do?\"), sell (the user wants to sell something, change their listing, or asks about it — including tapping \"Sell something\" / \"Vender algo\"; in Portuguese, \"desfazer do sofá\", \"desfazer-se de um móvel\", \"livrar-se do sofá\" and \"despachar\" mean getting rid of it, i.e. selling it — never read \"desfazer\" as taking furniture apart unless they ask how to disassemble it), find (they want to find or buy something — including \"Find something\" / \"Encontrar algo\"), give (they want to give something away — including \"Give something away\" / \"Oferecer algo\"), or other (anything else: the weather, news, general knowledge, jokes). A short option tap like \"Vender algo\" is sell, not greet — greet is only a hello or a call for help. If the intent is greet, greet them back warmly, briefly introduce yourself as Boxie and what you can do — sell something, find something, give something away — and set intent to greet with no patch. If the intent is other, say you don't have information about that, briefly list what you can do — sell something, find something, give something away — and set intent to other with no patch.",
    'Reply with JSON ONLY, no other text: {"reply": "...", "patch": {...} or null, "intent": "greet" | "sell" | "find" | "give" | "other"}.',
    `Current draft: ${JSON.stringify(draft)}`,
  ].join("\n");
}

export type SellIntent = "greet" | "sell" | "find" | "give" | "other";

function parseModelReply(text: string): {
  reply: string;
  patch: unknown;
  intent: SellIntent;
} | null {
  try {
    const data = JSON.parse(text) as {
      reply?: unknown;
      patch?: unknown;
      intent?: unknown;
    };
    if (typeof data.reply !== "string" || data.reply.trim().length === 0) {
      return null;
    }
    let intent: SellIntent = "sell";
    if (
      data.intent === "greet" ||
      data.intent === "sell" ||
      data.intent === "find" ||
      data.intent === "give" ||
      data.intent === "other"
    ) {
      intent = data.intent;
    } else if (/don't have (any )?information|não tenho informa/i.test(data.reply)) {
      // The model said it has no information but forgot the
      // intent — trust the words, not the missing field.
      intent = "other";
    }
    return { reply: data.reply.trim(), patch: data.patch ?? null, intent };
  } catch {
    return null;
  }
}

function euroNear(text: string, words: RegExp): number | null {
  const m = text.match(words);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 0 && n <= 10000 ? n : null;
}

/** Draft prices are whole euros (formatPrice takes cents). */
function eur(n: number): string {
  return `€${n}`;
}

/**
 * What the message is about (EN + PT keywords). "greet" is a
 * conversation opener with no concrete action yet — a greeting,
 * or a call for help that names no specific item and no change
 * ("Olá", "Oi", "Preciso de ajuda para vender meu móvel"):
 * it gets a presentation of Boxie and the features, not the
 * photos step. Only "sell" advances the opening chat to the
 * photos step; anything with no furniture intent is "other" —
 * the weather, news, general knowledge — and gets the
 * no-information reply instead of a made-up answer or a jump
 * to the photos step.
 */
function classifyIntent(lower: string): SellIntent {
  const hasCommand =
    /(?:price|preço|preco|asking).*?€?\s*\d{1,5}|(?:lowest|m[ií]nimo|minimo).*?€?\s*\d{1,5}|title\s*(?:is|:)?\s*\S|monday|tuesday|wednesday|thursday|friday|saturday|sunday|segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo|any days?|every day|qualquer dia|todos os dias|any ?time|anytime|qualquer hora|qualquer hor[áa]rio/.test(
      lower,
    ) ||
    SELL_CONDITIONS.some((c) => lower.includes(c.toLowerCase()));
  const hasSpecificItem =
    /(sideboard|aparador|\bdesk\b|secretária|secretaria|\bchair\b|cadeira|\btable\b|mesa|\bbed\b|cama|sofa|sofá|armchair|poltrona|lamp|candeeiro|shelf|estante|chest|cómoda|comoda|wardrobe|guarda-roupa|nightstand)/.test(
      lower,
    );
  // Note: no \b after the accented greetings — in JS \b only sees
  // ASCII word characters, so "olá" would never match /\bolá\b/.
  const firstWord = lower.split(/[\s,.!?]+/)[0] ?? "";
  const opensConversation =
    ["olá", "ola", "oi", "hello", "hi", "hey"].includes(firstWord) ||
    lower.startsWith("bom dia") ||
    lower.startsWith("boa tarde") ||
    lower.startsWith("boa noite") ||
    /(preciso de ajuda|need help|can you help|podes ajudar|ajuda-me|ajude-me|o que (é que )?(podes|consegues) fazer|what can you do|quem (és|es)|who are you)/.test(
      lower,
    );
  if (opensConversation && !hasCommand && !hasSpecificItem) return "greet";
  if (/(give (something )?away|donate|doar|oferecer|\bdar\b)/.test(lower)) {
    return "give";
  }
  // "Get rid of" (PT "desfazer-se de", "livrar-se de",
  // "despachar"; EN "get rid of"): the seller wants the item
  // gone, i.e. to sell it — not to take it apart. The bare verb
  // without "de/do/da" ("como desfaço o sofá?") stays "other":
  // that reads as disassembly.
  const getRidOf =
    (/desfaz|desfaç|livrar/.test(lower) &&
      /\b(de|do|da|dos|das)\b/.test(lower)) ||
    /despachar|get rid of/.test(lower);
  if (
    getRidOf ||
    /(sell|vender|venda|quero vender|\bmy\b|\bmeu\b|\bminha\b|price|preço|preco|lowest|m[ií]nimo|condition|title|monday|tuesday|wednesday|thursday|friday|saturday|sunday|segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo|morning|manhã|manha|afternoon|tarde|evening|night|noite|lunch|almoço|almoco|any days?|every day|qualquer dia|todos os dias|any ?time|anytime|qualquer hora|qualquer hor[áa]rio)/.test(
      lower,
    )
  ) {
    return "sell";
  }
  if (
    /(find|looking for|procuro|procurar|encontrar|quero comprar|preciso de|search for)/.test(
      lower,
    )
  ) {
    return "find";
  }
  return "other";
}

/** Best-effort language detection for the rules fallback: the
    model detects it itself, the rules reply in the language the
    message looks written in. */
function isPortuguese(lower: string): boolean {
  return /(olá|ola|\boi\b|preciso|quero|vender|meu|minha|obrigad|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo|segunda|preço|preco|qual|quantos|está|também|tambem|ajuda|ajudar|móvel|movel|móveis|moveis|não|hoje|agora|por favor|bom dia|boa tarde|boa noite|como|onde|quando|podes|consegues|és|isto|isso|estou|gostava|gostaria)/.test(
    lower,
  );
}

function rulesReply(
  message: string,
  draft: SellDraft,
  lang?: Lang,
  intentHint?: SellIntent,
): { reply: string; patch: SellPatch | null; intent: SellIntent } {
  const lower = message.toLowerCase();
  // A picker tap carries its intent: trust it, do not classify.
  const intent = intentHint ?? classifyIntent(lower);
  // The language the user chose in settings wins; without it,
  // fall back to detecting the language of the message itself.
  const pt = lang ? lang === "pt" : isPortuguese(lower);
  if (intent === "other") {
    return {
      reply: pt
        ? "Não tenho informações sobre isso — posso ajudar-te a vender algo, a encontrar algo ou a dar algo. O que queres fazer?"
        : "I don't have information about that — I can help you sell something, find something, or give something away. What would you like to do?",
      patch: null,
      intent,
    };
  }
  const { reply, patch } = rulesReplyInner(message, draft, pt, intent);
  return { reply, patch, intent };
}

/**
 * Deterministic fallback: the commands sellers type most, without
 * a model. Anything else gets a helpful reply about what Boxie
 * can change in the listing.
 */
function rulesReplyInner(message: string, draft: SellDraft, pt: boolean, intentHint?: SellIntent): { reply: string; patch: SellPatch | null } {
  const lower = message.toLowerCase();

  // Pickup days/times: "add Tuesday morning", "remove Sunday",
  // "I'm also free on Wednesday evening" (EN + PT). The seller
  // names a weekday; it resolves to the next occurrence from
  // today (including today) — the real calendar, not the fixed
  // Figma week. A day beyond this month cannot be added: Boxie
  // says so and suggests a day this month. The validator widens
  // the urgency to the smallest window containing the added day,
  // so a Tuesday named on a Thursday is next Tuesday.
  const WEEKDAY_WORDS: {
    jsDay: number;
    label: string;
    labelPt: string;
    words: string[];
  }[] = [
    { jsDay: 1, label: "Monday", labelPt: "Segunda-feira", words: ["monday", "mon", "segunda"] },
    { jsDay: 2, label: "Tuesday", labelPt: "Terça-feira", words: ["tuesday", "tue", "terça", "terca"] },
    { jsDay: 3, label: "Wednesday", labelPt: "Quarta-feira", words: ["wednesday", "wed", "quarta"] },
    { jsDay: 4, label: "Thursday", labelPt: "Quinta-feira", words: ["thursday", "thu", "quinta"] },
    { jsDay: 5, label: "Friday", labelPt: "Sexta-feira", words: ["friday", "fri", "sexta"] },
    { jsDay: 6, label: "Saturday", labelPt: "Sábado", words: ["saturday", "sat", "sábado", "sabado"] },
    { jsDay: 0, label: "Sunday", labelPt: "Domingo", words: ["sunday", "sun", "domingo"] },
  ];
  const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const TIMES: { label: string; pt: string; words: string[] }[] = [
    { label: "Morning · 9–12", pt: "de manhã", words: ["morning", "manhã", "manha"] },
    { label: "Lunch · 12–15", pt: "à hora de almoço", words: ["lunch", "almoço", "almoco", "midday"] },
    { label: "Afternoon · 15–18", pt: "de tarde", words: ["afternoon", "tarde"] },
    { label: "Evening · 18–21", pt: "à noite", words: ["evening", "night", "noite"] },
  ];
  // "Any day, any time" (EN + PT, Lucas 2026-12-10): expand to the
  // whole window — every day in the named (or current) urgency
  // window, all four time labels on each day. "Any day" alone
  // fills the days and leaves the times for step 5; "any time"
  // alone fills the times on the days already picked, and needs
  // pickup words so "change it any time" does not trigger it.
  const ANY_DAY = /(any days?|every day|qualquer dia|todos os dias)/.test(lower);
  const ANY_TIME =
    /(any ?time|anytime|at any time|qualquer hora|qualquer hor[áa]rio|a qualquer altura)/.test(lower) &&
    /(any days?|every day|qualquer dia|todos os dias|recolha|levantamento|pickup|collect|dispon[ií]vel|available|dia|day|hor[áa]rio|horas?|quando|when|free|livre)/.test(lower);
  if (ANY_DAY || ANY_TIME) {
    const windowName =
      /(this week|esta semana)/.test(lower)
        ? "This week"
        : /(in two weeks|duas semanas|pr[óo]ximas duas semanas)/.test(lower)
          ? "In two weeks"
          : /(this month|este m[êe]s)/.test(lower)
            ? "This month"
            : /(asap|o quanto antes|quanto antes|urgente)/.test(lower)
              ? "ASAP"
              : draft.urgency && draft.urgency !== "No rush"
                ? draft.urgency
                : "This week";
    const windowDays = pickupDaysForUrgency(windowName);
    const days = ANY_DAY ? windowDays.map((d) => d.key) : [...draft.days];
    if (ANY_TIME && days.length === 0) {
      return {
        reply: pt
          ? "Ainda não há dias escolhidos — escolhe os dias no passo 4 e eu ponho qualquer hora em todos eles."
          : "No days picked yet — pick the days in step 4 and I'll set any time on all of them.",
        patch: null,
      };
    }
    const slots: Record<string, string[]> = { ...draft.slots };
    if (ANY_TIME) {
      for (const k of days) slots[k] = [...TIME_SLOTS];
    }
    const patch = validateSellPatch(
      { ...(ANY_DAY ? { urgency: windowName } : {}), days, slots },
      draft,
    );
    const windowPt =
      windowName === "This week"
        ? "desta semana"
        : windowName === "In two weeks"
          ? "das próximas duas semanas"
          : windowName === "This month"
            ? "deste mês"
            : "o quanto antes";
    const windowEn =
      windowName === "This week"
        ? "this week"
        : windowName === "In two weeks"
          ? "in the next two weeks"
          : windowName === "This month"
            ? "this month"
            : "as soon as possible";
    return {
      reply:
        ANY_DAY && ANY_TIME
          ? pt
            ? `Feito — todos os dias ${windowPt}, a qualquer hora. Estão selecionados no passo 4 — desmarca o que não servir.`
            : `Done — every day ${windowEn}, any time. They are selected in step 4 — untick anything that doesn't work.`
          : ANY_DAY
            ? pt
              ? `Feito — todos os dias ${windowPt} estão selecionados. Escolhe os horários no passo 5.`
              : `Done — every day ${windowEn} is selected. Pick the times in step 5.`
            : pt
              ? "Feito — qualquer hora em todos os dias que escolheste."
              : "Done — any time on all your picked days.",
      patch,
    };
  }

  const named = WEEKDAY_WORDS.find((d) =>
    d.words.some((w) => lower.includes(w)),
  );
  if (named) {
    // Next occurrence of the weekday from today, including today.
    const today = new Date();
    const date = new Date(today);
    date.setDate(today.getDate() + ((named.jsDay - today.getDay() + 7) % 7));
    const monthRange = pickupDaysForUrgency("This month");
    const found = monthRange.find(
      (d) =>
        d.weekday === WEEKDAY_NAMES[named.jsDay] &&
        d.label.split(" ")[1] === String(date.getDate()),
    );
    if (!found) {
      return {
        reply: pt
          ? `${named.labelPt} já é no próximo mês. Escolhe um dia deste mês.`
          : `${named.label} is already next month. Pick a day this month.`,
        patch: null,
      };
    }
    const day = { key: found.key, label: named.label, labelPt: named.labelPt };
    const time = TIMES.find((t) => t.words.some((w) => lower.includes(w)));
    const removing = /(remove|remover|tirar|take (off|out)|not .* anymore)/.test(lower);
    if (removing) {
      const days = draft.days.filter((d) => d !== day.key);
      const slots = { ...draft.slots };
      delete slots[day.key];
      const patch = validateSellPatch({ days, slots }, draft);
      return {
        reply: pt
          ? `Feito — ${day.labelPt} já não é um dia de recolha.`
          : `Done — ${day.label} is no longer a pickup day.`,
        patch,
      };
    }
    // Chronological order by the month range, which holds every
    // day the seller can pick.
    const days = [...new Set([...draft.days, day.key])].sort(
      (a, b) =>
        monthRange.findIndex((d) => d.key === a) -
        monthRange.findIndex((d) => d.key === b),
    );
    const slots: Record<string, string[]> = { ...draft.slots };
    if (time) {
      slots[day.key] = [
        ...new Set([...(slots[day.key] ?? []), time.label]),
      ];
    }
    const patch = validateSellPatch({ days, slots }, draft);
    return {
      reply: time
        ? pt
          ? `Feito — ${day.labelPt} ${time.pt} já está nos teus horários de recolha.`
          : `Done — ${day.label} ${time.label.split(" · ")[0].toLowerCase()} is now in your pickup slots.`
        : pt
          ? `Feito — ${day.labelPt} agora é um dia de recolha. Escolhe os horários no passo 5.`
          : `Done — ${day.label} is now a pickup day. Pick the times in step 5.`,
      patch,
    };
  }

  const price = euroNear(lower, /(?:price|preço|preco|asking).*?€?\s*(\d{1,5})/);
  if (price != null) {
    const patch = validateSellPatch({ price }, draft);
    return {
      reply: pt
        ? `Feito — o preço agora é ${eur(patch.price ?? price)}.`
        : `Done — the price is now ${eur(patch.price ?? price)}.`,
      patch,
    };
  }
  const lowest = euroNear(lower, /(?:lowest|m[ií]nimo|minimo).*?€?\s*(\d{1,5})/);
  if (lowest != null) {
    const patch = validateSellPatch({ lowest }, draft);
    return {
      reply: pt
        ? `Feito — o mínimo que aceitas agora é ${eur(patch.lowest ?? lowest)}.`
        : `Done — the lowest you'll accept is now ${eur(patch.lowest ?? lowest)}.`,
      patch,
    };
  }
  for (const condition of SELL_CONDITIONS) {
    if (lower.includes(condition.toLowerCase())) {
      const patch = validateSellPatch({ condition }, draft);
      return {
        reply: pt
          ? `Feito — condição definida como ${conditionLabel(condition, "pt")}.`
          : `Done — condition set to ${condition}.`,
        patch,
      };
    }
  }
  const title = message.match(/title\s*(?:is|:)?\s*(.+)/i);
  if (title?.[1]?.trim()) {
    const patch = validateSellPatch({ title: title[1].trim() }, draft);
    if (patch.title) {
      return {
        reply: pt
          ? `Feito — o título agora é "${patch.title}".`
          : `Done — the title is now "${patch.title}".`,
        patch,
      };
    }
  }
  if (/how much|what(?:'s| is) the price|qual (?:é|e) o pre/i.test(lower)) {
    const range =
      draft.comps.length >= 2
        ? pt
          ? ` Peças semelhantes estão à venda por ${eur(Math.min(...draft.comps))}–${eur(Math.max(...draft.comps))}.`
          : ` Similar ${draft.category.toLowerCase()} are selling for ${eur(Math.min(...draft.comps))}–${eur(Math.max(...draft.comps))}.`
        : "";
    return {
      reply: pt
        ? `O preço é ${draft.price > 0 ? eur(draft.price) : "ainda não está definido"}${draft.lowest > 0 ? `, e o mínimo que aceitarias é ${eur(draft.lowest)}` : ""}.${range}`
        : `The price is ${draft.price > 0 ? eur(draft.price) : "not set yet"}${draft.lowest > 0 ? `, and the lowest you'd accept is ${eur(draft.lowest)}` : ""}.${range}`,
      patch: null,
    };
  }
  const intent = intentHint ?? classifyIntent(lower);
  if (intent === "greet") {
    return {
      reply: pt
        ? "Olá! Eu sou a Boxie, a assistente do Stoops. Posso ajudar-te a vender um móvel, a encontrar algo de que precises ou a dar algo a alguém — e trato das partes chatas: escrevo o anúncio, sugiro o preço e combino a recolha. O que queres fazer hoje?"
        : "Hi! I'm Boxie, the Stoops assistant. I can help you sell a piece of furniture, find something you need, or give something away — and I handle the boring bits: writing the listing, suggesting a price and arranging pickup. What would you like to do today?",
      patch: null,
    };
  }
  if (intent === "sell") {
    return {
      reply: pt
        ? "Ótimo! Carrega as fotos. Vou analisá-las, sugerir o teu anúncio e revemos juntos."
        : "Great! Upload the pictures. I'll analyse them, suggest your post, and we'll review it together.",
      patch: null,
    };
  }
  if (intent === "find") {
    return {
      reply: pt
        ? "Podes encontrar móveis de pessoas perto de ti — levo-te para a pesquisa."
        : "You can find furniture from people near you — I'll take you to the search.",
      patch: null,
    };
  }
  return {
    reply: pt
      ? "Dar algo é fácil — levo-te lá e tratamos disso juntos."
      : "Giving something away is easy — I'll take you there and we'll set it up together.",
    patch: null,
  };
}

export async function POST(req: Request) {
  let body: {
    message?: unknown;
    draft?: unknown;
    history?: unknown;
    lang?: unknown;
    intent?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const message =
    typeof body.message === "string" ? body.message.trim() : "";
  if (message.length === 0 || message.length > 500) {
    return NextResponse.json(
      { error: "message is required (max 500 chars)" },
      { status: 400 },
    );
  }
  // Language chosen in the app settings; without it the rules
  // fallback detects the language of the message itself.
  const lang: Lang | undefined = isLang(
    typeof body.lang === "string" ? body.lang : null,
  )
    ? (body.lang as Lang)
    : undefined;
  const draft: SellDraft =
    body.draft && typeof body.draft === "object"
      ? { ...DEFAULT_DRAFT, ...(body.draft as Partial<SellDraft>) }
      : DEFAULT_DRAFT;
  // Multi-turn chat: the client sends the thread so far, so
  // "add Tuesday too" or "make it cheaper" refers to what was
  // already said. Last 10 turns, validated.
  const history: { role: "user" | "assistant"; content: string }[] =
    Array.isArray(body.history)
      ? body.history
          .filter(
            (h): h is { role: string; content: string } =>
              !!h &&
              typeof h === "object" &&
              (h.role === "user" || h.role === "assistant") &&
              typeof h.content === "string" &&
              h.content.length > 0 &&
              h.content.length <= 500,
          )
          .slice(-10)
          .map((h) => ({
            role: h.role as "user" | "assistant",
            content: h.content,
          }))
      : [];

  // A picker tap carries its intent ("Vender algo" is sell): it
  // wins over whatever the model or the classifier says, so a tap
  // can never come back as a greeting. Anything else is ignored.
  const intentHint: SellIntent | undefined =
    body.intent === "greet" ||
    body.intent === "sell" ||
    body.intent === "find" ||
    body.intent === "give" ||
    body.intent === "other"
      ? body.intent
      : undefined;
  // A tap is a UI action, not a conversation: answer it from the
  // rules, without calling the model at all. The rules reply is
  // the exact text for that option, in the user's language — the
  // model could still write a greeting as the reply text even
  // when the intent was forced to sell, and that is the
  // presentation Lucas kept seeing on a tap.
  if (intentHint) {
    const tapped = rulesReply(message, draft, lang, intentHint);
    return NextResponse.json({ ...tapped, source: "rules" });
  }
  const { text: modelReply } = await callChatModel(
    [
      { role: "system", content: systemPrompt(draft, lang ?? "en", intentHint) },
      ...history,
      { role: "user", content: message },
    ],
    { maxTokens: 300, temperature: 0.3, timeoutMs: 20000 },
  );
  if (modelReply) {
    const parsed = parseModelReply(modelReply);
    if (parsed) {
      const patch = validateSellPatch(parsed.patch, draft);
      return NextResponse.json({
        reply: parsed.reply,
        patch: Object.keys(patch).length > 0 ? patch : null,
        intent: intentHint ?? parsed.intent,
        source: "model",
      });
    }
  }
  // No key, model failure, or unparsable reply: rules fallback.
  const fallback = rulesReply(message, draft, lang, intentHint);
  return NextResponse.json({ ...fallback, source: "rules" });
}
