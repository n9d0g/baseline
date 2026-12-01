// Sets package.json's top-level "version", keeping the file's formatting:
//
//   node set-version.ts package.json 1.2.3
//
// Only a "version" indented one level (a tab or two spaces) is the top-level
// one; deeper ones (devEngines.packageManager.version) are left alone.

import { readFileSync, writeFileSync } from "node:fs";

export function setVersion(json: string, version: string): string {
  return json.replace(/^(\t| {2})"version": "[^"]*"/m, `$1"version": "${version}"`);
}

if (import.meta.main) {
  const [file, version] = process.argv.slice(2);
  if (!file || !version) {
    console.error("Usage: node set-version.ts <package.json> <version>");
    process.exit(2);
  }
  writeFileSync(file, setVersion(readFileSync(file, "utf8"), version));
}
