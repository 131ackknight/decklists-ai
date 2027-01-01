/**
 * How often the v27 check (src/harness/fit.ts) speaks up on saved brews and on real players' lists. Free: no model call.
 *
 *   pnpm exec tsx scripts/fit-check.ts [--index path/to/card-index.json] [--decks]
 *
 * Real lists are evals/brewers/lists. A check that flags real decks about as often as brews is only a
 * question to ask, not evidence the brew is wrong. --decks prints every note.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { CardIndex } from "../src/cards/card-index";
import { CARD_INDEX_PATH } from "../src/cards/load";
import type { QtyName } from "../src/data/source";
import { fitNotes, type FitKind } from "../src/harness/fit";

const arg = (name: string) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : undefined);
const index = new CardIndex(JSON.parse(readFileSync(arg("index") ?? CARD_INDEX_PATH, "utf8")));
const RESULTS = "evals/results/round4";

interface Row { group: string; format: string; label: string; main: QtyName[] }
const rows: Row[] = [];
for (const f of readdirSync(RESULTS)) {
  // The brewer from v13 on, on Opus: the versions whose decks are close to what the site builds.
  const v = f.match(/-(v(?:13|19|22|24|25|26))-claude-opus-5-5.*\.json$/)?.[1];
  if (!v) continue;
  const { results } = JSON.parse(readFileSync(path.join(RESULTS, f), "utf8"));
  if (!Array.isArray(results)) continue;
  for (const r of results) if (r.deck?.main) rows.push({ group: "brews", format: String(r.deck.format).toLowerCase(), label: `${v} ${r.id ?? r.prompt}`, main: r.deck.main });
}
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
for (const f of walk("evals/brewers/lists")) {
  if (!f.endsWith(".json")) continue;
  const d = JSON.parse(readFileSync(f, "utf8"));
  if (d.main) rows.push({ group: "real", format: String(d.format).toLowerCase(), label: d.label ?? f, main: d.main });
}

const kinds: FitKind[] = ["stays-tapped", "gives-away", "hits-own-creatures", "hits-own-lands", "hits-own-nonbasics", "starves-own-mana"];
const unknown = new Set(rows.flatMap((r) => r.main.map((l) => l.name)).filter((n) => !index.getCard(n)));
console.log(`cards not in the index: ${unknown.size}${unknown.size ? ` (${[...unknown].slice(0, 10).join(", ")})` : ""}`);
for (const group of ["brews", "real"]) {
  const mine = rows.filter((r) => r.group === group).map((r) => ({ ...r, notes: fitNotes(index, r.main) }));
  const hit = mine.filter((r) => r.notes.length);
  console.log(`\n${group}: ${hit.length} of ${mine.length} decks get a note (${mine.length ? Math.round((hit.length / mine.length) * 100) : 0}%)`);
  for (const k of kinds) console.log(`  ${k}: ${mine.filter((r) => r.notes.some((n) => n.kind === k)).length} decks`);
  if (process.argv.includes("--decks")) for (const r of hit) for (const n of r.notes) console.log(`  [${r.format}] ${r.label}: ${n.message}`);
}
