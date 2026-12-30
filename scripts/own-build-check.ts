/**
 * Unplayed cards in real decks, by how much of the deck is one earlier list. Free: no model call.
 *
 *   pnpm exec tsx scripts/own-build-check.ts [--per 400]
 *
 * v26 lets a brew keep one card nobody in the format plays, because real decks play about 1.3. v29's first
 * brews showed that limit undoing decks that had just left an existing list. This asks whether real decks that
 * resemble no earlier list play more: for the newest --per lists of each format, the closest list of the 90
 * days before, and the nonland cards none of those lists play, released over 180 days before.
 */
import { loadCardIndex } from "../src/cards/load";
import { testById } from "../evals/tests";
import { isLand, toCounts } from "../evals/round4/items";
import { loadLists, type Counts, type RefList } from "../evals/score";

const i = process.argv.indexOf("--per");
const per = i > 0 ? Number(process.argv[i + 1]) : 400;
const DAY = 86_400_000;
const index = loadCardIndex();
const lists = loadLists(String(testById("tuning-v1").params.dataThrough));
const byFormat = new Map<string, { l: RefList; t: number; c: Counts }[]>();
for (const l of lists) {
  if (l.format === "duel") continue;
  if (!byFormat.has(l.format)) byFormat.set(l.format, []);
  byFormat.get(l.format)!.push({ l, t: Date.parse(l.date), c: toCounts(index, l.main) });
}
const BANDS: [string, number, number][] = [["65% or more", 0.65, 2], ["50 to 65%", 0.5, 0.65], ["under 50%", 0, 0.5]];
const rows: { format: string; rate: number; stale: number; copies: number }[] = [];
for (const [format, all] of byFormat) {
  all.sort((a, b) => b.t - a.t);
  for (const x of all.slice(0, per)) {
    const before = all.filter((y) => y.t < x.t && y.t >= x.t - 90 * DAY);
    if (before.length < 50) continue;
    const size = [...x.c.values()].reduce((a, b) => a + b, 0);
    if (size !== 60) continue;
    const played = new Set(before.flatMap((y) => [...y.c.keys()]));
    const rate = Math.max(...before.map((y) => [...x.c].reduce((n, [k, q]) => n + Math.min(q, y.c.get(k) ?? 0), 0))) / size;
    const stale = [...x.c].filter(([k]) => {
      const released = index.getCard(k)?.released;
      return !isLand(index, k) && !played.has(k) && (!released || Date.parse(released) < x.t - 180 * DAY);
    });
    rows.push({ format, rate, stale: stale.length, copies: stale.reduce((n, [, q]) => n + q, 0) });
  }
}
const pct = (xs: number[], p: number) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(p * xs.length))];
const report = (label: string, sub: typeof rows) => {
  console.log(`\n${label}: ${sub.length} lists`);
  for (const [name, lo, hi] of BANDS) {
    const b = sub.filter((r) => r.rate >= lo && r.rate < hi);
    if (!b.length) continue;
    const s = b.map((r) => r.stale);
    const mean = (xs: number[]) => (xs.reduce((a, c) => a + c, 0) / xs.length).toFixed(2);
    console.log(`  closest earlier list ${name.padEnd(12)} ${String(b.length).padStart(5)} lists | unplayed cards: mean ${mean(s)}, median ${pct(s, 0.5)}, p75 ${pct(s, 0.75)}, p90 ${pct(s, 0.9)} | copies ${mean(b.map((r) => r.copies))} | over one card ${((100 * s.filter((n) => n > 1).length) / b.length).toFixed(0)}%, over three ${((100 * s.filter((n) => n > 3).length) / b.length).toFixed(0)}%`);
  }
};
report("Every format", rows);
for (const f of byFormat.keys()) if (rows.some((r) => r.format === f)) report(f, rows.filter((r) => r.format === f));
