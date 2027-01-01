/**
 * Which order should search_cards return its results in? Free: no model call.
 *
 *   pnpm exec tsx scripts/search-order-check.ts [--per 400]
 *
 * Search shows 20 results, ordered by Commander popularity. This takes real lists under 65% of any list from
 * the 90 days before them (the newest --per of each format), and for each nonland card searches each of its
 * function tags in the deck's colors. It counts how often the card is in the 20 shown, with plays counted
 * only from the lists before that deck. Searches with 20 results or fewer show everything, so they are left out.
 */
import { loadCardIndex } from "../src/cards/load";
import { searchCards, type SearchSort } from "../src/cards/search";
import type { Card } from "../src/cards/types";
import { testById } from "../evals/tests";
import { isLand, toCounts } from "../evals/round4/items";
import { loadLists, type Counts, type RefList } from "../evals/score";

const at = process.argv.indexOf("--per");
const per = at > 0 ? Number(process.argv[at + 1]) : 400;
const DAY = 86_400_000;
const SORTS: SearchSort[] = ["commander", "played", "mixed"];
const index = loadCardIndex();
const keyOf = (c: Card) => [...toCounts(index, [{ name: c.name, qty: 1 }]).keys()][0];
const byFormat = new Map<string, { l: RefList; t: number; c: Counts }[]>();
for (const l of loadLists(String(testById("tuning-v1").params.dataThrough))) {
  if (l.format === "duel") continue;
  if (!byFormat.has(l.format)) byFormat.set(l.format, []);
  byFormat.get(l.format)!.push({ l, t: Date.parse(l.date), c: toCounts(index, l.main) });
}
type Tally = { n: number; shown: Record<SearchSort, number> };
const fresh = (): Tally => ({ n: 0, shown: { commander: 0, played: 0, mixed: 0 } });
/** By search, and by card (shown by at least one of its tags). */
const rows = new Map<string, Tally>();
const add = (label: string, shown: Record<SearchSort, boolean>) => {
  const r = rows.get(label) ?? rows.set(label, fresh()).get(label)!;
  r.n++;
  for (const s of SORTS) if (shown[s]) r.shown[s]++;
};
let decks = 0;
for (const [format, all] of byFormat) {
  all.sort((a, b) => b.t - a.t);
  for (const x of all.slice(0, per)) {
    const before = all.filter((y) => y.t < x.t && y.t >= x.t - 90 * DAY);
    const size = [...x.c.values()].reduce((a, b) => a + b, 0);
    if (before.length < 50 || size !== 60) continue;
    const rate = Math.max(...before.map((y) => [...x.c].reduce((n, [k, q]) => n + Math.min(q, y.c.get(k) ?? 0), 0))) / size;
    if (rate >= 0.65) continue;
    decks++;
    const counts = new Map<string, number>();
    for (const y of before) for (const k of y.c.keys()) counts.set(k, (counts.get(k) ?? 0) + 1);
    const plays = (c: Card) => counts.get(keyOf(c)) ?? 0;
    const spells = [...x.c.keys()].filter((k) => !isLand(index, k)).map((k) => index.getCard(k)).filter((c): c is Card => !!c);
    const colors = [...new Set(spells.flatMap((c) => c.colors))] as ("W" | "U" | "B" | "R" | "G")[];
    for (const card of spells) {
      const kind = plays(card) ? "played before" : "not played before";
      const any = { commander: false, played: false, mixed: false };
      let counted = false;
      for (const tag of new Set(card.tags)) {
        const query = { format, colors, tags: [tag] };
        const results = Object.fromEntries(SORTS.map((s) => [s, searchCards(index, query, s, plays)])) as Record<SearchSort, ReturnType<typeof searchCards>>;
        if (results.commander.total <= 20) continue;
        counted = true;
        const shown = Object.fromEntries(SORTS.map((s) => [s, results[s].cards.some((c) => c.name === card.name)])) as Record<SearchSort, boolean>;
        for (const s of SORTS) any[s] ||= shown[s];
        add("searches, every card", shown);
        add(`searches, cards ${kind}`, shown);
      }
      if (!counted) continue;
      add("cards, every card", any);
      add(`cards, ${kind}`, any);
      if (format === "premodern") add("cards, Premodern", any);
    }
  }
}
console.log(`${decks} real lists under 65% of any earlier list. Share shown in the first 20 results:\n`);
for (const [label, r] of [...rows].sort()) console.log(`${label.padEnd(36)} ${String(r.n).padStart(6)} | ${SORTS.map((s) => `${s} ${((100 * r.shown[s]) / r.n).toFixed(0)}%`).join(" | ")}`);
