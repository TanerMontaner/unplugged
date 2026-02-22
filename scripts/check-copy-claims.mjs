#!/usr/bin/env node
/**
 * Copy Claims Checker
 * Scans app/ and src/ for banned phrases from the copy claims register.
 * Exits non-zero if any banned phrase is found.
 *
 * Usage: node scripts/check-copy-claims.mjs [--self-test]
 */
import { readdirSync, readFileSync, statSync } from "fs";
import { resolve, extname } from "path";

const ROOT = resolve(import.meta.dirname, "..");

const BANNED_PHRASES = [
  "harvard study proves",
  "guaranteed",
  "dopamine reset in exactly",
  "clinically proven",
  "medically recommended",
  "treats addiction",
  "cures addiction",
  "scientifically guaranteed",
  "your brain resets",
  "neural pathways rewire in exactly",
];

// Allowlisted files that may mention banned phrases (e.g., the register itself, this script)
const ALLOWLIST = [
  "docs/copy-claims-register.md",
  "scripts/check-copy-claims.mjs",
];

const SCAN_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".json"]);
const SCAN_DIRS = ["app", "src"];

function getAllFiles(dir) {
  const results = [];
  try {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const full = resolve(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        if (entry === "node_modules" || entry === ".expo") continue;
        results.push(...getAllFiles(full));
      } else if (SCAN_EXTENSIONS.has(extname(entry))) {
        results.push(full);
      }
    }
  } catch {
    // Directory may not exist yet
  }
  return results;
}

function checkFile(filePath) {
  const relativePath = filePath.replace(ROOT + "/", "");
  if (ALLOWLIST.some((a) => relativePath === a)) return [];

  const content = readFileSync(filePath, "utf-8").toLowerCase();
  const violations = [];

  for (const phrase of BANNED_PHRASES) {
    if (content.includes(phrase.toLowerCase())) {
      // Find line number
      const lines = content.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes(phrase.toLowerCase())) {
          violations.push({
            file: relativePath,
            line: i + 1,
            phrase,
          });
        }
      }
    }
  }

  return violations;
}

// Self-test mode
if (process.argv.includes("--self-test")) {
  console.log("Running self-test...");
  const testContent = 'const msg = "This is clinically proven to work";';
  const found = BANNED_PHRASES.some((p) => testContent.toLowerCase().includes(p.toLowerCase()));
  if (found) {
    console.log("PASS: Self-test correctly detected banned phrase in test string.");
    process.exit(0);
  } else {
    console.error("FAIL: Self-test did not detect banned phrase.");
    process.exit(1);
  }
}

// Main scan
let totalViolations = 0;

for (const dir of SCAN_DIRS) {
  const files = getAllFiles(resolve(ROOT, dir));
  for (const file of files) {
    const violations = checkFile(file);
    for (const v of violations) {
      console.error(`BANNED PHRASE in ${v.file}:${v.line} — "${v.phrase}"`);
      totalViolations++;
    }
  }
}

if (totalViolations > 0) {
  console.error(`\n${totalViolations} banned phrase(s) found. Fix before merging.`);
  process.exit(1);
}

console.log("Copy claims check passed. No banned phrases found.");
