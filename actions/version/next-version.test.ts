import assert from "node:assert/strict";
import { test } from "node:test";
import { nextVersion } from "./next-version.ts";

const cases: [string, string[], string | null][] = [
  ["0.50.0", ["feat: Theme mapping removed (#273) (#274)"], "0.51.0"],
  ["0.50.3", ["fix(sync): a typo"], "0.50.4"],
  ["0.50.0", ["perf: faster"], "0.50.1"],
  ["0.50.0", ["build(deps): :package: update non-major dependencies"], "0.50.1"],
  ["0.50.0", ["chore: tidy", "docs: a note", "test: more"], null],
  ["0.50.0", ["Merge branch 'x'"], null],
  ["0.50.0", ["fix: a", "feat: b"], "0.51.0"], // the biggest bump wins
  ["0.50.0", ["feat!: new API"], "0.51.0"], // breaking before 1.0: minor
  ["0.50.0", ["fix: x\n\nBREAKING CHANGE: gone"], "0.51.0"],
  ["1.4.2", ["refactor!: new API"], "2.0.0"],
  ["1.4.2", ["feat: more"], "1.5.0"],
];

for (const [current, messages, next] of cases) {
  test(`${current} with ${JSON.stringify(messages)} → ${next}`, () => {
    assert.equal(nextVersion(current, messages), next);
  });
}
