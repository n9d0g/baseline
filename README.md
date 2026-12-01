# baseline

How my code repos are set up, and the pieces they share.

- **[`baseline.md`](baseline.md):** the rules every repo follows (tooling, scripts, CI, deploys, releases, branches, docs). The monthly check reports each repo's drift from it.
- **[`.github/workflows/ci.yml`](.github/workflows/ci.yml):** the pull request check every repo calls (`check`, `test`, optionally `test:e2e`, then records the tested tree).
- **Deploy steps**, used from a repo's own deploy workflow:
  - [`actions/tested`](actions/tested/action.yml): skip check and test when PR CI already tested this exact code
  - [`actions/version`](actions/version/action.yml): the version this push releases, from its conventional commits
  - [`actions/release`](actions/release/action.yml): the GitHub Release and the `package.json` bump, once the deploy is live
  - [`actions/notify-discord`](actions/notify-discord/action.yml): the outcome, or the step that failed
- **[`default.json`](default.json):** the Renovate preset.

Repos use everything from `@main`, so a change here reaches all of them on their next run. Test a change on one repo's branch first (`@<branch>`) before merging it.

## Renovate

Each repo's `renovate.json`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>n9d0g/baseline"]
}
```

- **Monthly:** early on the 1st (Toronto time), all patch and minor updates go into one PR per repo, plus lockfile maintenance.
- **Release age:** npm versions wait a day, since pnpm refuses anything newer.
- **Majors:** each gets its own PR, labelled `major`.
- **Security fixes:** opened at any time, labelled `security`.
- **Nothing auto-merges.** The monthly Claude run on the 2nd reviews the PRs and merges them once CI passes.
- **Titles:** `build(deps): :package: update …`, which releases a patch version.

Repos that deploy from a `dev` branch set `"baseBranchPatterns": ["dev"]`.

## Developing

`node --test 'actions/**/*.test.ts'` runs the version tests.
