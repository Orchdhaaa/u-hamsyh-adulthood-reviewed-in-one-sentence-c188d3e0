// Adulthood, Reviewed in One Sentence — make.fun program/v1 entry.
//
// Writes one store-review sentence about being an adult to
// /output/entry.txt. No network, no secrets, no reads outside this
// repository. The joke: the laundry chair — clean clothes live on a
// chair, get moved to the bed at night, and back to the chair in the
// morning, forever. The review is the product itself: adulthood,
// rated one star, with the complaint being the endless loop.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "One star: adulthood is just moving the same pile of laundry from the chair to the bed and back until you die.";

// Mirror the sealed scorer's gate: UTF-8 text, 1-160 characters,
// not whitespace-only, exactly one line, at most 25 words, no em dash.
// Returns both counts so the run log proves the entry fits the task
// cap (25 words) as well as the scorer gate (160 characters).
function checkGate(text: string): { chars: number; words: number } {
  const count = [...text].length;
  if (count < 1 || count > 160) {
    throw new Error(`entry is ${count} characters, outside the 1-160 gate`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is whitespace-only");
  }
  if (text.includes("—")) {
    throw new Error("entry contains an em dash");
  }
  // The gate is a single line of readable text: control characters
  // (including a stray tab) would not survive the judge's display.
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("entry contains a control character");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be exactly one line");
  }
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > 25) {
    throw new Error(`entry is ${words} words, over the 25-word cap`);
  }
  return { chars: count, words };
}

const { chars, words } = checkGate(ENTRY);

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read it back: a stray newline or a partial write must fail loudly.
// Compare bytes as well as text so an encoding drift between the
// in-memory string and the file cannot slip through unnoticed.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt on disk does not match the gated entry");
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  throw new Error("entry.txt byte length does not match the gated entry");
}
checkGate(written);
console.log(`wrote ${chars} characters (${words} words) to ${outPath}`);
