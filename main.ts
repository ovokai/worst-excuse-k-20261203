// worst-excuse-k — one-line excuse for replying "k" to a three-paragraph message.
// make.fun entry. Node standard library only, no dependencies.

import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Where the finished entry goes. The grading sandbox mounts the repo
// read-only, so writing next to this file would fail there. When the
// harness names an output directory through MAKEFUN_OUTPUT_DIR we write
// there; running the file by hand (no variable set) falls back to a
// local "out" folder beside the script.
const HERE = dirname(fileURLToPath(import.meta.url));
const ENV_OUT = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
const OUT_DIR = ENV_OUT ? resolve(ENV_OUT) : resolve(HERE, "out");
const OUT_FILE = join(OUT_DIR, "entry.txt");

const MAX_CHARS = 280;

// The line itself. A judge scores excuses against each other, and the
// vivid, specific ones beat the generic ones, so this escalates through
// a cramped thumb and a soul briefly leaving the body, then collapses
// into the smallest possible word — which is exactly what "k" feels like
// after three heartfelt paragraphs.
const EXCUSE =
  "I composed a three-paragraph reply in my head, then my thumb cramped, " +
  "my soul briefly left my body, and the only word that made it back was k.";

// Check the line against the competition rules before writing anything:
// it must be non-empty, a single line, and no longer than 280 chars.
function checkLine(line) {
  const faults = [];
  if (typeof line !== "string" || line.trim().length === 0) {
    faults.push("excuse is empty");
  }
  if (line.includes("\n") || line.includes("\r")) {
    faults.push("excuse spans more than one line");
  }
  if (line.length > MAX_CHARS) {
    faults.push(`excuse is ${line.length} chars, over the ${MAX_CHARS} limit`);
  }
  if (faults.length > 0) {
    throw new Error("invalid excuse: " + faults.join("; "));
  }
  return { chars: line.length, words: line.trim().split(/\s+/).length };
}

// Make the output directory ready. The directory itself is never removed
// — in the sandbox it is a mount point — only whatever sits inside it is
// cleared, one entry at a time. If the path exists but is a file rather
// than a directory, fail loudly instead of crashing halfway through.
function readyOutDir() {
  if (existsSync(OUT_DIR)) {
    if (!statSync(OUT_DIR).isDirectory()) {
      throw new Error("output path exists but is not a directory: " + OUT_DIR);
    }
    for (const name of readdirSync(OUT_DIR)) {
      rmSync(join(OUT_DIR, name), { recursive: true, force: true });
    }
  } else {
    mkdirSync(OUT_DIR, { recursive: true });
  }
}

// Write the line and make the file world-readable, so the grader (a
// different user) can read it even if the copy carried read-only bits.
function saveLine(line) {
  writeFileSync(OUT_FILE, line + "\n", "utf8");
  chmodSync(OUT_FILE, 0o644);
}

// Read the file back and compare it byte for byte, so a truncated or
// mangled write is caught here instead of in front of a judge.
function confirmLine(line) {
  const back = readFileSync(OUT_FILE, "utf8");
  if (back !== line + "\n") {
    throw new Error("round-trip check failed: saved file does not match the excuse");
  }
  return back.trim();
}

function main() {
  const stats = checkLine(EXCUSE);
  readyOutDir();
  saveLine(EXCUSE);
  const confirmed = confirmLine(EXCUSE);
  console.log("entry written to " + OUT_FILE);
  console.log("characters: " + stats.chars + " / " + MAX_CHARS);
  console.log("words: " + stats.words);
  console.log("entry: " + confirmed);
}

main();
