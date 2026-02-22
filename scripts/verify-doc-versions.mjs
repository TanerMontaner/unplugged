#!/usr/bin/env node
import { readFileSync } from "fs";
import { resolve } from "path";

const ROOT = resolve(import.meta.dirname, "..");

const lock = JSON.parse(readFileSync(resolve(ROOT, "docs/sources.lock.json"), "utf-8"));
const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf-8"));
const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };

const requiredFields = ["key", "versionSource", "officialUrl", "localDocPath", "scope", "lastReviewedAt"];
let errors = 0;
let warnings = 0;

for (const source of lock.sources) {
  // Validate required fields
  for (const field of requiredFields) {
    if (!source[field]) {
      console.error(`ERROR: Missing "${field}" in source: ${source.key}`);
      errors++;
    }
  }

  // Check version match if packageName is specified and in deps
  if (source.packageName && source.expectedVersion && source.expectedVersion !== "TBD") {
    const installed = allDeps[source.packageName];
    if (!installed) {
      console.warn(`WARN: ${source.packageName} listed in sources.lock but not in package.json`);
      warnings++;
    } else if (installed !== source.expectedVersion) {
      console.warn(`WARN: ${source.packageName} version mismatch — lock: ${source.expectedVersion}, package.json: ${installed}`);
      warnings++;
    }
  }
}

if (errors > 0) {
  console.error(`\n${errors} error(s) found. Fix sources.lock.json.`);
  process.exit(1);
}

console.log(`All ${lock.sources.length} sources validated.${warnings > 0 ? ` (${warnings} warning(s))` : ""}`);
