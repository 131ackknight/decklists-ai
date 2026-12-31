/** The card names in `names` that a note mentions (whole words; the front face of a split name). */
export function namesIn(note: string, names: Iterable<string>): string[] {
  const text = ` ${note.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  return [...names].filter((n) => text.includes(` ${n.split(" // ")[0].toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `));
}
