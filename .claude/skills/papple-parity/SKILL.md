---
name: papple-parity
description: How to measure a Papple docs page against heroui.com by numbers, and how to read and classify the result. Use for every review and every self-check.
---

# Papple parity check

Read `papple-process` first. Never judge by eye. Run the tool and use its numbers.

## Run

```bash
cd /Users/kkhabour/MyProjects/Papple
eval "$(fnm env)"; fnm use 26.13.1
node scripts/parity/compare.mjs /docs/react/components/button /docs/react/components/modal \
  --theme=light --json=/tmp/parity-<batch>-light.json
node scripts/parity/compare.mjs <same paths> --theme=dark --json=/tmp/parity-<batch>-dark.json
```

- Reference: `https://heroui.com/en<path>`. Ours: `http://localhost:4310/en<path>`
  (the orchestrator keeps the dev server running; never start or stop it).
- The tool pairs elements by structure, reads computed styles (fonts, sizes,
  colors, spacing, radius, shadow, transitions, animations) and box sizes.
- Colors are compared as sRGB numbers with ±2 rounding allowed (the live
  site is a production build that writes `lab()`; ours is a dev build).
- Box sizes within 0.5 px are equal.

## Classify every difference

| Class | Meaning | Examples |
|---|---|---|
| `intended` | We changed it on purpose | Brand text (HeroUI → Papple), logo box content, removed HeroUI Pro card or pop-up, removed HeroUI hosted services (agent chat, newsletter), GitHub star count |
| `upstream-drift` | heroui.com runs newer code than our import (`d2fc264`) | A page or prop that does not exist in our `apps/docs/content` or `packages/react` source at all |
| `regression` | Our change broke the look or layout | Different padding, font, color, size, animation on an element we did not mean to change |

Prove the class: for `intended`, name the change; for `upstream-drift`, show
that the reference element is missing from our source (grep); for
`regression`, give the element, property, ref value and our value.

## Known intended differences

- Sidebar card "Build faster with HeroUI Pro" and the fixed bottom-right Pro pop-up.
- Header logo glyph and the word "hero" → Papple mark (box size must stay equal).
- Text width changes caused only by HeroUI → Papple (`box text-diff`).

## Report (your final answer)

For each page: element counts (ref / ours), count per class, and the full list
of `regression` items with numbers. Say what you did not check.
