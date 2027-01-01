import { z } from "zod";
import type { CardIndex } from "@/cards/card-index";
import { getFormat } from "@/cards/formats";
import { normalizeName } from "@/cards/names";
import { SearchCardsInput, searchCards, type SearchSort } from "@/cards/search";
import { compareToArchetype } from "@/checker/archetype-mana";
import { checkDeck, type CheckResult } from "@/checker/check";
import { cardsSeen, probAtLeast, probEachGroup } from "@/checker/odds";
import type { Card } from "@/cards/types";
import type { DataSource, QtyName } from "@/data/source";
import { goldfish } from "@/sim/goldfish";
import { synergyModelFor, synergyScore } from "@/synergy/feature-synergy";
import { coachNotes, formatStaples, partnerNotes, PlanInput, type CoachNote, type Plan } from "@/coach/coach";
import { BORROWED_RATE, borrowedDeck, LOOK_ROUNDS, LOOK_STRATEGIES, LOOK_TAG_SEARCHES, OWN_BUILD_KEEP_CARDS } from "./borrowed";
import { fitNotes } from "./fit";
import { STALE_HARD_ROUNDS, STALE_KEEP_COPIES, STALE_KEEP_CARDS, staleUnnamed } from "./stale";

/** State shared by one brew's tool calls. */
export interface ToolContext {
  index: CardIndex;
  data: DataSource;
  /** Normalized names of every card a tool has returned this session. */
  seen: Set<string>;
  submitted: SubmittedDeck | null;
  /** Brew pipeline: the engine plan, once accepted. */
  engine?: EnginePlan | null;
  /** Rules submit_engine and submit_deck enforce in code. */
  lock?: DeckLock;
  /** Harness v4: the declared plan, and how many times the coach has sent a deck back. */
  plan?: Plan | null;
  coachRounds?: number;
  /** The player's message, so the coach never questions cards they named. */
  request?: string;
  /** Harness v10: submit_deck must carry a win line whose cards are all in the deck. */
  requireWinLine?: boolean;
  /** Harness v11: exactly 60 cards in 60-card formats, and build on the shell real decks use for the requested cards (or say why not). */
  strictBrew?: boolean;
  /** The strategy most lists running the requested cards use, from played_with, when it is dominant. */
  dominantShell?: { format: string; strategy: string; lists: number; share: number } | null;
  /** Harness v12: each requested card's enablers must be in the deck in quantity, and outclassed cards get one send-back. */
  requireNeeds?: boolean;
  cardNoteRounds?: number;
  /** Harness v13: skip a rare deck's own staples in card notes; attach partner hints for the reader (not enforced). */
  cardChecksV2?: boolean;
  /** Harness v15: one note for skipped format staples in the deck's colors, and 4 copies of the cards the plan rests on. */
  spellChecks?: boolean;
  stapleRounds?: number;
  /** Harness v24: how many "needs" entries submit_deck takes. It took 6, so a request naming more than 6 cards could never be submitted. */
  needsMax?: number;
  /** Harness v25: send the deck back once over spells nobody in the format plays lately that the player didn't ask for (stale.ts). */
  staleCheck?: boolean;
  staleRounds?: number;
  /** Harness v26: the stale check runs on every submission (up to STALE_HARD_ROUNDS send-backs), and only one such card (up to 4 copies) may stay with a reason. */
  staleHard?: boolean;
  /** Harness v27: ask once about cards that work against their own deck (fit.ts). */
  fitCheck?: boolean;
  fitRounds?: number;
  /** Harness v29: ask once when a new idea was dropped into an existing deck (borrowed.ts). */
  borrowedCheck?: boolean;
  borrowedRounds?: number;
  /** Harness v30: the question is asked only about ideas no recent list plays, and a deck that then leaves the old list may keep more unplayed cards. */
  ownBuildCheck?: boolean;
  /** Set for the revision when the brew was such a deck. */
  ownBuild?: boolean;
  /** Harness v31: order search results by what the format's recent lists play, not by Commander popularity alone. */
  searchSort?: SearchSort;
  /** Harness v32: after the borrowed question, the brewer must open other decks and search by tag before it submits again. */
  lookCheck?: boolean;
  /** What it has looked at since the question; set when the question is asked. */
  looked?: { from: string; strategies: Set<string>; tags: Set<string>; rounds: number };
}

export interface EnginePlan {
  format: string;
  thesis: string;
  winCondition: string;
  targetTurn: number;
  beats: string[];
  losesTo: string[];
  cards: { name: string; qty: number; role: string }[];
}

export interface DeckLock {
  /** Cards the deck must contain, at least this many copies in the main deck. */
  cards: { name: string; minQty: number }[];
  /** Colors every card's identity must fit inside, from the request. */
  colorsAllowed?: string[] | null;
  /** Format fixed by the request or the engine stage. */
  format?: string | null;
  /** Brews only: reject decks this close to one real list (0-1). */
  maxCopyRate?: number;
  /** Brews only: engine cards must be at least this share of nonland cards (0-1). */
  minEngineShare?: number;
}

export interface SubmittedDeck {
  format: string;
  main: QtyName[];
  side: QtyName[];
  commander: QtyName[];
  label: "stock" | "tuned" | "brew";
  donor: string | null;
  warnings: string[];
  /** Harness v10: the declared line to the win, and how often its cards are all drawn by the declared turn. */
  winLine?: { card: string; does: string }[];
  winTurn?: number;
  winLineDrawnPct?: number;
  /** Harness v30: built away from the existing list it first copied. */
  ownBuild?: boolean;
  /** Harness v12: what each requested card needs, and the cards that provide it. */
  needs?: { for: string; role: string; cards: string[]; copies: number }[];
  cardNotes?: CoachNote[];
  cardNoteResponses?: { id: string; response: string }[];
  /** Harness v13: cards that real lists almost always run with a partner this deck lacks. For the reader; not enforced. */
  partnerHints?: CoachNote[];
  /** Harness v4: the plan, the coach's notes on the accepted deck, and the brewer's answers. */
  plan?: Plan | null;
  coach?: { notes: CoachNote[]; responses: { id: string; response: string }[]; rounds: number };
}

const playCache = new WeakMap<DataSource, Map<string, Map<string, number>>>();
/** How many recent lists in the format play a card, main or side. */
function playCounts(ctx: ToolContext, format: string): (card: { name: string }) => number {
  const formats = playCache.get(ctx.data) ?? playCache.set(ctx.data, new Map()).get(ctx.data)!;
  let counts = formats.get(format);
  if (!counts) {
    counts = new Map();
    for (const l of ctx.data.recentLists(format)) {
      for (const n of new Set([...l.main, ...l.side].map((c) => normalizeName(ctx.index.getCard(c.name)?.name ?? c.name)))) counts.set(n, (counts.get(n) ?? 0) + 1);
    }
    formats.set(format, counts);
  }
  const found = counts;
  return (card) => found.get(normalizeName(card.name)) ?? 0;
}

interface ToolDef<S extends z.ZodTypeAny> {
  name: string;
  description: string;
  schema: S;
  run: (input: z.infer<S>, ctx: ToolContext) => unknown;
}

const tool = <S extends z.ZodTypeAny>(def: ToolDef<S>) => def;

const Line = z.object({ qty: z.number().int().min(1).max(250), name: z.string().min(1) });

const DeckInput = z.object({
  format: z.string(),
  main: z.array(Line).min(1),
  side: z.array(Line).default([]),
  commander: z.array(Line).default([]).describe("Commander formats only."),
});

function remember(ctx: ToolContext, names: Iterable<string>) {
  for (const n of names) {
    const card = ctx.index.getCard(n);
    ctx.seen.add(normalizeName(card?.name ?? n));
  }
}

function formatKey(raw: string): string {
  const f = getFormat(raw);
  if (!f) throw new Error(`Unknown format "${raw}".`);
  return f.key;
}

const pct = (x: number) => Math.round(x * 1000) / 10;

/** v12: a build-around's enablers, as copies in the deck. One Thran Dynamo is not a plan. */
export const ENABLER_FLOOR = 6;

function checkSummary(result: CheckResult) {
  return {
    ok: result.ok,
    errors: result.errors.map((e) => e.message),
    warnings: result.warnings.map((w) => w.message),
    mana: result.mana && {
      lands: result.mana.lands,
      recommendedLands: result.mana.recommendedLands,
      averageManaValue: result.mana.averageManaValue,
      sources: result.mana.sources,
      curve: result.mana.curve,
    },
  };
}

/** Does a card fit the requested colors? Commander formats use color identity; others the front face's cost, with lands left to the mana checks. */
function fitsColors(card: Card, allowed: string[], format: string): boolean {
  if (getFormat(format)?.commander) return card.identity.every((x) => allowed.includes(x));
  if (/\bLand\b/.test(card.typeLine.split(" // ")[0])) return true;
  const cost = card.manaCost.split(" // ")[0];
  const colors = new Set([...cost.matchAll(/\{([WUBRG])\}/g)].map((m) => m[1]));
  return [...colors].every((x) => allowed.includes(x));
}

const isBasic = (card: Card | undefined) => !!card && /\bBasic\b/.test(card.typeLine);

function lockProblems(ctx: ToolContext, format: string, main: QtyName[], side: QtyName[], commander: QtyName[] = [], label?: string): string[] {
  const lock = ctx.lock;
  if (!lock) return [];
  const problems: string[] = [];
  const count = (name: string) => {
    const want = normalizeName(ctx.index.getCard(name)?.name ?? name);
    return [...main, ...commander].filter((l) => normalizeName(ctx.index.getCard(l.name)?.name ?? l.name) === want).reduce((n, l) => n + l.qty, 0);
  };
  if (lock.format && lock.format !== format) problems.push(`The format is fixed as ${lock.format}.`);
  for (const c of lock.cards) {
    const have = count(c.name);
    if (have < c.minQty) problems.push(`${c.name}: ${have} in the deck; the plan requires at least ${c.minQty}.`);
  }
  if (lock.colorsAllowed) {
    const off = [...main, ...side, ...commander]
      .map((l) => ctx.index.getCard(l.name))
      .filter((c) => c && !fitsColors(c, lock.colorsAllowed!, format))
      .map((c) => c!.name);
    if (off.length) problems.push(`Outside the requested colors (${lock.colorsAllowed.join("") || "colorless"}): ${[...new Set(off)].join(", ")}.`);
  }
  if (lock.minEngineShare != null && ctx.engine) {
    const engineNames = new Set(ctx.engine.cards.map((c) => normalizeName(ctx.index.getCard(c.name)?.name ?? c.name)));
    let spells = 0;
    let engine = 0;
    for (const l of main) {
      const card = ctx.index.getCard(l.name);
      if (!card || /\bLand\b/.test(card.typeLine.split(" // ")[0])) continue;
      spells += l.qty;
      if (engineNames.has(normalizeName(card.name))) engine += l.qty;
    }
    if (spells && engine / spells < lock.minEngineShare) {
      problems.push(`Engine cards are ${engine} of ${spells} nonland cards (${pct(engine / spells)}%); a brew needs at least ${pct(lock.minEngineShare)}% so the requested idea is the deck, not an add-on.`);
    }
  }
  // Copying a proven list is the right answer to a stock request; the limit is for brews.
  if (lock.maxCopyRate != null && label !== "stock") {
    const copy = ctx.data.copyRate(format, main);
    if (copy && copy.rate > lock.maxCopyRate) {
      problems.push(`${pct(copy.rate)}% of this main deck is card for card the ${copy.closest.strategy} list from ${copy.closest.event} (${copy.closest.date}). A brew may borrow a shell but must be at most ${pct(lock.maxCopyRate)}% one existing list.`);
    }
  }
  return problems;
}

/**
 * submit_deck's "needs" list (v12): one entry per requested card. Until v24 it took at most 6 entries, so
 * a deck for a request naming more than 6 cards was rejected every time; v24 widens it (ToolContext.needsMax).
 */
export const NEEDS_MAX = 6;
const needsField = (max: number) =>
  z
    .array(z.object({ for: z.string(), role: z.string().min(3), cards: z.array(z.string()).min(1), copies: z.number().int().min(1) }))
    .max(max)
    .optional()
    .describe("For each card the player asked for: what it needs around it to do its job (the role), the cards in this deck that provide it, and how many copies of them the deck runs.");

export const TOOLS = [
  tool({
    name: "search_cards",
    description:
      "Search every real card by what it does. This is the authority on what exists and what is legal: if a search finds nothing, try other tags or rules text before concluding a card doesn't exist.",
    schema: SearchCardsInput,
    run: (input, ctx) => {
      for (const t of [...(input.tags ?? []), ...(input.allTags ?? [])]) if (ctx.index.tagWithDescendants(t).size) ctx.looked?.tags.add(t);
      const format = getFormat(input.format);
      const plays = ctx.searchSort && format && ctx.data.hasFormat(format.key) ? playCounts(ctx, format.key) : undefined;
      const result = searchCards(ctx.index, input, ctx.searchSort, plays);
      remember(ctx, result.cards.map((c) => c.name));
      return result;
    },
  }),
  tool({
    name: "find_tags",
    description: "Find function tag names for search_cards, e.g. 'removal' finds removal, sweeper, removal-exile.",
    schema: z.object({ query: z.string().min(2) }),
    run: ({ query }, ctx) =>
      ctx.index.findTags(query, 25).map((t) => ({ tag: t.slug, description: t.description })),
  }),
  tool({
    name: "card_info",
    description:
      "Exact rules text, mana cost, type, legality in a format, and how often the card appears in recent results there. Call it on every card you name that you haven't seen in another tool result.",
    schema: z.object({ format: z.string(), names: z.array(z.string()).min(1).max(80) }),
    run: ({ format, names }, ctx) => {
      const key = formatKey(format);
      return names.map((name) => {
        const card = ctx.index.getCard(name);
        if (!card) return { name, found: false };
        remember(ctx, [card.name]);
        const play = ctx.data.hasFormat(key) ? ctx.data.cardPlayRate(key, card.name) : null;
        return {
          name: card.name,
          found: true,
          manaCost: card.manaCost,
          manaValue: card.cmc,
          type: card.typeLine,
          text: card.text,
          power: card.power,
          toughness: card.toughness,
          legality: card.legal[key] ?? "not legal",
          recentResults: play
            ? { listsLast90Days: play.lists, sharePercent: pct(play.share), topStrategies: play.topStrategies }
            : "no results data for this format",
        };
      });
    },
  }),
  tool({
    name: "meta",
    description:
      "The current field in a format from recent tournament results: strategies by share. Evidence about what is played, not a limit on what can be built. Formats without data return the nearest formats to borrow from.",
    schema: z.object({ format: z.string() }),
    run: ({ format }, ctx) => {
      const f = getFormat(format)!;
      if (!ctx.data.hasFormat(f.key)) return { hasData: false, nearest: f.nearest };
      return {
        hasData: true,
        window: "last 30 days",
        strategies: ctx.data.meta(f.key).slice(0, 20).map((s) => ({ ...s, share: pct(s.share) })),
      };
    },
  }),
  tool({
    name: "archetype",
    description:
      "How an existing strategy is built in recent results: core and flex main deck cards, sideboard frequency, and its land count and colored sources. Use it to borrow a proven shell (mana, interaction) or to tune a list, not to replace what the player asked for.",
    schema: z.object({ format: z.string(), strategy: z.string() }),
    run: ({ format, strategy }, ctx) => {
      const a = ctx.data.archetype(formatKey(format), strategy);
      if (!a) return { found: false, hint: "Use a strategy name exactly as the meta tool returns it." };
      ctx.looked?.strategies.add(a.strategy);
      const rows = (xs: typeof a.main, n: number) =>
        xs.slice(0, n).map((c) => ({ name: c.name, adoptionPercent: pct(c.adoption), avgCopies: Math.round(c.avgCopies * 10) / 10 }));
      remember(ctx, [...a.main, ...a.side].map((c) => c.name));
      return {
        strategy: a.strategy,
        lists: a.lists,
        mainDeck: rows(a.main, 45),
        sideboard: rows(a.side, 30),
        mana: a.mana && { lands: a.mana.lands, sources: a.mana.sources },
      };
    },
  }),
  tool({
    name: "reference_list",
    description:
      "The most recent top-finishing list of an existing strategy. Right for a stock request; for tuning or a brew, borrow from it rather than returning it unchanged.",
    schema: z.object({ format: z.string(), strategy: z.string() }),
    run: ({ format, strategy }, ctx) => {
      const l = ctx.data.referenceList(formatKey(format), strategy);
      if (!l) return { found: false };
      remember(ctx, [...l.main, ...l.side, ...l.commander].map((c) => c.name));
      return { event: l.event, date: l.date, place: l.place, record: l.record, main: l.main, side: l.side, commander: l.commander };
    },
  }),
  tool({
    name: "played_with",
    description:
      "What real decks in ANY format play alongside these cards (up to 3): how many lists, which formats and strategies, and the nonland cards most often beside them. The fastest way to learn how a combo or engine is actually built, from the players who run it. Pairings from other formats are evidence of the mechanism, not cards you can use: check legality in the requested format with card_info.",
    schema: z.object({ cards: z.array(z.string()).min(1).max(3) }),
    run: ({ cards }, ctx) => {
      const r = ctx.data.playedWith(cards);
      if (!r) return { lists: 0, note: "No published list in the last 400 days plays all of these together." };
      remember(ctx, r.cards.map((c) => c.name));
      // v11: when most of those lists are one strategy, a brew should start from its shell.
      const top = r.strategies[0];
      if (ctx.strictBrew && top && r.lists >= 5 && top.lists / r.lists >= 0.6) {
        ctx.dominantShell = { format: top.format, strategy: top.strategy, lists: top.lists, share: top.lists / r.lists };
      }
      return { ...r, cards: r.cards.map((c) => ({ name: c.name, inPercentOfLists: pct(c.share), avgCopies: c.avgCopies })) };
    },
  }),
  tool({
    name: "mana_base",
    description:
      "The lands real decks in exactly these colors play in this format (last 90 days): how many lists, their average land count, and each land's share and usual copies. Real brewers take their mana base from decks in their colors; use these lands unless the deck has a specific reason not to.",
    schema: z.object({ format: z.string(), colors: z.string().describe("The deck's colors as letters, e.g. 'WU' or 'BRG'.") }),
    run: ({ format, colors }, ctx) => {
      const r = ctx.data.manaBase(formatKey(format), colors);
      if (!r) return { lists: 0, note: "Fewer than 5 recent lists in exactly these colors; build the mana from the card pool and check_deck." };
      remember(ctx, r.lands.map((l) => l.name));
      return { ...r, lands: r.lands.map((l) => ({ name: l.name, inPercentOfLists: pct(l.share), avgCopies: l.avgCopies })) };
    },
  }),
  tool({
    name: "format_staples",
    description:
      "The format's most-played nonland cards that a deck in these colors can cast (recent results), grouped by job: removal, counterspell, discard, card advantage, creature, other. What a strong player puts in on autopilot; a brew skips one only for a reason.",
    schema: z.object({ format: z.string(), colors: z.string().describe("The deck's colors as letters, e.g. 'UB'.") }),
    run: ({ format, colors }, ctx) => {
      const staples = formatStaples(ctx.index, ctx.data, formatKey(format), colors);
      if (!staples.length) return { staples: [], note: "No recent results for this format (or too few lists)." };
      remember(ctx, staples.map((x) => x.name));
      const byJob: Record<string, { name: string; inPercentOfLists: number; avgCopies: number }[]> = {};
      for (const x of staples.slice(0, 40)) (byJob[x.job] ??= []).push({ name: x.name, inPercentOfLists: pct(x.share), avgCopies: x.avgCopies });
      return { colors, byJob };
    },
  }),
  tool({
    name: "synergy_candidates",
    description:
      "A shortlist of up to 150 cards that real decks most often pair with the KINDS of cards requested (learned from what cards do, not their names), in the given colors, including cards almost nobody plays yet. Use it to find partners that make the requested cards better; it's a list to choose from, not a list to add.",
    schema: z.object({
      format: z.string(),
      cards: z.array(z.string()).min(1).max(4).describe("The requested cards (or the core of your plan)."),
      colors: z.string().optional().describe("Colors to search in, e.g. 'RW'. Defaults to the requested cards' colors."),
      limit: z.number().int().min(20).max(150).default(150),
    }),
    run: ({ format, cards, colors, limit }, ctx) => {
      const key = formatKey(format);
      const requested = cards.map((n) => ctx.index.getCard(n)).filter((c): c is Card => !!c);
      if (!requested.length) return { candidates: [], note: "None of those cards were found." };
      const allowed = new Set((colors ?? requested.flatMap((c) => c.colors).join("")).toUpperCase().replace(/[^WUBRG]/g, "").split("").filter(Boolean));
      const model = synergyModelFor(ctx.index, ctx.data);
      const skip = new Set(requested.map((c) => normalizeName(c.name)));
      const ranked = ctx.index.cards
        .filter((c) => !/\bLand\b/.test(c.typeLine.split(" // ")[0]) && (c.legal[key] === "legal" || c.legal[key] === "restricted") && !skip.has(normalizeName(c.name)))
        .filter((c) => allowed.size === 0 || c.colors.every((x) => allowed.has(x)))
        .map((c) => ({ c, s: synergyScore(model, requested, c) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, limit);
      remember(ctx, ranked.map((x) => x.c.name));
      return {
        colors: [...allowed].join("") || "any",
        candidates: ranked.map(({ c }) => ({ name: c.name, cost: c.manaCost, type: c.typeLine, text: c.text.length > 110 ? `${c.text.slice(0, 107)}...` : c.text })),
      };
    },
  }),
  tool({
    name: "draw_odds",
    description:
      "Exact draw odds with no mulligans: chance to have at least one card from each group by a turn. Use it to size engines and to give honest odds.",
    schema: z.object({
      deckSize: z.number().int().min(40).max(250).default(60),
      groups: z.array(z.object({ name: z.string(), copies: z.number().int().min(0) })).min(1).max(4),
      turn: z.number().int().min(1).max(10),
      onPlay: z.boolean().default(true),
    }),
    run: ({ deckSize, groups, turn, onPlay }) => {
      const n = cardsSeen(turn, onPlay);
      return {
        cardsSeen: n,
        each: groups.map((g) => ({ name: g.name, percent: pct(probAtLeast(deckSize, g.copies, n, 1)) })),
        allTogetherPercent: pct(probEachGroup(deckSize, groups.map((g) => g.copies), n)),
      };
    },
  }),
  tool({
    name: "simulate",
    description:
      "Play the deck's opening turns 5,000 times (land drops, colored mana, mulligans; no card abilities beyond making mana). Reports mulligan rate, land drops, color problems, and how often each engine group is in hand and castable by the target turn. Pass compareTo with a real strategy to get the same numbers for its latest top list. Cite these numbers instead of guessing about consistency or speed.",
    schema: z.object({
      format: z.string(),
      main: z.array(Line).min(1),
      engine: z.array(z.object({ name: z.string(), cards: z.array(z.string()).min(1) })).max(4).optional(),
      targetTurn: z.number().int().min(1).max(8).optional(),
      compareTo: z.string().optional(),
    }),
    run: ({ format, main, engine, targetTurn, compareTo }, ctx) => {
      const result = goldfish(ctx.index, { main, engine, targetTurn });
      if (!compareTo) return result;
      const ref = ctx.data.referenceList(formatKey(format), compareTo);
      return {
        ...result,
        realDeck: ref ? { strategy: compareTo, event: ref.event, date: ref.date, ...goldfish(ctx.index, { main: ref.main }) } : "no list for that strategy",
      };
    },
  }),
  tool({
    name: "check_deck",
    description:
      "Check a draft: legality, size, copies, commander rules, land count and colored sources. Pass compareTo with the strategy whose mana you borrowed to compare against real lists of it.",
    schema: DeckInput.extend({ compareTo: z.string().optional() }),
    run: (input, ctx) => {
      const key = formatKey(input.format);
      const result = checkDeck(ctx.index, { ...input, format: key });
      const summary: Record<string, unknown> = checkSummary(result);
      // With a copy limit in force, say how much of the deck is one existing list, so a brew can stay its own.
      if (ctx.lock?.maxCopyRate != null) {
        const copy = ctx.data.copyRate(key, input.main);
        if (copy) {
          summary.copy = {
            percentOfOneExistingList: pct(copy.rate),
            closest: copy.closest,
            brewLimitPercent: pct(ctx.lock.maxCopyRate),
          };
        }
      }
      if (input.compareTo && result.mana) {
        const a = ctx.data.archetype(key, input.compareTo);
        if (a?.mana) {
          return {
            ...summary,
            versusArchetype: {
              strategy: a.strategy,
              lists: a.lists,
              realLands: a.mana.lands,
              realSources: a.mana.sources,
              issues: compareToArchetype(result.mana, a.mana).map((i) => i.message),
            },
          };
        }
      }
      return summary;
    },
  }),
  tool({
    name: "submit_engine",
    description:
      "Brew pipeline: submit the game plan and the engine (enablers, payoffs, redundant copies) before any shell is added. Every card must have come from a tool, be legal, fit the requested colors, and include every card the player named. The engine is locked after this: later stages can't cut it.",
    schema: z.object({
      format: z.string(),
      thesis: z.string().describe("How the deck wins, in two sentences."),
      winCondition: z.string(),
      targetTurn: z.number().int().min(1).max(10).describe("The turn the engine should be assembled and working."),
      beats: z.array(z.string()),
      losesTo: z.array(z.string()),
      cards: z
        .array(z.object({ name: z.string(), qty: z.number().int().min(1).max(4), role: z.enum(["enabler", "payoff", "redundancy", "protection", "other"]) }))
        .min(1)
        .max(30),
    }),
    run: (input, ctx) => {
      const key = formatKey(input.format);
      const problems: string[] = [];
      if (ctx.lock?.format && ctx.lock.format !== key) problems.push(`The format is fixed as ${ctx.lock.format}.`);
      const unseen = input.cards
        .filter((c) => !isBasic(ctx.index.getCard(c.name)))
        .map((c) => ctx.index.getCard(c.name)?.name ?? c.name)
        .filter((n) => !ctx.seen.has(normalizeName(n)));
      if (unseen.length) problems.push(`Look these up first with card_info or search_cards: ${unseen.join(", ")}.`);
      const rules = getFormat(key)!;
      for (const c of input.cards) {
        const card = ctx.index.getCard(c.name);
        const status = card?.legal[key];
        const basic = card && /\bBasic\b/.test(card.typeLine);
        if (card && !basic && c.qty > rules.maxCopies) problems.push(`${card.name}: ${rules.name} allows ${rules.maxCopies} cop${rules.maxCopies === 1 ? "y" : "ies"}.`);
        if (card && status !== "legal" && status !== "restricted") problems.push(`${card.name} is not legal in ${key}.`);
        if (card && status === "restricted" && c.qty > 1) problems.push(`${card.name} is restricted in ${key}: 1 copy.`);
        if (card && ctx.lock?.colorsAllowed && !fitsColors(card, ctx.lock.colorsAllowed, key)) {
          problems.push(`${card.name} is outside the requested colors.`);
        }
      }
      for (const req of ctx.lock?.cards ?? []) {
        const want = normalizeName(ctx.index.getCard(req.name)?.name ?? req.name);
        if (!input.cards.some((c) => normalizeName(ctx.index.getCard(c.name)?.name ?? c.name) === want)) {
          problems.push(`The player named ${req.name}; it must be part of the engine.`);
        }
      }
      if (problems.length) return { accepted: false, problems };
      ctx.engine = { ...input, format: key };
      ctx.lock = {
        ...(ctx.lock ?? { cards: [] }),
        format: key,
        cards: input.cards.map((c) => ({ name: ctx.index.getCard(c.name)?.name ?? c.name, minQty: c.qty })),
      };
      return { accepted: true, locked: ctx.lock.cards };
    },
  }),
  tool({
    name: "declare_plan",
    description:
      "Harness v4: say what kind of deck you are building before you submit it. synergy: lots of similar pieces (tribal, artifacts, spells matter); combo: one build-around card or two cards that combine (prison locks too); fair: aggro, midrange or control. For synergy and combo, list the pieces that must come together and the turn. The coach measures the deck against this plan. Call it again to change the plan.",
    schema: PlanInput,
    run: (input, ctx) => {
      const key = formatKey(input.format);
      if ((input.kind === "synergy" || input.kind === "combo") && (!input.pieces?.length || !input.byTurn)) {
        return { accepted: false, problems: [`A ${input.kind} plan needs pieces (with how many must be drawn) and byTurn.`] };
      }
      ctx.plan = { ...input, format: key };
      return {
        accepted: true,
        checks:
          input.kind === "fair"
            ? "Counts of creatures, interaction, card advantage, mana value and lands against real decks of this style; cards real players choose far more often for the same job."
            : "How often the pieces are drawn by the target turn, mulligans included.",
      };
    },
  }),
  tool({
    name: "coach_check",
    description: "Harness v4: the coach's notes on a draft against the declared plan, without submitting. Each note has an id; fix the deck or answer the note in submit_brew.",
    schema: z.object({ format: z.string(), main: z.array(Line).min(1) }),
    run: ({ format, main }, ctx) => {
      if (!ctx.plan) return { notes: [], problem: "Call declare_plan first." };
      const notes = coachNotes(ctx.index, ctx.data, formatKey(format), ctx.plan, main, ctx.request);
      return { notes, satisfied: notes.length === 0 };
    },
  }),
  tool({
    name: "submit_brew",
    description:
      "Harness v4: submit the final deck. Same rules as a legal submission (every card looked up, no rule errors), and for tuned decks and brews the coach checks it against your declared plan. If the coach has notes, the deck comes back with them: fix the deck, or answer every note by id in coachResponses saying why it doesn't apply. Label it stock, tuned or brew.",
    schema: DeckInput.extend({
      label: z.enum(["stock", "tuned", "brew"]),
      donor: z.string().optional().describe("The existing strategy this borrows its shell from, if any."),
      coachResponses: z
        .array(z.object({ id: z.string(), response: z.string().min(10) }))
        .optional()
        .describe("Your answer to each coach note you chose not to fix, by note id."),
    }),
    run: (input, ctx) => {
      const key = formatKey(input.format);
      const legal = legalSubmission(ctx, key, input);
      if (!legal.ok) return { accepted: false, ...legal.body };
      let notes: CoachNote[] = [];
      const responses = input.coachResponses ?? [];
      if (input.label !== "stock") {
        if (!ctx.plan) return { accepted: false, errors: ["Call declare_plan first: the coach checks the deck against it."] };
        notes = coachNotes(ctx.index, ctx.data, key, ctx.plan, input.main, ctx.request);
        const answered = new Set(responses.map((r) => r.id));
        const open = notes.filter((n) => !answered.has(n.id));
        // The coach sends a deck back at most twice, so a disagreement can't loop forever.
        if (open.length && (ctx.coachRounds ?? 0) < 2) {
          ctx.coachRounds = (ctx.coachRounds ?? 0) + 1;
          return { accepted: false, coachNotes: open, howToProceed: "Fix the deck, or answer each note by id in coachResponses." };
        }
      }
      ctx.submitted = {
        format: key,
        main: input.main,
        side: input.side,
        commander: input.commander,
        label: input.label,
        donor: input.donor ?? null,
        warnings: legal.warnings,
        plan: ctx.plan ?? null,
        coach: { notes, responses, rounds: ctx.coachRounds ?? 0 },
      };
      return { accepted: true, warnings: legal.warnings };
    },
  }),
  tool({
    name: "submit_deck",
    description:
      "Submit the final deck. Rejected if it has rule errors or names a card no tool returned this session (look those up with card_info first). Label it stock (a proven list), tuned (a proven list with changes), or brew (built around new ideas).",
    schema: DeckInput.extend({
      label: z.enum(["stock", "tuned", "brew"]),
      donor: z.string().optional().describe("The existing strategy this borrows its shell from, if any."),
      winLine: z
        .array(z.object({ card: z.string(), does: z.string().min(3) }))
        .min(1)
        .max(8)
        .optional()
        .describe("The exact sequence of named cards from this deck that wins the game, in order, with what each one does in the line."),
      winTurn: z.number().int().min(1).max(10).optional().describe("The turn the line is meant to be complete."),
      shellReason: z.string().optional().describe("If real decks mostly run the requested cards in one strategy and you built something else: why, in one or two sentences."),
      needs: needsField(NEEDS_MAX),
      needsReason: z.string().optional().describe("If a requested card's enablers are fewer than the floor: why that is enough here."),
      cardNoteResponses: z.array(z.object({ id: z.string(), response: z.string().min(5) })).optional().describe("Answers to card notes from a previous submission, by id, for cards you kept."),
      copiesReason: z.string().optional().describe("If a requested card or a card in the win line runs fewer than 4 copies (and isn't legendary or restricted): why."),
    }),
    run: (input, ctx) => {
      const key = formatKey(input.format);
      if (ctx.strictBrew && input.label !== "stock") {
        // Exactly 60 in 60-card formats: real lists are 60 cards 91-99% of the time; 62 means the choosing isn't finished.
        const rules = getFormat(key)!;
        const size = input.main.reduce((n, l) => n + l.qty, 0);
        const asked = /\b(6[1-9]|7\d|8\d|9\d|1\d\d) cards?\b/i.test(ctx.request ?? "");
        if (!rules.commander && size > rules.mainSize && !asked) {
          return { accepted: false, errors: [`${size} cards in the main deck. Real ${rules.name} lists are ${rules.mainSize} cards almost without exception: cut to ${rules.mainSize} unless the player asked for more.`] };
        }
        // v12: enablers in quantity. Every card the player named must have a needs entry, its cards in the deck, and enough copies.
        if (ctx.requireNeeds) {
          const asked = (ctx.request ?? "").toLowerCase();
          const named = [...new Set(input.main.map((l) => ctx.index.getCard(l.name)?.name ?? l.name))].filter((n) => n.length > 3 && asked.includes(n.toLowerCase()));
          const needs = input.needs ?? [];
          const canonN = (n: string) => normalizeName(ctx.index.getCard(n)?.name ?? n);
          const missingFor = named.filter((n) => !needs.some((x) => canonN(x.for) === canonN(n)));
          if (!needs.length || missingFor.length) {
            return {
              accepted: false,
              errors: [`State needs for each card the player asked for${missingFor.length ? ` (missing: ${missingFor.join(", ")})` : ""}: the role it needs filled, the cards in this deck that fill it, and their copies.`],
            };
          }
          const count = (name: string) => input.main.filter((l) => canonN(l.name) === canonN(name)).reduce((n, l) => n + l.qty, 0);
          for (const x of needs) {
            const absent = x.cards.filter((c) => count(c) === 0);
            if (absent.length) return { accepted: false, errors: [`needs for ${x.for} (${x.role}) names cards not in the main deck: ${absent.join(", ")}.`] };
            const have = x.cards.reduce((n, c) => n + count(c), 0);
            if (have < ENABLER_FLOOR && !input.needsReason) {
              return {
                accepted: false,
                errors: [`${x.for} needs "${x.role}", and the deck has ${have} cop${have === 1 ? "y" : "ies"} of the cards that provide it (${x.cards.join(", ")}). A build-around's enablers are usually ${ENABLER_FLOOR}+ copies: add some, or resubmit with needsReason saying why ${have} is enough here.`],
              };
            }
          }
          // v15: the cards the plan rests on (requested cards, win line) at 4 copies unless legendary, restricted, or a reason.
          if (ctx.spellChecks) {
            const rules = getFormat(key)!;
            if (rules.maxCopies >= 4 && !input.copiesReason) {
              const plan = new Set([...named.map(canonN), ...(input.winLine ?? []).map((w) => canonN(w.card))]);
              const short = [...plan]
                .map((k) => ({ k, card: ctx.index.getCard(k), have: count(k) }))
                .filter(({ card, have }) => card && !isBasic(card) && !/\bLegendary\b/.test(card.typeLine) && card.legal[key] !== "restricted" && have > 0 && have < 4)
                .map(({ card, have }) => `${card!.name} (${have})`);
              if (short.length) {
                return {
                  accepted: false,
                  errors: [`The cards the plan rests on should be 4-ofs so they show up: ${short.join(", ")}. Raise them to 4, or resubmit with copiesReason (e.g. a one-of fetched by a tutor).`],
                };
              }
            }
            // Format staples in the deck's colors it skipped, once.
            if ((ctx.stapleRounds ?? 0) < 1) {
              const colorSet = new Set<string>();
              for (const l of input.main) {
                const c = ctx.index.getCard(l.name);
                if (c && !/\bLand\b/.test(c.typeLine.split(" // ")[0])) for (const m of c.manaCost.split(" // ")[0].matchAll(/\{([WUBRG])/g)) colorSet.add(m[1]);
              }
              const skipped = formatStaples(ctx.index, ctx.data, key, [...colorSet].join(""), 0.15)
                .filter((x) => count(x.name) === 0 && x.job !== "other")
                .slice(0, 6);
              if (skipped.length) {
                ctx.stapleRounds = (ctx.stapleRounds ?? 0) + 1;
                return {
                  accepted: false,
                  stapleNote: skipped.map((x) => `${x.name} (${x.job}, in ${pct(x.share)}% of recent ${key} decks, usually ${x.avgCopies} copies)`),
                  howToProceed: "These are the format's most-played cards in your colors that this deck doesn't run. Add the ones that fit the plan; for the rest, resubmit with cardNoteResponses using id 'staple-<card name>' saying why not.",
                };
              }
            }
          }
          // Card quality, once: cards real players choose far more often for the same job at the same cost.
          const answered = new Set((input.cardNoteResponses ?? []).map((r) => r.id));
          const notes = coachNotes(ctx.index, ctx.data, key, { format: key, kind: "fair", thesis: "", style: "midrange" }, input.main, ctx.request, {
            skipStaples: ctx.cardChecksV2,
          }).filter(
            (n) => n.id.startsWith("fair-card-") && !answered.has(n.id),
          );
          if (notes.length && (ctx.cardNoteRounds ?? 0) < 1) {
            ctx.cardNoteRounds = (ctx.cardNoteRounds ?? 0) + 1;
            return { accepted: false, cardNotes: notes, howToProceed: "Swap the card, or resubmit with cardNoteResponses saying why it stays (by note id)." };
          }
        }
        const shell = ctx.dominantShell;
        if (shell && shell.format === key && !input.shellReason) {
          const ref = ctx.data.referenceList(key, shell.strategy);
          if (ref) {
            const canon = (n: string) => normalizeName(ctx.index.getCard(n)?.name ?? n);
            const theirs = new Map<string, number>();
            for (const c of ref.main) theirs.set(canon(c.name), (theirs.get(canon(c.name)) ?? 0) + c.qty);
            let shared = 0;
            for (const l of input.main) shared += Math.min(l.qty, theirs.get(canon(l.name)) ?? 0);
            if (shared / 60 < 0.35) {
              return {
                accepted: false,
                errors: [
                  `${Math.round(shell.share * 100)}% of the real lists that run the requested cards are ${shell.strategy} (${shell.lists} lists), and this deck shares only ${shared} of 60 cards with its latest list. Build on that shell, or resubmit with shellReason saying why this deck should be something else.`,
                ],
                shellList: { strategy: shell.strategy, event: ref.event, date: ref.date, main: ref.main },
              };
            }
          }
        }
      }
      // Harness v29: a new idea inside an existing deck. Before the card-level checks: it can change most of the deck.
      if (ctx.borrowedCheck && input.label !== "stock" && (ctx.borrowedRounds ?? 0) < 1) {
        const b = borrowedDeck(ctx.index, ctx.data, key, input.main, input.winLine ?? [], ctx.request ?? "", ctx.ownBuildCheck);
        if (b) {
          ctx.borrowedRounds = (ctx.borrowedRounds ?? 0) + 1;
          if (ctx.lookCheck) ctx.looked = { from: b.strategy, strategies: new Set(), tags: new Set(), rounds: 0 };
          return {
            accepted: false,
            borrowedNote: `${b.shared} of ${b.size} cards are the ${b.strategy} list from ${b.date}, and no recent ${b.strategy} list plays ${b.newCards.join(" or ")}. That deck was proven at a different plan; its other cards were never chosen for yours.`,
            howToProceed: `Build a second version of the same plan that is not a ${b.strategy} deck. Start from the win line and pick every other card, the lands included, for what the line needs: how to land it early, how to keep the opponent from getting out of it, how to finish. ${ctx.lookCheck ? `Look before you build: write down the jobs the plan needs done, find the tags for them with find_tags, and search at least ${LOOK_TAG_SEARCHES} different tags with search_cards (your own list of cards from memory is what led to the ${b.strategy} deck). Then open at least ${LOOK_STRATEGIES} other strategies from meta with archetype, ones that do some of the same jobs in another way, and see what they use. ` : "Search by function for each job. "}Then compare the two on the player's request alone, not on which has results, and submit the better one. If that is the ${b.strategy} version, use shellReason to say what the second version was and why it is worse.`,
          };
        }
      }
      // Harness v32: the second version has to come from looking, not from the same memory as the first.
      if (ctx.looked && input.label !== "stock" && ctx.looked.rounds < LOOK_ROUNDS) {
        const others = [...ctx.looked.strategies].filter((s) => s !== ctx.looked!.from).length;
        const errors = [
          ...(ctx.looked.tags.size < LOOK_TAG_SEARCHES ? [`You have searched ${ctx.looked.tags.size} of at least ${LOOK_TAG_SEARCHES} function tags for the plan's jobs since the ${ctx.looked.from} question (find_tags, then search_cards with tags).`] : []),
          ...(others < LOOK_STRATEGIES ? [`You have opened ${others} of at least ${LOOK_STRATEGIES} strategies other than ${ctx.looked.from} (meta, then archetype).`] : []),
        ];
        if (errors.length) {
          ctx.looked.rounds++;
          return { accepted: false, errors, howToProceed: "Look first, then decide again which version is better for the player's request, and submit it." };
        }
      }
      // Harness v25: spells no recent list in the format plays, not new, and not asked for: replace or justify, once.
      // v26 (staleHard): every submission, at most STALE_HARD_ROUNDS times so a brew can't be lost to it, and only
      // one such card (up to 4 copies) may stay with a reason; real decks play about that many.
      const ownBuild = !!ctx.ownBuildCheck && (!!ctx.ownBuild || (ctx.borrowedRounds ?? 0) > 0) && (ctx.data.copyRate(key, input.main)?.rate ?? 0) < BORROWED_RATE;
      const keepCards = ownBuild ? OWN_BUILD_KEEP_CARDS : STALE_KEEP_CARDS;
      const keepCopies = ownBuild ? OWN_BUILD_KEEP_CARDS * 4 : STALE_KEEP_COPIES;
      if (ctx.staleCheck && (ctx.staleRounds ?? 0) < (ctx.staleHard ? STALE_HARD_ROUNDS : 1)) {
        const answered = new Set((input.cardNoteResponses ?? []).map((r) => r.id.toLowerCase()));
        const all = staleUnnamed(ctx.index, ctx.data, key, input.main, ctx.request ?? "");
        const kept = all.filter((c) => answered.has(`stale-${c.name.toLowerCase()}`));
        const tooMany = !!ctx.staleHard && (kept.length > keepCards || kept.reduce((n, c) => n + c.qty, 0) > keepCopies);
        const stale = tooMany ? all : all.filter((c) => !kept.includes(c));
        if (stale.length) {
          ctx.staleRounds = (ctx.staleRounds ?? 0) + 1;
          const lists = ctx.data.recentLists(key).length;
          const why = `No ${key} list in the last 90 days (${lists} lists) plays these, they are not new cards, and the player didn't ask for them.`;
          const find = `a card real ${key} decks play for the same job (meta, archetype and reference_list show what they play)`;
          return {
            accepted: false,
            staleNote: stale.map((c) => `${c.name} (${c.qty})`),
            howToProceed: ownBuild
              ? `${why} That can be right in a deck nobody has built yet, so judge each by what it does for the plan, not by who plays it. Keep up to ${keepCards} that do a job the plan needs better than any played card: resubmit with cardNoteResponses using id 'stale-<card name>' saying which job. Replace the rest with a card that does the same job, and keep the plan.${tooMany ? ` You kept ${kept.length}: keep at most ${keepCards}.` : ""}`
              : ctx.staleHard
              ? `${why} Most cards like these are wrong: real decks play at most one. Replace each with ${find}. You may keep one of them, up to ${STALE_KEEP_COPIES} copies, if it truly earns its slot: resubmit with cardNoteResponses using id 'stale-<card name>' saying why.${tooMany ? ` You kept ${kept.length} (${kept.reduce((n, c) => n + c.qty, 0)} copies): keep at most one.` : ""}`
              : `${why} Replace each with ${find}, or resubmit with cardNoteResponses using id 'stale-<card name>' saying why it stays.`,
          };
        }
      }
      // Harness v27: cards that work against their own deck. Asked once; a change or a reason both answer it.
      if (ctx.fitCheck && input.label !== "stock" && (ctx.fitRounds ?? 0) < 1) {
        const answered = new Set((input.cardNoteResponses ?? []).map((r) => r.id.toLowerCase()));
        const open = fitNotes(ctx.index, input.main).filter((n) => !answered.has(n.id.toLowerCase()));
        if (open.length) {
          ctx.fitRounds = (ctx.fitRounds ?? 0) + 1;
          return {
            accepted: false,
            fitNotes: open.map(({ id, message }) => ({ id, message })),
            howToProceed: "These cards may work against this deck. Good decks do this on purpose when the payoff is worth it, so judge each one: replace the card, change the cards around it, or keep it and resubmit with cardNoteResponses under its id, naming the cards in this deck that make it work.",
          };
        }
      }
      // Harness v10: a brew has to say how it wins, and the line has to be in the deck.
      let winLineDrawnPct: number | undefined;
      if (ctx.requireWinLine && input.label !== "stock") {
        if (!input.winLine?.length) {
          return { accepted: false, errors: ["State the win line: the sequence of named cards from this deck that wins the game, with what each does (winLine), and the turn it is meant to be complete (winTurn)."] };
        }
        const inDeck = (name: string) => {
          const want = normalizeName(ctx.index.getCard(name)?.name ?? name);
          return [...input.main, ...input.commander].some((l) => normalizeName(ctx.index.getCard(l.name)?.name ?? l.name) === want);
        };
        const missing = input.winLine.filter((step) => !inDeck(step.card)).map((step) => step.card);
        if (missing.length) {
          return { accepted: false, errors: [`The win line names cards that are not in the main deck: ${[...new Set(missing)].join(", ")}. Add them or change the line.`] };
        }
        const groups = [...new Set(input.winLine.map((step) => ctx.index.getCard(step.card)?.name ?? step.card))].map((card) => ({ name: card, cards: [card], need: 1 }));
        winLineDrawnPct = goldfish(ctx.index, { main: input.main, engine: groups, targetTurn: input.winTurn ?? 5, games: 3000 }).engineSeenByTarget ?? undefined;
      }
      const unseen = [...input.main, ...input.side, ...input.commander]
        .filter((l) => !isBasic(ctx.index.getCard(l.name)))
        .map((l) => ctx.index.getCard(l.name)?.name ?? l.name)
        .filter((n) => !ctx.seen.has(normalizeName(n)));
      if (unseen.length > 0) {
        return { accepted: false, reason: "These cards were not returned by any tool yet; look them up with card_info.", cards: [...new Set(unseen)] };
      }
      const result = checkDeck(ctx.index, { ...input, format: key });
      const problems = lockProblems(ctx, key, input.main, input.side, input.commander, input.label);
      if (!result.ok || problems.length) {
        return { accepted: false, errors: [...result.errors.map((e) => e.message), ...problems] };
      }
      ctx.submitted = {
        format: key,
        main: input.main,
        side: input.side,
        commander: input.commander,
        label: input.label,
        donor: input.donor ?? null,
        warnings: result.warnings.map((w) => w.message),
        ...(input.winLine ? { winLine: input.winLine, winTurn: input.winTurn, winLineDrawnPct } : {}),
        ...(ownBuild ? { ownBuild } : {}),
        ...(input.needs ? { needs: input.needs, cardNoteResponses: input.cardNoteResponses } : {}),
        ...(ctx.cardChecksV2 && input.label !== "stock" ? { partnerHints: partnerNotes(ctx.index, ctx.data, key, input.main, ctx.request) } : {}),
      };
      return {
        accepted: true,
        warnings: ctx.submitted.warnings,
        ...(winLineDrawnPct != null
          ? { winLine: { allCardsDrawnByTurnPct: winLineDrawnPct, turn: input.winTurn ?? 5, note: "Share of games (mulligans included) where every card in the line has been drawn by that turn. Tutors and card draw are not simulated; a low number with tutors in the deck may be fine. Reported, not enforced." } }
          : {}),
      };
    },
  }),
];

/** The submission rules every harness shares: every card looked up, no rule errors, locks respected. */
function legalSubmission(
  ctx: ToolContext,
  key: string,
  input: { main: QtyName[]; side: QtyName[]; commander: QtyName[] },
): { ok: true; warnings: string[] } | { ok: false; body: Record<string, unknown> } {
  const unseen = [...input.main, ...input.side, ...input.commander]
    .filter((l) => !isBasic(ctx.index.getCard(l.name)))
    .map((l) => ctx.index.getCard(l.name)?.name ?? l.name)
    .filter((n) => !ctx.seen.has(normalizeName(n)));
  if (unseen.length > 0) {
    return { ok: false, body: { reason: "These cards were not returned by any tool yet; look them up with card_info.", cards: [...new Set(unseen)] } };
  }
  const result = checkDeck(ctx.index, { ...input, format: key });
  const problems = lockProblems(ctx, key, input.main, input.side, input.commander);
  if (!result.ok || problems.length) return { ok: false, body: { errors: [...result.errors.map((e) => e.message), ...problems] } };
  return { ok: true, warnings: result.warnings.map((w) => w.message) };
}

export type ToolName = (typeof TOOLS)[number]["name"];

/** A tool's input schema for this session: the same for every harness, except v24's wider "needs" list on submit_deck. */
function schemaFor(t: (typeof TOOLS)[number], ctx?: Pick<ToolContext, "needsMax">): z.ZodTypeAny {
  return t.name === "submit_deck" && ctx?.needsMax ? (t.schema as unknown as z.ZodObject).extend({ needs: needsField(ctx.needsMax) }) : t.schema;
}

/** Tool definitions for the Messages API, optionally limited to some tools. */
export function toolParams(only?: readonly string[], ctx?: Pick<ToolContext, "needsMax">) {
  return TOOLS.filter((t) => !only || only.includes(t.name)).map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: z.toJSONSchema(schemaFor(t, ctx), { io: "input" }) as { type: "object"; [k: string]: unknown },
  }));
}

/** Validate and run one tool call; errors come back as text for the model. */
export function runTool(
  name: string,
  rawInput: unknown,
  ctx: ToolContext,
  only?: readonly string[],
): { content: string; isError: boolean } {
  if (only && !only.includes(name)) return { content: `The ${name} tool is not available at this stage.`, isError: true };
  const t = TOOLS.find((x) => x.name === name);
  if (!t) return { content: `Unknown tool ${name}.`, isError: true };
  const parsed = schemaFor(t, ctx).safeParse(rawInput);
  if (!parsed.success) return { content: `Invalid input: ${parsed.error.message}`, isError: true };
  try {
    return { content: JSON.stringify((t.run as (i: unknown, c: ToolContext) => unknown)(parsed.data, ctx)), isError: false };
  } catch (err) {
    return { content: (err as Error).message, isError: true };
  }
}
