# The baseline

How every one of my code repos is set up, so the same command, file or setting means the same thing in each. nhf-worship is the reference. The monthly check compares each repo against this list and reports drift as items in that repo's monthly-check issue.

Each rule says how to check it. "Deploying repos" means repos that deploy an app; a repo that only runs locally skips those rules.

**Per repo, not in the baseline:** editor settings (`.vscode/`), frameworks, where it's hosted, and the repo's own scheduled jobs.

## Tooling

- **pnpm, pinned in `devEngines`:** `package.json` has `devEngines.packageManager` `{ "name": "pnpm", "version": <same as nhf-worship>, "onFail": "download" }` and no `packageManager` field. One `pnpm-lock.yaml`, no `package-lock.json`.
- **Node from `.node-version`:** an exact version, the same as nhf-worship's. No `.nvmrc`.
- **vite-plus runs everything:** formatting, linting and tests go through `vp` (oxfmt, oxlint, vitest). `vite-plus` and the `vite` alias to `@voidzero-dev/vite-plus-core` are pinned together in the `pnpm-workspace.yaml` catalog. No eslint, prettier, `node --test` or standalone vitest config.
- **Pre-commit hook:** `.vite-hooks/pre-commit` runs `vp staged`, the vite config has `staged: { "*": "vp check --fix" }`, and the `prepare` script starts with `vp config`.

## Scripts

The same name does the same thing everywhere. A repo adds its own scripts with other names, never by changing what these do.

| Script | Does | Required |
| --- | --- | --- |
| `dev` | runs the app locally | when there's something to run |
| `build` | builds for production | deploying repos |
| `check` | format check, lint and typecheck; changes nothing and talks to nothing | always |
| `format` | fixes formatting (`vp fmt`) | always |
| `test` | unit tests, once, no watch | always |
| `test:e2e` | browser tests | when the repo has them |

`check` and `test` never send messages, call live services or need secrets: CI and agents run them freely.

## CI

- **`.github/workflows/ci.yml` calls the shared workflow:** `uses: n9d0g/baseline/.github/workflows/ci.yml@main` (with `e2e: true` when the repo has `test:e2e`), on `pull_request` to every deployed branch, with `concurrency: ci-${{ github.event.pull_request.number }}`, cancel in progress, and `permissions: contents: read`. No other workflow runs checks on pull requests.
- **Action versions** match the ones in this repo's workflows; Renovate moves them together.

## Deploys

Deploying repos have `.github/workflows/deploy*.yml` (or `publish.yml` for a repo that publishes on a schedule) running on push to the deployed branches, one at a time and never cancelled, in this order:

1. `n9d0g/baseline/actions/tested@main`, then check and test only when it says they weren't already tested
2. `n9d0g/baseline/actions/version@main` (on `main` only)
3. build
4. the repo's own deploy steps
5. `n9d0g/baseline/actions/release@main` (on `main`, when there's a new version)
6. `n9d0g/baseline/actions/notify-discord@main`, `if: always()`

## Releases

- **Deploying repos version at deploy time** from the merged PR's title: `feat` → minor; `fix`, `perf`, `refactor`, `build` → patch; `!` → major (minor below 1.0); anything else deploys without a new version. The GitHub Releases page is the changelog: no release-please, no `CHANGELOG.md`.
- **Other repos aren't versioned:** no tags, no Releases.

## Branches, merging and PRs

- **`main` is the default branch.** A repo has a `dev` branch only when it deploys a staging site from it. Then every change lands on `dev` (Renovate too, through `baseBranchPatterns`) and reaches `main` only through a dev → main promotion PR. No paired PRs to both branches.
- **Squash merges**, and branches are deleted on merge: `gh api repos/<repo> --jq '[.allow_squash_merge, .allow_merge_commit, .allow_rebase_merge, .delete_branch_on_merge]'` is `[true, false, false, true]`.
- **Promotions use a merge commit:** a repo with `dev` also allows merge commits (`[true, true, false, true]`), for the dev → main PR only. A squashed promotion never moves the branches' merge-base, so `dev` and `main` drift and later changes conflict. The deploy on `main` reads every commit the promotion brings, and the biggest bump wins. A ruleset named `keep dev` blocks deleting `dev` (`gh api repos/<repo>/rules/branches/dev` lists `deletion`); without it, delete-on-merge removes `dev` when a promotion PR merges straight from it.
- **No stale branches:** every branch other than `main` and `dev` has an open PR.
- **PR titles are conventional commits with a gitmoji shortcode:** `feat: :sparkles: …`, `fix: :bug: …`, `build(deps): :package: …`. The squash commit is the title, and the deploy reads it for the version.
- **Renovate:** `renovate.json` extends `github>n9d0g/baseline` and adds only repo-specific rules. Dependabot security alerts are on.

## Docs

- **`README.md`** has at least `## Setup`, `## Everyday commands` and `## CI, deploys and releases` (or `## CI` in a repo that doesn't deploy).
- **`GLOSSARY.md`** and **`docs/adr/`** exist (the folder may hold only a `.gitkeep`).
- **`docs/agents/`** has `domain.md`, `issue-tracker.md`, `triage-labels.md`, `testing.md` and `monthly-check.md`.
- **`CLAUDE.md`** has `## Conventions` (anything repo-specific), then `## Agent skills` with `### Issue tracker`, `### Triage labels`, `### Domain docs`, `### Testing` and `### Monthly check`, each a sentence or two pointing at its `docs/agents/` file.
