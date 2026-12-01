# renovate-config

Shared [Renovate](https://docs.renovatebot.com/) settings for my code repos. Each repo's `renovate.json` uses it:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>n9d0g/renovate-config"]
}
```

What it does:

- **Monthly:** early on the 1st (Toronto time), all patch and minor updates go into one PR per repo, plus lockfile maintenance.
- **Release age:** npm versions wait a day, since pnpm refuses anything newer.
- **Majors:** each gets its own PR, labelled `major`.
- **Security fixes:** opened at any time, labelled `security`.
- **Nothing auto-merges.** A monthly Claude run on the 2nd reviews the PRs and merges them once CI passes.
- **Titles:** `build(deps): :package: update …`, a conventional commit that releases a patch version where releases are read from PR titles.

Repos that deploy from a `dev` branch set `"baseBranchPatterns": ["dev"]` in their own `renovate.json`.
