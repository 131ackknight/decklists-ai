import { describe, expect, it } from "vitest";
import { namesIn } from "./names";

describe("the coach's notes", () => {
  it("are caught when they name a card, whatever the punctuation, and not for part of a word", () => {
    const names = ["Lion's Eye Diamond", "Fire // Ice", "Opt"];
    expect(namesIn("Play Lion’s Eye Diamond instead.", names)).toEqual(["Lion's Eye Diamond"]);
    expect(namesIn("You need a better option at two mana.", names)).toEqual([]);
  });
});
