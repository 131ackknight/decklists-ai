/**
 * Does feedback make a finished brew better, and does it matter who gives it? (2026-12-31)
 *
 *   pnpm exec tsx scripts/feedback-test.ts --arm again|critic|coach|bold|scout [--test holdout-v2] [--from holdout-v22-claude-opus-5-5.json] [--items id,id] [--max-usd 8] [--dry]
 *   pnpm exec tsx scripts/feedback-test.ts --score <result file> [...]
 *
 * Each saved brew goes back to its own model once, with the same tools and checks (reviseBrew). Only the
 * feedback differs:
 *   again   nothing but "look again": what a second attempt is worth by itself
 *   critic  up to three notes from a call that didn't build the deck and sees only the deck
 *   coach   up to three notes from a call that also sees the lists players settled on. THIS IS THE ANSWER KEY:
 *           a ceiling, never something to ship. It may not name a card the deck doesn't play, so it tells
 *           the brewer what is wrong, like a good player would, and not what to copy.
 *
 * Round 2, after the critic only trimmed counts (+0.0) while the coach named the wrong package (+5.4):
 *   bold    the critic, told to question the plan first: weakest package, what should do that job, what's missing
 *   scout   bold, with the brewer's lookup tools on data from before the deck's date, told to compare first
 * Neither sees the answer key. A round 2 arm is progress if its Added gain over "again" is 2 or more with its
 * range above zero; the better one goes to the future test. Neither under 2 over "again" = the critic is the wall.
 *
 * --taste (2027-01-01): the owner's own prompts, for a blind verdict instead of a score. Takes v26 brews made
 * today (--from), uses today's card pool and lists, and holds the revision to v26's submit checks.
 *
 * RULE, written before any run (dev, 21 decks, the revised deck against the same deck before):
 *   - "coach" is a big jump if Added rises 5 or more with its 95% range above zero. Then feedback can carry
 *     the brewer, and the work is a critic that gets closer to the coach.
 *   - If coach's gain is under 2, or its range includes zero, a feedback loop won't be a step
 *     change however good the critic is, and this line of work stops.
 *   - In between: worth something, but not the step the owner asked for.
 *   - "critic" counts only for what it adds over "again".
 * A deck whose revision fails stays as built and counts as no change.
 */
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { loadCardIndex } from "../src/cards/load";
import { loadStandardWindows } from "../src/cards/standard";
import { FileDataSource } from "../src/data/source";
import { costUsd, MODELS, usageOf } from "../src/harness/models";
import { reviseBrew, runStage } from "../src/harness/run";
import type { SubmittedDeck, ToolContext } from "../src/harness/tools";
import { dataFingerprint, recordRun } from "../evals/register";
import { namesIn } from "../evals/names";
import { pairedGain } from "../evals/protocol";
import { isLand, isNearCopy, round4Items, toCounts, type Line } from "../evals/round4/items";
import { addedScore, earlierLists, futureLists, legalOnDateView, loadLists, overlap, settledLists, type Counts, type RefList } from "../evals/score";
import { testById } from "../evals/tests";

try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local: rely on the environment.
}

const DIR = "evals/results/round4/";
const arg = (name: string, fallback: string) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : fallback);
const Notes = z.object({ notes: z.array(z.string()) });
const NOTE_STYLE =
  "Write at most three notes, most important first, each one or two plain sentences, the way a strong player talks to a friend about their list: which card or part is wrong for this deck, and why. Skip anything that is only a matter of taste. If the deck is right as it is, return no notes.";
const BOLD_STYLE = [
  "Judge the plan before the cards. Work out, in this order: how this deck really wins and on what turn; which group of cards does least for that, even if each is a fine card, or belongs to some other deck's plan; what job those slots should do instead, and what kind of card does it best; and what the deck is missing that its key cards need.",
  "Be ready to say that a whole package, a second plan or the way it finishes is wrong. The builder has already checked single cards and counts, so don't write about one copy, the land count or small swaps unless nothing bigger is wrong.",
  "Write at most three notes, most important first, each two or three plain sentences: what is wrong, why it matters for this plan, and what should take the slots. Name replacement cards only if you are sure they exist and are legal; describing the job is fine.",
].join(" ");
const SCOUT_STYLE =
  "Before you judge, look things up; every list and figure you get is from before this deck's date. See what decks with these key cards, or with the same plan, really play (played_with, archetype, reference_list), and search by what a card does for options the builder missed (find_tags, search_cards). Real lists are evidence, not a target: this is meant to be a new deck, so don't push it back into an old one. When you are done, answer with only the notes, each on its own line starting with NOTE:";
const COACH_RULE =
  "You also see how often the players who later tuned this deck ran each card. Use it to find what matters most in the difference. You may name cards in the deck above. Never name a card that isn't in it, and don't mention these figures or that you saw other lists: describe what the deck is short of in general terms.";
const INSTRUCTION =
  "Think about what the deck needs to win, then make the changes that help most: swap cards, change numbers or fix the mana. Follow a note where it is right, and keep a card and say why where it isn't. Look up any new card with card_info. Then resubmit the whole deck with submit_deck (same rules: winLine, winTurn, needs, exactly 60). Final answer: what you changed and why, in a few lines.";

interface Saved { id: string; deck: SubmittedDeck | null }
interface Row { id: string; before: Line[]; after: Line[]; revised: boolean; notes: string[]; dropped: string[]; costUsd: number; error?: string | null; side?: Line[]; winLine?: SubmittedDeck["winLine"]; why?: string }

async function main() {
  const index = loadCardIndex();
  const all = new Map(round4Items(index).map((it) => [it.id, it]));
  const lists = loadLists(String(testById("tuning-v1").params.dataThrough));
  const cache = new Map<RefList, Counts>();
  const countsOf = (l: RefList) => cache.get(l) ?? cache.set(l, toCounts(index, l.main)).get(l)!;
  const nameOf = (k: string) => index.getCard(k)?.name ?? k;
  const settledOf = (id: string) => {
    const t = all.get(id)!.target!;
    return id.startsWith("future-") ? futureLists(index, lists, t).settled : settledLists(index, lists, t, 30, 90);
  };

  const score = (files: string[]) => {
    const view = legalOnDateView(index, lists, countsOf);
    const runs = files.map((f) => ({ arm: f.split("/").pop()!.replace(/\.json$/, ""), rows: JSON.parse(readFileSync(f, "utf8")).results as Row[] }));
    const s = (g: { gain: number; lo: number; hi: number; n: number }) => `${g.gain >= 0 ? "+" : ""}${g.gain.toFixed(1)} (${g.lo.toFixed(1)} to ${g.hi.toFixed(1)}, ${g.n} decks)`;
    const gains = new Map<string, Map<string, number>>();
    for (const { arm, rows } of runs) {
      const [before, after, mBefore, mAfter, spells] = Array.from({ length: 5 }, () => new Map<string, number>());
      let changed = 0;
      for (const r of rows) {
        const it = all.get(r.id)!;
        const date = it.before ?? it.target!.firstSeen;
        const settled = settledOf(r.id);
        const earlier = earlierLists(lists, it.target!.format, date, countsOf);
        const [b, a] = [toCounts(index, r.before), toCounts(index, r.after)];
        const see = (d: Counts) => view(d, it.target!.format, date);
        const [x, y] = [addedScore(b, settled, earlier, see), addedScore(a, settled, earlier, see)];
        before.set(r.id, x.added);
        after.set(r.id, y.added);
        mBefore.set(r.id, x.match);
        mAfter.set(r.id, y.match);
        const only = (d: Counts) => new Map([...see(d)].filter(([k]) => !isLand(index, k)));
        spells.set(r.id, settled.reduce((n, l) => n + overlap(only(a), l) - overlap(only(b), l), 0) / settled.length);
        changed += 60 - overlap(a, b);
      }
      gains.set(arm, new Map([...after].map(([id, v]) => [id, v - before.get(id)!])));
      const zero = new Map([...spells.keys()].map((k) => [k, 0]));
      console.log(`\n${arm}: ${rows.filter((r) => r.revised).length} of ${rows.length} revised, ${(changed / rows.length).toFixed(1)} cards changed a deck, ${(rows.reduce((n, r) => n + r.notes.length, 0) / rows.length).toFixed(1)} notes a deck, $${rows.reduce((n, r) => n + r.costUsd, 0).toFixed(2)}`);
      console.log(`  Added    ${s(pairedGain([after], [before]))}\n  Match %  ${s(pairedGain([mAfter], [mBefore]))}\n  Spell copies shared ${s(pairedGain([spells], [zero]))}`);
      for (const [id, g] of gains.get(arm)!) console.log(`    ${id.padEnd(36)} ${g >= 0 ? "+" : ""}${g.toFixed(1)}`);
    }
    const [first, ...rest] = [...gains];
    for (const [arm, g] of rest) console.log(`\n${arm} over ${first[0]}: Added ${s(pairedGain([g], [first[1]]))}`);
  };
  if (process.argv.includes("--score")) return score(process.argv.slice(process.argv.indexOf("--score") + 1));

  const arm = arg("arm", "");
  if (!["again", "critic", "coach", "bold", "scout"].includes(arm)) throw new Error("--arm again|critic|coach|bold|scout");
  const taste = process.argv.includes("--taste");
  if (taste && arm === "coach") throw new Error("no answer key exists for the owner's prompts");
  const test = taste ? null : testById(arg("test", "holdout-v2"));
  const from = arg("from", "holdout-v22-claude-opus-5-5.json");
  const model = MODELS[arg("model", "claude-opus-5-5")];
  const criticModel = MODELS[arg("critic-model", model.id)];
  const maxUsd = Number(arg("max-usd", "8"));
  const only = arg("items", "").split(",").filter(Boolean);
  const tag = arg("tag", "");
  const out = `${DIR}feedback-${arm}-${from.replace(/\.json$/, "")}${tag ? `-${tag}` : ""}.json`;
  const saved = (JSON.parse(readFileSync(DIR + from, "utf8")).results as Saved[]).filter((r) => r?.deck && (!test || test.items.includes(r.id)) && (!only.length || only.includes(r.id)));
  const rows: Row[] = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")).results : [];
  const todo = saved.filter((d) => !rows.some((r) => r.id === d.id));
  console.log(`${arm}: ${todo.length} of ${saved.length} decks to do, ${model.id}${arm === "again" ? "" : `, notes by ${criticModel.id}`}, cap $${maxUsd} -> ${out}`);

  const history = await FileDataSource.load("data/reference-lists-all.jsonl", index);
  const today = taste ? await FileDataSource.load("data/reference-lists.jsonl", index) : null;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? "dry" });
  const deckText = (d: SubmittedDeck, cards: typeof index) =>
    d.main.map((l) => { const c = cards.getCard(l.name) ?? index.getCard(l.name); return c ? `${l.qty} ${c.name} | ${c.manaCost} ${c.typeLine}: ${c.text}` : `${l.qty} ${l.name}`; }).join("\n");
  const played = (id: string) => {
    const settled = settledOf(id);
    const sum = new Map<string, number>();
    for (const l of settled) for (const [k, q] of l) sum.set(k, (sum.get(k) ?? 0) + q / settled.length);
    return [...sum].filter(([, q]) => q >= 0.5).sort((a, b) => b[1] - a[1]);
  };
  const ask = (d: Saved, pool: typeof index) => {
    const it = all.get(d.id)!;
    return [
      `Format: ${it.format}.${it.before ? ` Date: ${it.before}.` : ""}`,
      `The player asked: ${it.prompt}`,
      `The deck (every card is checked as real and legal in the format on that date):\n${deckText(d.deck!, pool)}`,
      d.deck!.side.length ? `Sideboard: ${d.deck!.side.map((l) => `${l.qty} ${l.name}`).join(", ")}. Judge the main deck.` : "",
      d.deck!.winLine ? `Its win line: ${d.deck!.winLine.map((w) => `${w.card} (${w.does})`).join(" -> ")}` : "",
      arm === "coach" ? `${COACH_RULE}\nAverage copies in the tuned lists:\n${played(d.id).map(([k, q]) => `${q.toFixed(1)} ${nameOf(k)}`).join("\n")}` : "",
      arm === "bold" || arm === "scout" ? BOLD_STYLE : NOTE_STYLE,
      arm === "scout" ? SCOUT_STYLE : "",
    ].filter(Boolean).join("\n\n");
  };
  if (process.argv.includes("--dry")) {
    for (const d of saved) console.log(taste ? d.id : `${d.id.padEnd(36)} ${settledOf(d.id).length} settled lists, ${played(d.id).length} cards in the key`);
    if (arm !== "again" && saved[0]) console.log(`\n${ask(saved[0], index)}`);
    return;
  }

  let spent = rows.reduce((n, r) => n + r.costUsd, 0);
  const run = { script: "feedback-test", file: out, tests: [], harness: `feedback-${arm}`, model: model.id, tag, data: dataFingerprint() };
  const started = recordRun({ event: "started", ...run, items: saved.length });
  const save = () => writeFileSync(out, JSON.stringify({ ranAt: new Date().toISOString(), arm, test: test?.id ?? "taste", from, model: model.id, criticModel: criticModel.id, complete: rows.length === saved.length, results: rows }, null, 1));
  const CRITIC = "You are a strong Magic: The Gathering player looking over a deck that someone else built.";
  /** The notes on a deck; the cost goes on its row even when the call fails. */
  async function writeNotes(d: Saved, pool: typeof index, deps: Pick<ToolContext, "index" | "data">, row: Row): Promise<string[]> {
    if (arm === "scout") {
      const ctx: ToolContext = { ...deps, seen: new Set(), submitted: null };
      const stage = await runStage({ client, model: criticModel, system: CRITIC, userText: ask(d, pool), tools: ["played_with", "archetype", "reference_list", "find_tags", "search_cards", "card_info"], ctx, maxSteps: 15 });
      row.costUsd += costUsd(criticModel, stage.usage);
      const notes = [...stage.text.matchAll(/^\W*NOTE:\W*(.+)$/gm)].map((m) => m[1].trim());
      if (stage.error || !notes.length) throw new Error(`no notes (${stage.error ?? stage.stopReason})`);
      return notes;
    }
    const msg = await client.messages.parse({
      model: criticModel.id,
      max_tokens: 16000,
      system: CRITIC,
      messages: [{ role: "user", content: ask(d, pool) }],
      output_config: { effort: "high", format: zodOutputFormat(Notes) },
    });
    row.costUsd += costUsd(criticModel, usageOf(criticModel, msg.usage));
    if (!msg.parsed_output) throw new Error(`no notes (${msg.stop_reason})`);
    return msg.parsed_output.notes;
  }
  let next = 0;
  async function worker() {
    for (let i = next++; i < todo.length && spent < maxUsd; i = next++) {
      const d = todo[i];
      const it = all.get(d.id)!;
      if (!today && !it.before) throw new Error(`${it.id} has no date: use --taste`);
      const pool = today ? index : index.asOf(it.before!, history.cardsPlayedThrough(it.before!), loadStandardWindows());
      const deps = { index: pool, data: today ?? history.cut(it.before!, pool, (l) => isNearCopy(index, it, l.main)) };
      const row: Row = { id: d.id, before: d.deck!.main, after: d.deck!.main, revised: false, notes: [], dropped: [], costUsd: 0 };
      try {
        if (arm !== "again") {
          const notes = await writeNotes(d, pool, deps, row);
          // The coach must not hand over the answer: a note naming a tuned list's card that the deck lacks is dropped.
          const mine = new Set([...toCounts(index, d.deck!.main).keys(), ...toCounts(index, d.deck!.side).keys()]);
          const secret = arm === "coach" ? [...new Set(settledOf(d.id).flatMap((l) => [...l.keys()]))].filter((k) => !mine.has(k) && !/\bBasic\b/.test(index.getCard(k)?.typeLine ?? "")).map(nameOf) : [];
          for (const n of notes.slice(0, 3)) (namesIn(n, secret).length ? row.dropped : row.notes).push(n);
        }
        if (arm === "again" || row.notes.length) {
          const findings = arm === "again" ? "Look over the deck again." : `A strong player looked it over and said:\n${row.notes.map((n, j) => `${j + 1}. ${n}`).join("\n")}`;
          const { stage, deck } = await reviseBrew(client, model, { prompt: it.prompt, format: it.format }, deps, d.deck!, findings, INSTRUCTION, undefined, { needsMax: 16, ...(taste ? { staleCheck: true, staleHard: true } : {}) });
          row.costUsd += costUsd(model, stage.usage);
          row.error = stage.error;
          if (deck) Object.assign(row, { after: deck.main, side: deck.side, winLine: deck.winLine, why: stage.text, revised: true });
        }
      } catch (err) {
        row.error = (err as Error).message;
      }
      spent += row.costUsd;
      // An API failure is not a result: leave the deck out so the next run picks it up.
      if (row.error && !row.revised) {
        console.log(`${d.id}: FAILED, not saved: ${row.error} ($${row.costUsd.toFixed(3)} spent)`);
        continue;
      }
      rows.push(row);
      save();
      console.log(`${d.id.padEnd(36)} ${row.revised ? `${60 - overlap(toCounts(index, row.before), toCounts(index, row.after))} cards changed` : "kept"}, ${row.notes.length} notes${row.dropped.length ? ` (${row.dropped.length} dropped)` : ""}, $${row.costUsd.toFixed(3)} [total $${spent.toFixed(2)}]`);
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  recordRun({ event: "finished", ...run, items: rows.length, decks: rows.filter((r) => r.revised).length, costUsd: Math.round(spent * 10000) / 10000, complete: rows.length === saved.length, commit: started.commit, dirty: started.dirty });
  console.log(`total $${spent.toFixed(2)}, ${rows.length} of ${saved.length} decks done`);
}

main().catch((e) => { console.error(e); process.exit(1); });
