// rapid-btc-call — one-line Bitcoin call for the make.fun Rapid BTC Call Sprint.
// Writes the entry text to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// then reads it back and verifies it byte-for-byte.
//
// The call (159 chars, gate cap is 160):
// BTC retests $42,000 by Monday: the $45k bounce is short-covering after $156M longs
// were wiped, not demand; a second tag breaks to $40k. Wrong if $48k reclaims.
//
// The case behind it (verified 5 Dec 2026, morning WITA):
// - BTC crashed from $58,934 (3 Dec open) to a $42,000 low on 4 Dec (Binance
//   23:05 UTC, lowest since Feb 2024), then bounced to ~$45,250 within 20 minutes
//   and faded to ~$44,000-45,000. 24h range $42,000-$53,637.
// - $156M of longs were liquidated in the move.
// - A bounce that fast off a liquidation cascade reads as short-covering, not
//   fresh demand — hence the retest call. $48k reclaim is the named invalidation.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const ENTRY =
  "BTC retests $42,000 by Monday: the $45k bounce is short-covering after $156M longs were wiped, not demand; a second tag breaks to $40k. Wrong if $48k reclaims.";

const MAX_CHARS = 160;

function main(): void {
  // Gate: UTF-8 text, 1-160 characters (counted as Unicode code points),
  // not only whitespace.
  const chars = [...ENTRY];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(`entry is ${chars.length} chars, must be 1-${MAX_CHARS}`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // The call must commit to a level, a timeframe, and an invalidation.
  for (const required of ["$42,000", "Monday", "$48k"]) {
    if (!ENTRY.includes(required)) {
      throw new Error(`entry is missing required element: ${required}`);
    }
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output/entry.txt";
  const outPath = outDir.endsWith("entry.txt") ? outDir : join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, ENTRY, "utf8");

  // Verify byte-for-byte what was written.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("verification failed: entry.txt does not match ENTRY");
  }
  console.log(`wrote ${outPath} (${chars.length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes)`);
}

main();
