---
name: papple-process
description: The Papple team process. Read it before any task in this repo, as a builder, a reviewer or the orchestrator. It says what Papple is, what may be copied, how work is split, how it is checked, and when a task is done.
---

# Papple process

Papple is a free, open-source React UI library. Its base is a fork of
HeroUI v3 (Apache-2.0), imported unchanged from
`heroui-inc/heroui@d2fc26449ee511a2aa83912621902193a0d64e17` and then renamed.

## Goal

The Papple docs site and the free components must match heroui.com
**by numbers**: the same fonts, text sizes, colors, spacing, radii, shadows,
animations and timing. "It looks the same" is never proof. A number is proof.

## What we may copy, and what we may not

| Source | Copy? | Why |
|---|---|---|
| `heroui-inc/heroui` code, docs text, CSS (Apache-2.0) | Yes | License allows it. Keep `LICENSE` and `NOTICE` |
| The HeroUI name, logo and favicon | No | Trademark. Use the Papple name and logo |
| HeroUI Pro code, Pro docs, Pro demos (heroui.pro) | **Never** | Paid, private license. Do not open Pro docs pages for code or exact visuals |
| HeroUI's CDN images in our shipped site | Not long term | Ship our own assets. A hotlink is a temporary step only |

Papple's own new components (the "Pro-like" set) are written from scratch.
They reuse Papple's own tokens (colors, spacing, radius, motion), so they look
like the rest of the library. They are never a copy of a Pro component.

## Roles

| Role | Model | Does |
|---|---|---|
| Orchestrator | Opus | Splits work, starts agents, merges results, decides |
| Builder | Sonnet | Changes code for one batch of files or components |
| Reviewer | Sonnet | Measures a batch against heroui.com with the parity tool. Reports numbers. Changes nothing |

## Flow for every batch

```
plan batch (≤ 10 items)
  → builder works      (one batch, its own file list, no other files)
  → builder self-check (typecheck + lint on touched packages, parity tool)
  → reviewer measures  (parity tool, every item, numbers in the report)
  → fail? builder fixes → reviewer again (max 2 rounds, then orchestrator)
  → orchestrator commits the batch (Conventional Commit message)
```

## Rules for every agent

1. Touch only the files in your task. Never `git commit`, `git push`,
   `git checkout` or `git reset`. The orchestrator owns git.
2. Use Node 26 and the pinned pnpm: run `eval "$(fnm env)"; fnm use 26.13.1`
   first in every shell command that runs node or pnpm.
3. No guessing. A fact is measured, read in code, or written as "not checked".
4. Never add secrets, tokens, analytics keys or personal data to the repo.
5. Keep upstream copyright lines. Never remove `LICENSE` or `NOTICE`.
6. Your final answer is data for the orchestrator: what you changed (paths),
   what you measured (numbers), what failed, what you did not check.

## Done means

- `pnpm typecheck` and `pnpm lint` pass for the touched packages.
- The parity tool shows 0 style differences for each item, or each left
  difference is listed with its reason (for example: our logo is a different
  shape on purpose).
- No `HeroUI` brand text is left in the touched files, except in
  attribution (`NOTICE`, README credits, license headers, changelog history).
