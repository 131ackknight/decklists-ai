import Anthropic from "@anthropic-ai/sdk";
import type { CardIndex } from "@/cards/card-index";
import { normalizeName } from "@/cards/names";
import { getFormat } from "@/cards/formats";
import type { DataSource } from "@/data/source";
import { costUsd, usageOf, type ModelConfig, type Usage } from "./models";
import { borrowList, borrowText, namedCards } from "./borrow";
import { swapUsualLands, type LandSwap } from "./lands";
import { formatMenu } from "./menu";
import { playtestDeck, type PlaytestReport } from "./playtest";
import { reviewDeck, type Review, type RoleEvidence } from "./review";
import { examplesText, loadBrewerLists, type BrewerList } from "./examples";
import { SYSTEM_PROMPT, V4_SYSTEM_PROMPT, V5_SYSTEM_PROMPT, V6_SYSTEM_PROMPT, V7_SYSTEM_PROMPT, V8_SYSTEM_PROMPT, V9_SYSTEM_PROMPT, V10_SYSTEM_PROMPT, V11_SYSTEM_PROMPT, V12_SYSTEM_PROMPT, V14_SYSTEM_PROMPT, V15_SYSTEM_PROMPT, V16_SYSTEM_PROMPT } from "./prompt";
import { runTool, toolParams, type SubmittedDeck, type ToolContext } from "./tools";

export interface BrewRequest {
  prompt: string;
  /** The format picked in the UI, if any. */
  format?: string | null;
}

export interface ToolCallRecord {
  name: string;
  input: unknown;
  isError: boolean;
  /** For submit_deck and submit_engine: whether it was accepted. */
  accepted?: boolean;
  /** Which pipeline stage made the call. */
  stage?: string;
  /** For the reading tools: the card names that came back, so "never saw it" and "saw it and passed" can be told apart later. */
  returned?: string[];
  /** For rejected submissions: why, so failures can be diagnosed from the results file. */
  rejected?: string[];
}

export interface StageResult {
  text: string;
  toolCalls: ToolCallRecord[];
  usage: Usage;
  steps: number;
  stopReason: string | null;
  error: string | null;
}

export interface BrewResult {
  text: string;
  deck: SubmittedDeck | null;
  /** Harness v17: the reviewer's flags on the first submitted deck, and the deck before revision. */
  review?: { flags: Review["flags"]; firstDeck: SubmittedDeck | null; roles?: RoleEvidence[] };
  /** Harness v19: the playtest's game and top problems, and the deck before revision. */
  playtest?: { opponent: string; seed: number; game: string; problems: PlaytestReport["problems"]; firstDeck: SubmittedDeck | null };
  /** Harness v20: the little-played spells listed up front (borrow.ts). */
  borrow?: string[];
  /** Harness v23: the lands swapped after the build (lands.ts), and the main deck as the brewer submitted it. */
  landSwap?: Pick<LandSwap, "added" | "cut" | "basics" | "usualBasics" | "lists"> & { firstMain: SubmittedDeck["main"] };
  toolCalls: ToolCallRecord[];
  usage: Usage;
  costUsd: number;
  steps: number;
  stopReason: string | null;
  error: string | null;
  ms: number;
}

export const emptyUsage = (): Usage => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });

export function addUsage(into: Usage, more: Usage) {
  into.input += more.input;
  into.output += more.output;
  into.cacheRead += more.cacheRead;
  into.cacheWrite += more.cacheWrite;
  // A new object, not an update: usage objects are shallow-copied elsewhere ({ ...first.usage }).
  if (more.long) {
    const l = into.long ?? emptyUsage();
    into.long = { input: l.input + more.long.input, output: l.output + more.long.output, cacheRead: l.cacheRead + more.long.cacheRead, cacheWrite: l.cacheWrite + more.long.cacheWrite };
  }
}

/**
 * One tool loop on the Messages API with a given system prompt and toolset.
 * Append-only history, so thinking blocks replay unchanged. Stops when the
 * model answers without calling a tool, or when `done` says the stage's
 * goal is met and the model has written its text.
 */
export async function runStage(opts: {
  client: Anthropic;
  model: ModelConfig;
  system: string;
  userText: string;
  tools?: readonly string[];
  ctx: ToolContext;
  stage?: string;
  maxSteps?: number;
  onStep?: (step: number, note: string) => void;
}): Promise<StageResult> {
  const { client, model, system, userText, ctx, stage } = opts;
  const maxSteps = opts.maxSteps ?? 30;
  const usage = emptyUsage();
  const toolCalls: ToolCallRecord[] = [];
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: userText }];
  const tools = toolParams(opts.tools, ctx);
  let text = "";
  let stopReason: string | null = null;
  let error: string | null = null;
  let steps = 0;

  try {
    for (; steps < maxSteps; steps++) {
      const stream = opts.client.messages.stream({
        model: model.id,
        max_tokens: model.effortLevel && model.effortLevel !== "high" ? 64000 : 32000, // more thinking counts against it
        system,
        tools,
        messages,
        cache_control: { type: "ephemeral" },
        ...(model.effort ? { output_config: { effort: model.effortLevel ?? ("high" as const) } } : {}),
      });
      const message = await stream.finalMessage();
      addUsage(usage, usageOf(model, message.usage));
      stopReason = message.stop_reason;
      const said = message.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");
      if (said) text += (text ? "\n\n" : "") + said;

      if (message.stop_reason === "refusal") {
        error = "The model declined this request.";
        break;
      }
      const uses = message.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
      if (message.stop_reason === "max_tokens") {
        error = uses.length ? "A tool call was cut off at max_tokens." : "An answer ran out of room (max_tokens) before calling a tool.";
        break;
      }
      if (uses.length === 0) break;

      messages.push({ role: "assistant", content: message.content });
      const results: Anthropic.ToolResultBlockParam[] = uses.map((u) => {
        const r = runTool(u.name, u.input, ctx, opts.tools);
        const record: ToolCallRecord = { name: u.name, input: u.input, isError: r.isError, stage };
        if ((u.name === "submit_deck" || u.name === "submit_engine" || u.name === "submit_brew" || u.name === "declare_plan") && !r.isError) {
          const body = JSON.parse(r.content);
          record.accepted = body.accepted === true;
          if (!record.accepted) {
            record.rejected = [
              ...(body.errors ?? []),
              ...(body.problems ?? []),
              ...(body.reason ? [body.reason, ...(body.cards ?? [])] : []),
              ...(body.coachNotes ?? []).map((n: { id: string; message: string }) => `coach ${n.id}: ${n.message}`),
              ...(body.cardNotes ?? []).map((n: { id: string; message: string }) => `card ${n.id}: ${n.message}`),
              ...(body.staleNote ?? []).map((n: string) => `stale: ${n}`),
              ...(body.borrowedNote ? [`borrowed: ${body.borrowedNote}`] : []),
              ...(body.fitNotes ?? []).map((n: { id: string; message: string }) => `${n.id}: ${n.message}`),
              ...(body.stapleNote ?? []).map((n: string) => `staple: ${n}`),
            ];
          }
        }
        else if (!r.isError) record.returned = returnedNames(r.content);
        if (r.isError) record.rejected = [r.content.slice(0, 300)];
        toolCalls.push(record);
        return { type: "tool_result", tool_use_id: u.id, content: r.content, is_error: r.isError || undefined };
      });
      opts.onStep?.(steps + 1, uses.map((u) => u.name).join(", "));
      // All results for one turn go back in a single user message.
      messages.push({ role: "user", content: results });
    }
    if (steps === maxSteps) error = `Stopped after ${maxSteps} steps.`;
  } catch (err) {
    error = err instanceof Anthropic.APIError ? `API ${err.status}: ${err.message}` : (err as Error).message;
  }
  return { text, toolCalls, usage, steps, stopReason, error };
}

/** Every card name in a tool result, or tag for find_tags, in order, without repeats. Names card_info couldn't find don't count. */
export function returnedNames(content: string): string[] {
  const names = new Set<string>();
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if (o.found === false) return;
    for (const id of [o.name, o.tag]) if (typeof id === "string") names.add(id);
    Object.values(o).forEach(walk);
  };
  try {
    walk(JSON.parse(content));
  } catch {
    return [];
  }
  return [...names];
}

/** Harness v2: one loop with every tool and the v2 system prompt. */
export async function brew(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  const started = Date.now();
  const ctx: ToolContext = { ...deps, seen: new Set(), submitted: null };
  const userText = req.format ? `Format: ${req.format}\n\n${req.prompt}` : req.prompt;
  // v2 never had the simulate tool; keep its toolset fixed so v2 runs stay comparable.
  const V2_TOOLS = ["search_cards", "find_tags", "card_info", "meta", "archetype", "reference_list", "draw_odds", "check_deck", "submit_deck"];
  const r = await runStage({ client, model, system: SYSTEM_PROMPT, userText, tools: V2_TOOLS, ctx, onStep });
  return {
    text: r.text,
    deck: ctx.submitted,
    toolCalls: r.toolCalls,
    usage: r.usage,
    costUsd: Math.round(costUsd(model, r.usage) * 10000) / 10000,
    steps: r.steps,
    stopReason: r.stopReason,
    error: r.error,
    ms: Date.now() - started,
  };
}

/** Harness v4: v2's loop and tools, plus declare_plan and the coach (submit_brew in place of submit_deck). */
export async function brewV4(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  const started = Date.now();
  const ctx: ToolContext = { ...deps, seen: new Set(), submitted: null, plan: null, coachRounds: 0, request: req.prompt };
  const userText = req.format ? `Format: ${req.format}\n\n${req.prompt}` : req.prompt;
  const V4_TOOLS = ["search_cards", "find_tags", "card_info", "meta", "archetype", "reference_list", "draw_odds", "check_deck", "declare_plan", "coach_check", "submit_brew"];
  const r = await runStage({ client, model, system: V4_SYSTEM_PROMPT, userText, tools: V4_TOOLS, ctx, onStep, maxSteps: 40 });
  return {
    text: r.text,
    deck: ctx.submitted,
    toolCalls: r.toolCalls,
    usage: r.usage,
    costUsd: Math.round(costUsd(model, r.usage) * 10000) / 10000,
    steps: r.steps,
    stopReason: r.stopReason,
    error: r.error,
    ms: Date.now() - started,
  };
}

/** Most of a brew that may be one existing list in v6: about where the holdout's human brewers topped out. */
export const V6_MAX_COPY_RATE = 0.65;

/** Harness v5: v2's loop and tools, plus the format menu in the request and three directions before building. */
export async function brewV5(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
  variant: {
    system: string;
    maxCopyRate?: number;
    examples?: { lists: BrewerList[]; before: string };
    extraTools?: string[];
    requireWinLine?: boolean;
    strictBrew?: boolean;
    requireNeeds?: boolean;
    cardChecksV2?: boolean;
    spellChecks?: boolean;
    /** Harness v20: more text for the first message (borrow.ts's list). */
    extraText?: string;
    /** Harness v24: submit_deck takes this many "needs" entries (6 otherwise). */
    needsMax?: number;
    /** Harness v25: send the deck back once over stale spells the player didn't ask for. */
    staleCheck?: boolean;
    /** Harness v26: that check on every submission, with a reason taken for one such card at most. */
    staleHard?: boolean;
    /** Harness v27: one question about cards that work against their own deck (fit.ts). */
    fitCheck?: boolean;
    /** Harness v29: one question when a new idea was dropped into an existing deck (borrowed.ts). */
    borrowedCheck?: boolean;
    /** Harness v32: see ToolContext. */
    lookCheck?: boolean;
    /** Harness v31: see ToolContext. */
    searchSort?: ToolContext["searchSort"];
    /** Harness v30: see ToolContext. */
    ownBuildCheck?: boolean;
  } = { system: V5_SYSTEM_PROMPT },
): Promise<BrewResult> {
  const started = Date.now();
  const ctx: ToolContext = {
    ...deps,
    seen: new Set(),
    submitted: null,
    requireWinLine: variant.requireWinLine,
    strictBrew: variant.strictBrew,
    requireNeeds: variant.requireNeeds,
    cardChecksV2: variant.cardChecksV2,
    spellChecks: variant.spellChecks,
    stapleRounds: 0,
    cardNoteRounds: 0,
    request: req.prompt,
    needsMax: variant.needsMax,
    staleCheck: variant.staleCheck,
    staleHard: variant.staleHard,
    fitCheck: variant.fitCheck,
    borrowedCheck: variant.borrowedCheck,
    ownBuildCheck: variant.ownBuildCheck,
    searchSort: variant.searchSort,
    lookCheck: variant.lookCheck,
  };
  if (variant.maxCopyRate != null) ctx.lock = { cards: [], maxCopyRate: variant.maxCopyRate };
  const key = req.format ? getFormat(req.format)?.key : undefined;
  const menu = key ? formatMenu(deps.index, deps.data, key) : null;
  const examples = variant.examples ? examplesText(deps.index, deps.data, variant.examples.lists, variant.examples.before) : null;
  const userText =
    (req.format ? `Format: ${req.format}\n\n${req.prompt}` : req.prompt) +
    (menu ? `\n\nWhat is working in ${req.format} right now (last 30 days of results):\n${menu}` : "") +
    (examples ? `\n\n${examples}` : "") +
    (variant.extraText ? `\n\n${variant.extraText}` : "");
  const V5_TOOLS = ["search_cards", "find_tags", "card_info", "meta", "archetype", "reference_list", "draw_odds", "check_deck", "submit_deck", ...(variant.extraTools ?? [])];
  const r = await runStage({ client, model, system: variant.system, userText, tools: V5_TOOLS, ctx, onStep });
  return {
    text: r.text,
    deck: ctx.submitted,
    toolCalls: r.toolCalls,
    usage: r.usage,
    costUsd: Math.round(costUsd(model, r.usage) * 10000) / 10000,
    steps: r.steps,
    stopReason: r.stopReason,
    error: r.error,
    ms: Date.now() - started,
  };
}

/** Harness v6: v5 with "borrow a package, not a deck" and a copy limit on brews. */
export function brewV6(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, { system: V6_SYSTEM_PROMPT, maxCopyRate: V6_MAX_COPY_RATE });
}

/** Where the worked examples come from: a strong brewer's public lists, saved by scripts/fetch-dld-deck.ts. */
export const EXAMPLE_BREWER_DIR = "evals/brewers/lists/aspiringspike";
let exampleLists: BrewerList[] | null = null;

/**
 * Harness v7: v5 plus annotated examples of a strong brewer's brews, dated
 * before `before` (today when not given) so a historical run sees nothing
 * from after its cutoff. Returns to plain v5 when fewer than two examples qualify.
 */
export function brewV7(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
  before: string = new Date().toISOString().slice(0, 10),
): Promise<BrewResult> {
  exampleLists ??= loadBrewerLists(EXAMPLE_BREWER_DIR);
  return brewV5(client, model, req, deps, onStep, { system: V7_SYSTEM_PROMPT, examples: { lists: exampleLists, before } });
}

/** Harness v8: v5 plus played_with, so a brew learns a combo's mechanism from the decks that run it. */
export function brewV8(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, { system: V8_SYSTEM_PROMPT, extraTools: ["played_with"] });
}

/** Harness v9: v5 plus a mechanism-first step, no played_with (the control for v8). */
export function brewV9(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, { system: V9_SYSTEM_PROMPT });
}

/** Harness v10: lookup, mechanism step, and a win line the checker verifies. */
export function brewV10(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, { system: V10_SYSTEM_PROMPT, extraTools: ["played_with"], requireWinLine: true });
}

/** Harness v11: v10 plus exactly-60 and build-on-the-dominant-shell rules. */
export function brewV11(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, { system: V11_SYSTEM_PROMPT, extraTools: ["played_with"], requireWinLine: true, strictBrew: true });
}

/** Harness v12: v11 plus enablers in quantity for each requested card, and one send-back for outclassed cards. */
export function brewV12(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, { system: V12_SYSTEM_PROMPT, extraTools: ["played_with"], requireWinLine: true, strictBrew: true, requireNeeds: true });
}

/**
 * Harness v13: v12 with the card-quality note fixed (a rare deck's own staples
 * are not "outclassed") and partner hints attached for the reader. Same prompt as v12.
 */
export function brewV13(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, {
    system: V12_SYSTEM_PROMPT,
    extraTools: ["played_with"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
  });
}

/**
 * Harness v24 (2026-11-11): v13's brew with submit_deck's "needs" list widened from 6 entries to 16. Run
 * it on the date-correct card pool, like v22 (the runner's job). v12's rule asks for a needs entry for
 * every requested card in the deck, so a request naming more than 6 cards could never be submitted:
 * found on the idea-named test (holdout-idea-v1), where 5 of the first 11 decks were lost that way. For a
 * request naming 6 cards or fewer, the only difference from v22 is one number in the tool's schema.
 */
export function brewV24(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, {
    system: V12_SYSTEM_PROMPT,
    extraTools: ["played_with"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
    needsMax: 16,
  });
}

/**
 * Harness v25 (2026-11-14): v24 plus one send-back over stale spells the player didn't ask for: main-deck
 * spells no list in the format played in the last 90 days, released more than 180 days ago (stale.ts). From
 * the owner's first live brew, a Modern deck built on Lorwyn-era Faeries nobody plays ("the creature suite
 * is from like 2014"). The free check (scripts/stale-card-check.ts) found such cards right 17% of the time on
 * dev and 4% on the future test. Run it on the date-correct card pool, like v22 (the runner's job).
 */
export function brewV25(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, {
    system: V12_SYSTEM_PROMPT,
    extraTools: ["played_with"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
    needsMax: 16,
    staleCheck: true,
  });
}

/**
 * Harness v26 (2026-11-14): v25's stale check made firmer. v25 sent the deck back once and took a reason for
 * any card, so its first brew kept 4 Faerie Mastermind (with a reason) and 2 Damping Sphere (on the
 * resubmission, not rechecked), both in no recent Modern list. The owner, on that deck: "Still unplayed
 * cards", then "i dont think ALL unplayed unnammed card are bad, but probably just most of them". v26 checks
 * every submission (up to STALE_HARD_ROUNDS send-backs) and lets one such card, up to 4 copies, stay with a
 * reason: about what real decks play (stale.ts).
 */
export function brewV26(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, {
    system: V12_SYSTEM_PROMPT,
    extraTools: ["played_with"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
    needsMax: 16,
    staleCheck: true,
    staleHard: true,
  });
}

/** What submit_deck enforces from v27 on, in the brew and in a revision of it. */
const V27_CHECKS = {
  requireWinLine: true,
  strictBrew: true,
  requireNeeds: true,
  cardChecksV2: true,
  needsMax: 16,
  staleCheck: true,
  staleHard: true,
  fitCheck: true,
} satisfies Partial<ToolContext>;

/**
 * Harness v27 (2026-12-30): v26 plus one question about cards that work against their own deck (fit.ts).
 * v26 catches cards nobody plays; the owner's second live brew was a "big whiff" made of cards people do
 * play, that didn't fit each other. No model call of its own: at most one more submission. Run it on the
 * date-correct card pool, like v22 (the runner's job).
 */
export function brewV27(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, { system: V12_SYSTEM_PROMPT, extraTools: ["played_with"], ...V27_CHECKS });
}

/**
 * Harness v28 (2026-12-30): v27, then v19's test game and one revision. The game was dropped with v19 on
 * the automatic score (-0.4 on the same decks), but it is the only step the owner's blind panel leaned
 * towards (13 of 17 against v13's 10, not proven), and the live site never had it. The revision keeps
 * every v27 check, so a fix can't bring back a card nobody plays.
 */
export function brewV28(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return withTestGame(brewV27, V27_CHECKS, client, model, req, deps, onStep);
}

/**
 * Harness v29 (2026-12-30): v28, plus one question in the brew when a new idea was dropped into an existing
 * deck (borrowed.ts). In a blind test on a deck nobody had played before, four v28 brews found its kill and
 * all four put it in the same known prison deck, 42 to 51 of 60 cards from one list. The revision doesn't
 * ask again: it fixes the deck the brew settled on.
 */
export function brewV29(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  const build: typeof brewV13 = (c, m, r, d, step) => brewV5(c, m, r, d, step, { system: V12_SYSTEM_PROMPT, extraTools: ["played_with"], ...V27_CHECKS, borrowedCheck: true });
  return withTestGame(build, V27_CHECKS, client, model, req, deps, onStep);
}

/**
 * Harness v30 (2026-12-30): v29 with two changes from its first four brews. The unplayed-card limit sent back
 * both decks that left the old list, so such a deck may now keep up to OWN_BUILD_KEEP_CARDS with a reason
 * each, in the revision too. And the question is asked only when the win line needs a card no recent list in
 * the format plays, since v29's also spoke up on known decks with one new card.
 */
export function brewV30(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  const checks = { ...V27_CHECKS, ownBuildCheck: true };
  const build: typeof brewV13 = (c, m, r, d, step) => brewV5(c, m, r, d, step, { system: V12_SYSTEM_PROMPT, extraTools: ["played_with"], ...checks, borrowedCheck: true });
  return withTestGame(build, checks, client, model, req, deps, onStep);
}

/**
 * Harness v31 (2026-12-30): v30, with search results ordered by the format's own play. Since the first
 * version, search has been sorted by Commander popularity and cut at 20, a stopgap that was meant to go once
 * play rates arrived (BUILD_LOG, step 5). scripts/search-order-check.ts compares the orders.
 */
export function brewV31(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  const checks = { ...V27_CHECKS, ownBuildCheck: true, searchSort: "mixed" as const };
  const build: typeof brewV13 = (c, m, r, d, step) => brewV5(c, m, r, d, step, { system: V12_SYSTEM_PROMPT, extraTools: ["played_with"], ...checks, borrowedCheck: true });
  return withTestGame(build, checks, client, model, req, deps, onStep);
}

/**
 * Harness v32 (2026-12-30): v31, and after the borrowed question the brewer must search three function tags
 * and open two other strategies before it submits again. v31's saved searches showed it building from memory:
 * 49 of 50 searches were by rules text, none was for fast mana, and one brew answered the question without a
 * single search. The brew that came closest was the only one that opened another deck of the same kind.
 */
export function brewV32(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  const checks = { ...V27_CHECKS, ownBuildCheck: true, searchSort: "mixed" as const };
  const build: typeof brewV13 = (c, m, r, d, step) => brewV5(c, m, r, d, step, { system: V12_SYSTEM_PROMPT, extraTools: ["played_with"], ...checks, borrowedCheck: true, lookCheck: true });
  return withTestGame(build, checks, client, model, req, deps, onStep);
}

/**
 * Harness v23 (2026-11-10): v13's brew, then the usual color-fixing lands swapped in for the basic lands
 * the deck plays above the format's average (lands.ts swapUsualLands). The swap is code: no model call,
 * no tool, nothing added to the prompt. Run it on the date-correct card pool, like v22 (the runner's job).
 * Owner: "Yes, build it".
 */
export async function brewV23(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return withUsualLands(await brewV13(client, model, req, deps, onStep), deps);
}

/**
 * v23's last step on a finished brew: the same result with the lands swapped, the swap recorded, the
 * checker's warnings redone, and one line about it added to the brewer's notes. A result with no deck,
 * or a deck the swap leaves alone, comes back unchanged. On its own so a saved brew can be given the
 * step with no model call (scripts/compose-land-swap.ts).
 */
export function withUsualLands(r: BrewResult, deps: { index: CardIndex; data: DataSource }): BrewResult {
  if (!r.deck) return r;
  const swap = swapUsualLands(deps.index, deps.data, r.deck);
  if (!swap) return r;
  return {
    ...r,
    text: `${r.text}\n\n--- Lands ---\n${swap.note}`,
    deck: { ...r.deck, main: swap.main, warnings: swap.warnings },
    landSwap: { added: swap.added, cut: swap.cut, basics: swap.basics, usualBasics: swap.usualBasics, lists: swap.lists, firstMain: r.deck.main },
  };
}

/**
 * Harness v20 (2026-11-08): v13, plus a list of the little-played spells real decks run alongside the
 * requested cards, in the first message (borrow.ts). Aimed at Added: inventors borrow such spells from
 * other decks and most stay; the AI borrows fewer and most don't. Owner: "Yes, Haiku first".
 */
export function brewV20(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewWithBorrowList(client, model, req, deps, onStep, 20);
}

/**
 * Harness v21 (2026-11-08): v20 with only the list's top 5. On the dev decks the top 5 hold 21% of the
 * spells inventors borrowed against 33% for the top 20, at four times the density; Haiku played 2.4
 * listed cards per deck under v20 and 10% of them were borrowed spells.
 */
export function brewV21(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewWithBorrowList(client, model, req, deps, onStep, 5);
}

async function brewWithBorrowList(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep: ((step: number, note: string) => void) | undefined,
  size: number,
): Promise<BrewResult> {
  const key = req.format ? getFormat(req.format)?.key : undefined;
  const borrow = key ? borrowList(deps.index, deps.data, key, namedCards(deps.index, req.prompt), size) : [];
  const r = await brewV5(client, model, req, deps, onStep, {
    system: V12_SYSTEM_PROMPT,
    extraTools: ["played_with"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
    extraText: borrowText(req.format ?? "", borrow) ?? undefined,
  });
  return { ...r, borrow: borrow.map((c) => c.name) };
}

/** Harness v14: v13 plus mana_base, lands from real decks in the same colors. */
export function brewV14(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, {
    system: V14_SYSTEM_PROMPT,
    extraTools: ["played_with", "mana_base"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
  });
}

/** Harness v15: v13 plus format staples in the deck's colors and 4 copies of the cards the plan rests on. */
export function brewV15(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, {
    system: V15_SYSTEM_PROMPT,
    extraTools: ["played_with", "format_staples"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
    spellChecks: true,
  });
}

/** Harness v16: v13 plus the synergy shortlist tool. */
export function brewV16(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return brewV5(client, model, req, deps, onStep, {
    system: V16_SYSTEM_PROMPT,
    extraTools: ["played_with", "synergy_candidates"],
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
  });
}

/**
 * Harness v17: v13, then a reviewer that didn't build the deck flags cards
 * that don't serve the plan (wrong role, missing partner, unneeded package,
 * outclassed) using evidence from real decks about each card; the brewer then
 * fixes each flag or says why the card stays, and resubmits. Once.
 */
export async function brewV17(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
  /** v18: the reviewer also sees role evidence and may flag missing cards. */
  roles = false,
): Promise<BrewResult> {
  const started = Date.now();
  const first = await brewV13(client, model, req, deps, onStep);
  if (!first.deck) return first;
  const usage = { ...first.usage };
  let cost = first.costUsd;
  let reviewed: Awaited<ReturnType<typeof reviewDeck>>;
  try {
    reviewed = await reviewDeck(client, model, req, first.deck, deps, first.text, undefined, roles);
  } catch (err) {
    return { ...first, error: `review failed: ${(err as Error).message}` };
  }
  addUsage(usage, reviewed.usage);
  cost += reviewed.costUsd;
  const flags = reviewed.review.flags;
  if (!flags.length) return { ...first, usage, costUsd: Math.round(cost * 10000) / 10000, review: { flags, firstDeck: first.deck }, ms: Date.now() - started };

  const { stage: revised, deck } = await reviseBrew(
    client,
    model,
    req,
    deps,
    first.deck,
    `A reviewer who didn't build it flagged these cards${roles ? ' (for "missing card or role imbalance", the card named is one to add)' : ""}:\n${flags.map((f, i) => `${i + 1}. ${f.card} (${f.problem}): ${f.why} Suggested fix: ${f.fix}`).join("\n")}`,
    "For each flag, either make the fix (or a better one) or keep the card and say why in one line. Look up any new card with card_info. Then resubmit the whole deck with submit_deck (same rules: winLine, winTurn, needs, exactly 60). Final answer: what you changed and why, in a few lines.",
    onStep,
  );
  addUsage(usage, revised.usage);
  cost += costUsd(model, revised.usage);
  return {
    text: `${first.text}\n\n--- After review ---\n${revised.text}`,
    deck: deck ?? first.deck,
    toolCalls: [...first.toolCalls, ...revised.toolCalls.map((c) => ({ ...c, stage: "revise" }))],
    usage,
    costUsd: Math.round(cost * 10000) / 10000,
    steps: first.steps + revised.steps,
    stopReason: revised.stopReason,
    error: revised.error,
    ms: Date.now() - started,
    review: { flags, firstDeck: first.deck, ...(reviewed.roles ? { roles: reviewed.roles } : {}) },
  };
}

/**
 * Harness v18 (2026-10-22): v17, with the reviewer also seeing how the deck's
 * roles compare with real decks that lean on them (copies by mana value, and
 * the role's common cards this deck lacks), so it can flag what's missing, not
 * only what's wrong. Owner's Scapeshift note was the prompt for it; nothing in
 * it is about that deck.
 */
export function brewV18(client: Anthropic, model: ModelConfig, req: BrewRequest, deps: { index: CardIndex; data: DataSource }, onStep?: (step: number, note: string) => void) {
  return brewV17(client, model, req, deps, onStep, true);
}

/** A fresh revision conversation: the deck, what was found wrong with it, and the same tools and checks as the brew. */
export async function reviseBrew(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  deck: SubmittedDeck,
  findings: string,
  instruction: string,
  onStep?: (step: number, note: string) => void,
  /** The later harnesses' submit_deck checks, so a revision answers to the same rules as the brew. */
  checks: Partial<ToolContext> = {},
): Promise<{ stage: StageResult; deck: SubmittedDeck | null }> {
  const ctx: ToolContext = {
    ...deps,
    seen: new Set(),
    submitted: null,
    requireWinLine: true,
    strictBrew: true,
    requireNeeds: true,
    cardChecksV2: true,
    cardNoteRounds: 1,
    request: req.prompt,
    ownBuild: deck.ownBuild,
    ...checks,
  };
  for (const l of [...deck.main, ...deck.side]) ctx.seen.add(normalizeName(deps.index.getCard(l.name)?.name ?? l.name));
  const lines = (xs: { qty: number; name: string }[]) => xs.map((l) => `${l.qty} ${l.name}`).join("\n");
  const userText = [
    req.format ? `Format: ${req.format}` : "",
    `The player asked: ${req.prompt}`,
    `You built this deck:\n${lines(deck.main)}\n\nSideboard\n${lines(deck.side)}`,
    deck.winLine ? `Its win line: ${deck.winLine.map((w) => `${w.card} (${w.does})`).join(" -> ")}` : "",
    checks.fitCheck && deck.cardNoteResponses?.length ? `Reasons you gave for cards you kept (send them again in cardNoteResponses if those cards stay):\n${deck.cardNoteResponses.map((r) => `${r.id}: ${r.response}`).join("\n")}` : "",
    findings,
    instruction,
  ]
    .filter(Boolean)
    .join("\n\n");
  const stage = await runStage({
    client,
    model,
    system: V13_REVISE_SYSTEM,
    userText,
    tools: ["search_cards", "find_tags", "card_info", "played_with", "draw_odds", "check_deck", "submit_deck"],
    ctx,
    onStep,
    maxSteps: 20,
  });
  return { stage, deck: ctx.submitted };
}

/**
 * Harness v19 (2026-10-25): v13, then the AI plays the deck through one dealt
 * game against the format's most-played deck (playtest.ts), and the brewer
 * fixes or answers the top three problems. Replaces the v17/v18 reviewer, which
 * judged cards one at a time and moved no yardstick. Owner: "build the lean v19
 * on v13 (playtest instead of the reviewer, 1 game, top 3 problems)."
 */
export function brewV19(
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  return withTestGame(brewV13, {}, client, model, req, deps, onStep);
}

/** A brew, one dealt game with it, and one revision of the problems the game showed (v19, v28). */
async function withTestGame(
  build: typeof brewV13,
  checks: Partial<ToolContext>,
  client: Anthropic,
  model: ModelConfig,
  req: BrewRequest,
  deps: { index: CardIndex; data: DataSource },
  onStep?: (step: number, note: string) => void,
): Promise<BrewResult> {
  const started = Date.now();
  const first = await build(client, model, req, deps, onStep);
  if (!first.deck) return first;
  const usage = { ...first.usage };
  let cost = first.costUsd;
  let tested: Awaited<ReturnType<typeof playtestDeck>>;
  try {
    tested = await playtestDeck(client, model, req, first.deck, deps);
  } catch (err) {
    return { ...first, error: `playtest failed: ${(err as Error).message}` };
  }
  addUsage(usage, tested.usage);
  cost += tested.costUsd;
  const problems = tested.report.problems.slice(0, 3);
  const playtest = { opponent: tested.opponent, seed: tested.seed, game: tested.report.game, problems, firstDeck: first.deck };
  if (!problems.length) return { ...first, usage, costUsd: Math.round(cost * 10000) / 10000, playtest, ms: Date.now() - started };

  const { stage: revised, deck } = await reviseBrew(
    client,
    model,
    req,
    deps,
    first.deck,
    `You played it in a test game against ${tested.opponent}, the most-played deck in the format. The problems that hurt it most:\n${problems.map((p, i) => `${i + 1}. ${p.problem} Suggested fix: ${p.fix}`).join("\n")}`,
    "For each problem, either fix it (the suggested fix or a better one) or keep the deck as it is and say why in one line. Fix the deck's own plan first; don't fill it with cards for this one matchup. Look up any new card with card_info. Then resubmit the whole deck with submit_deck (same rules: winLine, winTurn, needs, exactly 60). Final answer: what you changed and why, in a few lines.",
    onStep,
    checks,
  );
  addUsage(usage, revised.usage);
  cost += costUsd(model, revised.usage);
  return {
    text: `${first.text}\n\n--- After playtest ---\n${revised.text}`,
    deck: deck ?? first.deck,
    toolCalls: [...first.toolCalls, ...revised.toolCalls.map((c) => ({ ...c, stage: "revise" }))],
    usage,
    costUsd: Math.round(cost * 10000) / 10000,
    steps: first.steps + revised.steps,
    stopReason: revised.stopReason,
    error: revised.error,
    ms: Date.now() - started,
    playtest,
  };
}

const V13_REVISE_SYSTEM = `You revise a Magic: The Gathering brew you built, after a review. The player's request and your plan stay the same; you are fixing specific cards. Every card fact you state must come from a tool result. Every card you add must be looked up with card_info first. The deck must stay legal and keep its line to the win.`;
