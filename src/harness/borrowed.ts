import type { CardIndex } from "@/cards/card-index";
import { normalizeName } from "@/cards/names";
import type { DataSource, QtyName } from "@/data/source";

/** A deck this much one existing list is a near copy: 3% of inventors' own first lists are, 35% of v13's (PROGRESS.md section 2f). */
export const BORROWED_RATE = 0.65;

/**
 * Harness v29: a new idea dropped into an old deck. v6 capped every brew's copy rate and the owner preferred
 * the version without the cap 3-0, so this only speaks when both hold: the deck is mostly one real list, and
 * its win line needs a card that no recent list of that strategy plays. Then the proven deck was proven at
 * something else, and its other cards were never chosen for this plan.
 */
export function borrowedDeck(
  index: CardIndex,
  data: DataSource,
  format: string,
  main: QtyName[],
  winLine: { card: string }[],
  request: string,
): { strategy: string; date: string; shared: number; size: number; newCards: string[] } | null {
  const copy = data.copyRate(format, main);
  if (!copy || copy.rate < BORROWED_RATE) return null;
  const { strategy, date } = copy.closest;
  if (request.toLowerCase().includes(strategy.toLowerCase())) return null; // the player asked for that deck
  const canon = (n: string) => normalizeName(index.getCard(n)?.name ?? n);
  const theirs = new Set(data.recentLists(format).filter((l) => l.strategy === strategy).flatMap((l) => l.main.map((c) => canon(c.name))));
  const newCards = [...new Set(winLine.map((w) => index.getCard(w.card)?.name ?? w.card))].filter((n) => !theirs.has(canon(n)));
  if (!newCards.length) return null;
  const size = main.reduce((n, l) => n + l.qty, 0);
  return { strategy, date, shared: Math.round(copy.rate * size), size, newCards };
}
