import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { CardIndex } from "@/cards/card-index";
import type { Card } from "@/cards/types";
import type { DataSource } from "@/data/source";
import { fitNotes } from "./fit";
import { MODELS } from "./models";
import { brewV28 } from "./run";
import { runTool, type ToolContext } from "./tools";

const card = (name: string, typeLine: string, cmc: number, text: string, over: Partial<Card> = {}): Card => ({
  oracleId: name, name, manaCost: `{${cmc}}`, cmc, typeLine, text, colors: [], identity: [], keywords: [], legal: { premodern: "legal" }, tags: [], released: "1999-01-01", ...over,
});

const index = new CardIndex({
  cards: [
    card("Sleepy Giant", "Artifact Creature — Golem", 7, "This creature doesn't untap during your untap step.\nPay 8 life: Untap this creature.", { power: "9", toughness: "9" }),
    card("Eager Sentinel", "Creature — Elf", 1, "This creature doesn't untap during your untap step.\nWhenever you cast a green spell, you may untap this creature.", { toughness: "2" }),
    card("Sleepy Rock", "Artifact", 2, "This artifact doesn't untap during your untap step.\n{T}: Add {C}{C}{C}.\n{4}: Untap this artifact."),
    card("Trade Drake", "Creature — Drake", 2, "Flying\nWhen this creature enters, exchange control of this creature and up to one target creature an opponent controls.", { toughness: "3" }),
    card("Big Fire", "Sorcery", 6, "Each player sacrifices four lands of their choice. Big Fire deals 4 damage to each creature."),
    card("Choice Fire", "Instant", 4, "Choose two —\n• Choice Fire deals 2 damage to each creature.\n• Draw a card."),
    card("Tax Ball", "Artifact", 2, "Spells cost {1} more to cast."),
    card("Hungry Cat", "Artifact Creature — Masticore", 4, "At the beginning of your upkeep, sacrifice this creature unless you discard a card.\n{2}: This creature deals 1 damage to target creature.", { toughness: "4" }),
    card("Tough Guy", "Creature — Giant", 3, "", { toughness: "5" }),
    card("Small Guy", "Creature — Human", 1, "", { toughness: "1" }),
    card("Island", "Basic Land — Island", 0, "", { manaCost: "", producedMana: ["U"] }),
  ],
  tags: [],
});
const kinds = (...main: [number, string][]) => fitNotes(index, main.map(([qty, name]) => ({ qty, name }))).map((n) => `${n.card}: ${n.kind}`);

describe("fitNotes (v27)", () => {
  it("asks about a creature that stays tapped, not one that untaps itself or a mana rock", () => {
    expect(kinds([1, "Sleepy Giant"], [4, "Eager Sentinel"], [4, "Sleepy Rock"])).toEqual(["Sleepy Giant: stays-tapped"]);
  });

  it("asks about a card that goes to the opponent", () => {
    expect(kinds([2, "Trade Drake"])).toEqual(["Trade Drake: gives-away"]);
  });

  it("counts only the creatures a sweeper kills", () => {
    expect(kinds([4, "Big Fire"], [4, "Tough Guy"], [4, "Small Guy"])).toEqual([]);
    const [n] = fitNotes(index, [{ qty: 4, name: "Big Fire" }, { qty: 4, name: "Tough Guy" }, { qty: 4, name: "Small Guy" }, { qty: 2, name: "Hungry Cat" }]);
    expect(n.message).toContain("4 Small Guy, 2 Hungry Cat");
    expect(n.message).not.toContain("Tough Guy");
  });

  it("leaves out modes the player can skip", () => {
    expect(kinds([4, "Choice Fire"], [8, "Small Guy"])).toEqual([]);
  });

  it("asks about mana-hungry cards only beside enough of the deck's own mana locks", () => {
    expect(kinds([3, "Hungry Cat"], [2, "Tax Ball"])).toEqual([]);
    expect(kinds([3, "Hungry Cat"], [4, "Tax Ball"])).toEqual(["Hungry Cat: starves-own-mana"]);
  });
});

const data = {
  hasFormat: () => true, meta: () => [], archetype: () => null, referenceList: () => null, cardPlayRate: () => null, copyRate: () => null,
  recentLists: () => [], playedWith: () => null, manaBase: () => null, mainDecks: () => [],
} as unknown as DataSource;
const deckWith = (n: number, name: string) => ({
  format: "Premodern",
  main: [{ qty: n, name }, { qty: 4, name: "Tough Guy" }, { qty: 56 - n, name: "Island" }],
  label: "brew",
  winLine: [{ card: "Tough Guy", does: "attacks" }],
  winTurn: 6,
  needs: [{ for: "Tough Guy", role: "mana", cards: ["Island"], copies: 52 }],
});

describe("submit_deck's fit question", () => {
  const ctx = (over: Partial<ToolContext> = {}): ToolContext => ({ index, data, seen: new Set(["sleepy giant", "tough guy"]), submitted: null, request: "a deck", fitCheck: true, ...over });
  const submit = (c: ToolContext, extra = {}) => JSON.parse(runTool("submit_deck", { ...deckWith(1, "Sleepy Giant"), ...extra }, c).content);

  it("asks once, then lets the deck through", () => {
    const c = ctx();
    expect(submit(c).fitNotes[0].id).toBe("fit-Sleepy Giant");
    expect(submit(c).accepted).toBe(true);
  });

  it("takes a reason given up front, and is off unless the harness turns it on", () => {
    expect(submit(ctx(), { cardNoteResponses: [{ id: "fit-Sleepy Giant", response: "one hit is enough" }] }).accepted).toBe(true);
    expect(submit(ctx({ fitCheck: false })).accepted).toBe(true);
  });
});

/** A client that plays back scripted turns and keeps every request it was sent. */
function scripted(turns: ({ tool: string; input: unknown } | string)[], problems: unknown[]) {
  const sent: { messages: { content: unknown }[] }[] = [];
  const usage = { input_tokens: 1, output_tokens: 1 };
  const client = {
    messages: {
      stream: (body: { messages: { content: unknown }[] }) => {
        sent.push(structuredClone({ messages: body.messages }));
        const t = turns.shift();
        if (t === undefined) throw new Error("no more scripted turns");
        return {
          finalMessage: async () =>
            typeof t === "string"
              ? { content: [{ type: "text", text: t }], stop_reason: "end_turn", usage }
              : { content: [{ type: "tool_use", id: `t${sent.length}`, name: t.tool, input: t.input }], stop_reason: "tool_use", usage },
        };
      },
      parse: async () => ({ parsed_output: { game: "T1 Island", problems }, usage }),
    },
  } as unknown as Anthropic;
  return { client, sent };
}

describe("brewV28", () => {
  const look = { tool: "card_info", input: { format: "Premodern", names: ["Sleepy Giant", "Tough Guy", "Trade Drake"] } };
  const kept = { ...deckWith(1, "Sleepy Giant"), cardNoteResponses: [{ id: "fit-Sleepy Giant", response: "one hit is enough" }] };
  const problem = { problem: "The giant never attacked twice.", cards: ["Sleepy Giant"], fix: "Play Trade Drake." };
  const run = (client: Anthropic) => brewV28(client, MODELS["claude-opus-5-6"], { prompt: "a deck", format: "Premodern" }, { index, data });

  it("plays a game, revises once, and holds the revision to the same checks", async () => {
    const { client, sent } = scripted(
      [look, { tool: "submit_deck", input: kept }, "Built it.", { tool: "submit_deck", input: deckWith(2, "Trade Drake") }, { tool: "submit_deck", input: { ...kept, main: [{ qty: 4, name: "Tough Guy" }, { qty: 56, name: "Island" }] } }, "Swapped the giant."],
      [problem],
    );
    const r = await run(client);
    expect(r.error).toBeNull();
    expect(r.playtest?.firstDeck?.main[0].name).toBe("Sleepy Giant");
    expect(JSON.stringify(sent[3].messages)).toContain("one hit is enough"); // the revision is told the earlier reasons
    expect(JSON.stringify(sent[4].messages)).toContain("fit-Trade Drake"); // and is asked about the card it brought in
    expect(r.deck?.main.map((l) => l.name)).not.toContain("Trade Drake");
    expect(r.deck?.main.map((l) => l.name)).not.toContain("Sleepy Giant");
  });

  it("keeps the first deck when the revision submits none", async () => {
    const { client } = scripted([look, { tool: "submit_deck", input: kept }, "Built it.", "I would keep it."], [problem]);
    expect((await run(client)).deck?.main[0].name).toBe("Sleepy Giant");
  });
});
