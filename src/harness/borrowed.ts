import type { CardIndex } from "@/cards/card-index";
import { normalizeName } from "@/cards/names";
import type { DataSource, QtyName } from "@/data/source";
import { staleUnnamed } from "./stale";

/** A deck this much one existing list is a near copy: 3% of inventors' own first lists are, 35% of v13's (PROGRESS.md section 2f). */
export const BORROWED_RATE = 0.65;
/**
 * Harness v30: unplayed cards a deck may keep, each with a reason, once it has left the list it was borrowed
 * from. Real lists under 50% of any earlier list play 2.6 on average and 68% play more than one; lists over
 * 65% almost never play any (scripts/own-build-check.ts, 25 and 2,631 lists).
 */
export const OWN_BUILD_KEEP_CARDS = 3;
/** Harness v32: what a brew must look at after the borrowed question, before it may submit again. */
export const LOOK_STRATEGIES = 2;
export const LOOK_TAG_SEARCHES = 3;
/** How often a submission is sent back for not having looked, so a brew is never lost to it. */
export const LOOK_ROUNDS = 2;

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
  /** v30: only when a new card is played by no recent list in the format; a known deck with one more known or newly printed card is still that deck. */
  unplayedOnly = false,
): { strategy: string; date: string; shared: number; size: number; newCards: string[] } | null {
  const copy = data.copyRate(format, main);
  if (!copy || copy.rate < BORROWED_RATE) return null;
  const { strategy, date } = copy.closest;
  if (request.toLowerCase().includes(strategy.toLowerCase())) return null; // the player asked for that deck
  const canon = (n: string) => normalizeName(index.getCard(n)?.name ?? n);
  const theirs = new Set(data.recentLists(format).filter((l) => l.strategy === strategy).flatMap((l) => l.main.map((c) => canon(c.name))));
  const newCards = [...new Set(winLine.map((w) => index.getCard(w.card)?.name ?? w.card))].filter((n) => !theirs.has(canon(n)));
  if (unplayedOnly && !staleUnnamed(index, data, format, newCards.map((name) => ({ name, qty: 1 })), "").length) return null;
  if (!newCards.length) return null;
  const size = main.reduce((n, l) => n + l.qty, 0);
  return { strategy, date, shared: Math.round(copy.rate * size), size, newCards };
}
