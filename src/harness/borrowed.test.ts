import { describe, expect, it } from "vitest";
import { CardIndex } from "@/cards/card-index";
import type { Card } from "@/cards/types";
import type { DataSource } from "@/data/source";
import { borrowedDeck } from "./borrowed";
import type Anthropic from "@anthropic-ai/sdk";
import { MODELS } from "./models";
import { brewV26, returnedNames } from "./run";
import { runTool, type ToolContext } from "./tools";

const card = (name: string, typeLine = "Artifact"): Card => ({
  oracleId: name, name, manaCost: "{2}", cmc: 2, typeLine, text: "", colors: [], identity: [], keywords: [], legal: { premodern: "legal" }, tags: [], released: "1999-01-01",
});
const index = new CardIndex({ cards: [card("New Engine"), card("New Two"), card("New Three"), card("Old Lock"), card("Island", "Basic Land — Island")], tags: [] });
const dataAt = (rate: number) =>
  ({
    copyRate: () => ({ rate, closest: { strategy: "Old Prison", event: "League", date: "2026-10-01" } }),
    recentLists: () => [{ strategy: "Old Prison", main: [{ qty: 4, name: "Old Lock" }] }, { strategy: "Other", main: [{ qty: 4, name: "New Engine" }] }],
    meta: () => [], archetype: () => null, cardPlayRate: () => null,
  }) as unknown as DataSource;
const main = [{ qty: 4, name: "New Engine" }, { qty: 4, name: "Old Lock" }, { qty: 52, name: "Island" }];
/** Enough recent lists for the unplayed-card check; "New Engine" is played by none of them, "Old Lock" by all. */
const unplayed = (rate: number) =>
  ({ ...dataAt(rate), recentLists: () => Array.from({ length: 60 }, () => ({ strategy: "Old Prison", date: "2026-10-01", main: [{ qty: 4, name: "Old Lock" }] })) }) as unknown as DataSource;
const line = (...cards: string[]) => cards.map((c) => ({ card: c, does: "wins the game" }));

describe("borrowedDeck (v29)", () => {
  it("speaks when a near copy's win line needs a card that strategy never plays", () => {
    expect(borrowedDeck(index, dataAt(0.8), "premodern", main, line("New Engine", "Old Lock"), "a new prison deck")).toMatchObject({ strategy: "Old Prison", shared: 48, newCards: ["New Engine"] });
  });

  it("stays quiet when the deck is its own, the plan is the old deck's, or the player asked for that deck", () => {
    expect(borrowedDeck(index, dataAt(0.6), "premodern", main, line("New Engine"), "")).toBeNull();
    expect(borrowedDeck(index, dataAt(0.8), "premodern", main, line("Old Lock"), "")).toBeNull();
    expect(borrowedDeck(index, dataAt(0.8), "premodern", main, line("New Engine"), "Old Prison with a twist")).toBeNull();
  });

  it("is asked once in submit_deck, and only when the harness turns it on", () => {
    const ctx = (over: Partial<ToolContext>): ToolContext => ({ index, data: dataAt(0.8), seen: new Set(["new engine", "old lock"]), submitted: null, request: "a deck", ...over });
    const submit = (c: ToolContext) => JSON.parse(runTool("submit_deck", { format: "Premodern", main, label: "brew", winLine: line("New Engine") }, c).content);
    const on = ctx({ borrowedCheck: true });
    expect(submit(on).borrowedNote).toContain("48 of 60");
    expect(submit(on).accepted).toBe(true);
    expect(submit(ctx({})).accepted).toBe(true);
  });
});

describe("own builds (v30)", () => {
  it("asks only about a card no recent list in the format plays", () => {
    // Another strategy plays New Engine in dataAt's lists, but those are too few to call anything unplayed.
    expect(borrowedDeck(index, dataAt(0.8), "premodern", main, line("New Engine"), "", true)).toBeNull();
    expect(borrowedDeck(index, unplayed(0.8), "premodern", main, line("New Engine"), "", true)).toMatchObject({ newCards: ["New Engine"] });
  });

  const three = [{ qty: 4, name: "New Engine" }, { qty: 4, name: "New Two" }, { qty: 4, name: "New Three" }, { qty: 48, name: "Island" }];
  const answers = ["New Engine", "New Two", "New Three"].map((n) => ({ id: `stale-${n}`, response: "does a job the plan needs" }));
  const submit = (c: ToolContext) => JSON.parse(runTool("submit_deck", { format: "Premodern", main: three, label: "brew", winLine: line("New Engine"), cardNoteResponses: answers }, c).content);
  const ctx = (rate: number, over: Partial<ToolContext>): ToolContext => ({ index, data: unplayed(rate), seen: new Set(["new engine", "new two", "new three"]), submitted: null, request: "a deck", staleCheck: true, staleHard: true, ...over });

  it("lets a deck that left the old list keep three unplayed cards with reasons, and marks it for the revision", () => {
    const c = ctx(0.4, { ownBuildCheck: true, borrowedRounds: 1 });
    expect(submit(c).accepted).toBe(true);
    expect(c.submitted?.ownBuild).toBe(true);
    expect(submit(ctx(0.4, { ownBuildCheck: true, ownBuild: true })).accepted).toBe(true);
  });

  it("keeps the limit of one for every other deck", () => {
    expect(submit(ctx(0.4, { ownBuildCheck: true })).accepted).toBe(false); // never asked
    expect(submit(ctx(0.8, { ownBuildCheck: true, borrowedRounds: 1 })).accepted).toBe(false); // still the old deck
    expect(submit(ctx(0.4, { borrowedRounds: 1 })).accepted).toBe(false); // v29
  });
});

describe("looking before the second version (v32)", () => {
  it("sends the deck back until tags were searched and other decks opened, at most twice", () => {
    const deps = { ...unplayed(0.8), hasFormat: () => true, archetype: (_f: string, strategy: string) => ({ strategy, lists: 9, main: [], side: [] }) } as unknown as DataSource;
    const tagged = new CardIndex({ cards: index.cards.map((c) => ({ ...c, tags: ["t1", "t2", "t3"] })), tags: ["t1", "t2", "t3"].map((slug) => ({ slug, label: slug, description: "", aliases: [], parents: [], children: [] })) });
    const start = (): ToolContext => ({ index: tagged, data: deps, seen: new Set(["new engine", "old lock"]), submitted: null, request: "a deck", borrowedCheck: true, lookCheck: true });
    const submit = (c: ToolContext) => JSON.parse(runTool("submit_deck", { format: "Premodern", main, label: "brew", winLine: line("New Engine") }, c).content);

    const lazy = start();
    expect(submit(lazy).howToProceed).toContain("find_tags");
    expect(submit(lazy).errors).toHaveLength(2);
    expect(submit(lazy).accepted).toBe(false);
    expect(submit(lazy).accepted).toBe(true); // never lost to the check

    const looked = start();
    submit(looked);
    for (const t of ["t1", "t2", "t3", "made-up"]) runTool("search_cards", { format: "Premodern", tags: [t] }, looked);
    expect(submit(looked).errors).toHaveLength(1);
    for (const s of ["Old Prison", "Other", "Third"]) looked.looked!.strategies.add(s);
    expect(submit(looked).accepted).toBe(true);
  });
});

describe("returnedNames", () => {
  it("keeps cards and tags, and leaves out names that weren't found", () => {
    expect(returnedNames(JSON.stringify({ cards: [{ name: "A" }, { name: "A" }, { name: "B", found: false }] }))).toEqual(["A"]);
    expect(returnedNames(JSON.stringify([{ tag: "removal", description: "x" }]))).toEqual(["removal"]);
    expect(returnedNames("not json")).toEqual([]);
  });
});

describe("an answer that runs out of room", () => {
  it("is recorded as an error even when it never called a tool", async () => {
    const message = { stop_reason: "max_tokens", content: [], usage: { input_tokens: 1, output_tokens: 1 } };
    const client = { messages: { stream: () => ({ finalMessage: async () => message }) } } as unknown as Anthropic;
    const r = await brewV26(client, MODELS["claude-opus-5-6"], { prompt: "a deck", format: "Premodern" }, { index, data: { ...unplayed(0.4), hasFormat: () => false } as unknown as DataSource });
    expect(r.deck).toBeNull();
    expect(r.error).toContain("max_tokens");
  });
});
