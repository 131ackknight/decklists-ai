import type { CardIndex } from "@/cards/card-index";
import type { Card } from "@/cards/types";
import type { QtyName } from "@/data/source";

/**
 * Harness v27: cards that work against their own deck. The owner on a live brew whose every card is played
 * in the format: a big creature with no way to untap it, a creature given away "for basically no reason",
 * and lock pieces that starve the deck's own threats. Each is written on the cards, so code reads the rules
 * text and counts what it touches in this deck. Generic: patterns of rules text, no card names. The note
 * is a question, not a verdict (real decks play such cards on purpose), so it is asked once and a reason
 * is an answer.
 */
export type FitKind = "stays-tapped" | "gives-away" | "hits-own-creatures" | "hits-own-lands" | "hits-own-nonbasics" | "starves-own-mana";

export interface FitNote {
  /** What cardNoteResponses answers: fit-<card name>. */
  id: string;
  card: string;
  qty: number;
  kind: FitKind;
  message: string;
}

/** Fewer copies of its own cards than this caught in a card's text is normal for any deck. */
export const FIT_MIN_OWN = 6;
/** Copies of cards that tax or lock mana for both players before the deck's own costs are worth a question. */
export const FIT_MIN_LOCKS = 4;

/** Rules text without reminder text. */
const rules = (c: Card) => c.text.replace(/\([^)]*\)/g, "");
/** What a spell always does: a mode the player can leave out is not a drawback. */
const always = (c: Card) => rules(c).split("\n").filter((line) => !line.startsWith("•")).join("\n");
const isSpell = (c: Card) => /\b(Instant|Sorcery)\b/.test(frontType(c));
const frontType = (c: Card) => c.typeLine.split(" // ")[0];
const isLand = (c: Card) => /\bLand\b/.test(frontType(c));
const isCreature = (c: Card) => /\bCreature\b/.test(frontType(c));

/** "This creature doesn't untap": the card itself, not a card it is attached to or aimed at. */
const STAYS_TAPPED = /(?:^|\n)(?:This \w+|[^\n.]*\bthis (?:creature|artifact|permanent)) doesn't untap during your untap step/i;
/** It untaps itself in the normal course of play, not at a cost. */
const UNTAPS_ITSELF = /whenever [^\n]*\buntap this/i;
const GIVES_AWAY = /exchange control of this|(?:target|an|that) (?:opponent|player) gains control of this/i;
/** Damage to, or destruction of, every creature; group 1 is the damage when it is a number. */
const SWEEP_DAMAGE = /deals (\d+|X) damage to each creature(?! (?:you don't|an opponent|your opponents|with|without))/i;
const SWEEP_ALL = /(?:destroy|exile) all creatures(?! (?:you don't|an opponent|your opponents|with|without|that|target))/i;
const LAND_LOSS = /destroy all lands|each player sacrifices (?:a|two|three|four|five|six|X|\w+ third of the)?\s*lands?/i;
const NONBASIC_HATE = /nonbasic lands (?:are |don't untap)|destroy all nonbasic lands/i;
/** Both players pay more, untap less, or tap down. */
const MANA_LOCKS = [
  /(?:^|\n)(?:Noncreature s|S)pells cost \{\d\} more to cast/i,
  /each spell that would cost less than/i,
  /players can't untap more than/i,
  /players skip their untap steps/i,
  /that player taps an untapped/i,
];

/** Costs mana after the turn it's cast: an ability that costs {2} or more, or an upkeep paid in mana. Mana abilities don't count. */
function keepsAskingForMana(c: Card): boolean {
  if (isLand(c)) return false;
  return rules(c)
    .split("\n")
    .some((line) => {
      if (/unless you pay \{/i.test(line) && /your upkeep/i.test(line)) return true;
      const cost = line.match(/^((?:\{[^}]+\})+)[^:]*:(.*)$/);
      if (!cost || /\badd \{/i.test(cost[2]) || /untap this/i.test(cost[2])) return false;
      const mana = [...cost[1].matchAll(/\{([^}]+)\}/g)].reduce((n, [, s]) => n + (/^\d+$/.test(s) ? Number(s) : s === "T" || s === "Q" ? 0 : 1), 0);
      return mana >= 2;
    });
}

export function fitNotes(index: CardIndex, main: QtyName[]): FitNote[] {
  const lines = new Map<string, { card: Card; qty: number }>();
  for (const l of main) {
    const card = index.getCard(l.name);
    if (card) lines.set(card.name, { card, qty: (lines.get(card.name)?.qty ?? 0) + l.qty });
  }
  const deck = [...lines.values()];
  const total = (xs: typeof deck) => xs.reduce((n, l) => n + l.qty, 0);
  const list = (xs: typeof deck) => xs.map((l) => `${l.qty} ${l.card.name}`).join(", ");
  const out: FitNote[] = [];
  const note = (l: (typeof deck)[number], kind: FitKind, message: string) =>
    out.push({ id: `fit-${l.card.name}`, card: l.card.name, qty: l.qty, kind, message: `${l.card.name} (${l.qty}): ${message}` });

  for (const l of deck) {
    const text = always(l.card);
    if (isCreature(l.card) && STAYS_TAPPED.test(text) && !UNTAPS_ITSELF.test(text)) note(l, "stays-tapped", "it doesn't untap in your untap step. Which cards here untap it, or how does it win using it once?");
    if (GIVES_AWAY.test(text)) note(l, "gives-away", "it ends up on the opponent's side. What does this deck get for that, against the decks it will face?");
    const dmg = text.match(SWEEP_DAMAGE);
    if (isSpell(l.card) && (dmg || SWEEP_ALL.test(text))) {
      const amount = dmg && /^\d+$/.test(dmg[1]) ? Number(dmg[1]) : Infinity;
      const caught = deck.filter((x) => x !== l && isCreature(x.card) && !(Number(x.card.toughness) > amount));
      if (total(caught) >= FIT_MIN_OWN) note(l, "hits-own-creatures", `it also kills this deck's own creatures: ${list(caught)}.`);
    }
    if (LAND_LOSS.test(text)) {
      const heavy = deck.filter((x) => x !== l && !isLand(x.card) && x.card.cmc >= 4);
      if (total(heavy) >= FIT_MIN_OWN) note(l, "hits-own-lands", `it takes your own lands too, and this deck still has to cast ${list(heavy)}.`);
    }
    if (NONBASIC_HATE.test(text)) {
      const own = deck.filter((x) => isLand(x.card) && !/\bBasic\b/.test(x.card.typeLine));
      if (total(own) >= FIT_MIN_OWN) note(l, "hits-own-nonbasics", `it shuts off this deck's own nonbasic lands: ${list(own)}.`);
    }
  }

  const locks = deck.filter((l) => MANA_LOCKS.some((re) => re.test(rules(l.card))));
  if (total(locks) >= FIT_MIN_LOCKS) {
    for (const l of deck) {
      if (!locks.includes(l) && keepsAskingForMana(l.card)) note(l, "starves-own-mana", `it needs mana turn after turn, and this deck's own ${list(locks)} cut your mana as well as the opponent's.`);
    }
  }
  return out;
}
