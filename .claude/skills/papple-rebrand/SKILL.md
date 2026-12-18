---
name: papple-rebrand
description: Exact rules for renaming HeroUI to Papple in this fork. Use for any rebrand task on code, docs, config or assets.
---

# Papple rebrand rules

Read `papple-process` first.

## Name map

| From | To | Notes |
|---|---|---|
| `@heroui/react` | `@papple/react` | Package names, imports, docs code samples |
| `@heroui/styles` | `@papple/styles` | Also CSS `@import "@heroui/styles"` |
| `@heroui/standard`, `@heroui/testing`, `@heroui/storybook`, `@heroui/docs` | `@papple/…` | Workspace packages |
| `HeroUI` (brand in prose, titles, meta) | `Papple` | |
| `heroui` (lowercase brand word in prose, slugs, ids) | `papple` | |
| `HeroUI v3` / `HeroUI React` | `Papple v3` / `Papple React` | Papple keeps the upstream version numbers (3.2.9) for now |
| `https://heroui.com/<path>` (a docs page) | `/<path>` (relative link to our own page) | Our site has the same paths |
| `https://heroui.com` (site root, in prose) | `https://github.com/kkhabour/Papple` until Papple has a domain | |
| `github.com/heroui-inc/heroui/(tree\|blob)/v3/<path>` | `github.com/kkhabour/Papple/$1/main/<path>` | Same file paths in our repo |
| `heroui-assets.nyc3.cdn.digitaloceanspaces.com` | keep for now | Temporary. A later task moves assets into the repo |
| `github.com/heroui-inc/heroui` | `github.com/kkhabour/Papple` | Except attribution lines |

## Do not rename

- `LICENSE` text and the `Copyright 2025 NextUI Inc.` line.
- `NOTICE` and any "based on HeroUI" credit line.
- Release notes: keep the pages, but the releases index starts with one
  short note: "Papple is based on HeroUI. Releases up to 3.2.9 are HeroUI
  releases." Do not invent Papple release history.
- CSS class names, `data-slot` and `data-*` attributes and CSS variables that
  do not contain the word `heroui`. They define the look. Changing them
  changes nothing visible, so leave them alone.
- Third-party names (React Aria, Tailwind, Next.js, Fumadocs).

## Remove (not rename)

- Links, banners, CTAs and pages that sell HeroUI Pro (`heroui.pro`,
  `NEXT_PUBLIC_PRO_URL`, pre-sale banner, Pro pricing).
- HeroUI company services: Loops newsletter, Featurebase feedback,
  PostHog analytics keys, the HeroUI hosted agent chat. Keep the code path
  disabled when the env var is absent; delete UI that has no working target.
- Sponsor / funding entries that point to HeroUI (`.github/FUNDING.yml`).
- Nothing in the Native docs. HeroUI Native is also Apache-2.0 and will be
  forked into this repo, so the Native docs stay, renamed to Papple Native.

## Logo

Papple has its own mark at `apps/docs/public/icons/papple*.svg` (made by the
orchestrator). Replace every HeroUI logo component and favicon with it. The
logo box keeps the same width and height as the HeroUI logo, so the header
layout numbers stay equal.

## How to check your batch

```bash
# brand words left in your files (must be attribution only)
rg -n -i "heroui" <your files>
# build checks
eval "$(fnm env)"; fnm use 26.13.1
pnpm --filter <package> typecheck
pnpm --filter <package> lint
```
