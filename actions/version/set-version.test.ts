import assert from "node:assert/strict";
import { test } from "node:test";
import { setVersion } from "./set-version.ts";

const nested = `"devEngines": {\n    "packageManager": { "name": "pnpm", "version": "12.18.0" }\n  }`;

test("two-space package.json: only the top-level version changes", () => {
  const before = `{\n  "name": "a",\n  "version": "0.1.0",\n  ${nested}\n}\n`;
  assert.equal(setVersion(before, "0.2.0"), before.replace('"0.1.0"', '"0.2.0"'));
});

test("tab-indented package.json", () => {
  const before = `{\n\t"name": "a",\n\t"version": "2.10.1",\n\t"devEngines": {\n\t\t"packageManager": {\n\t\t\t"version": "12.18.0"\n\t\t}\n\t}\n}\n`;
  assert.equal(setVersion(before, "2.11.0"), before.replace('"2.10.1"', '"2.11.0"'));
});

test("nested version listed before the top-level one is left alone", () => {
  const before = `{\n  "devEngines": {\n    "version": "12.18.0"\n  },\n  "version": "1.0.0"\n}\n`;
  assert.equal(setVersion(before, "1.1.0"), before.replace('"1.0.0"', '"1.1.0"'));
});
