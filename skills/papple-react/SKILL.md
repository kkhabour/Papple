---
name: papple-react
description: "Papple v3 React component library (Tailwind CSS v4 + React Aria). Use when building UIs with Papple — creating Buttons, Modals, Forms, Cards; installing @papple/react; configuring dark/light themes with oklch variables; or fetching component docs. Keywords: Papple, Hero UI, papple, @papple/react, @papple/styles."
metadata:
  author: papple
  version: "3.0.1"
---

# Papple v3 React Development Guide

Papple v3 is a component library built on **Tailwind CSS v4** and **React Aria Components**, providing accessible, customizable UI components for React applications.

---

## Installation

```bash
npx skills add kkhabour/Papple # then pick papple-react
```

---

## CRITICAL: v3 Only - Ignore v2 Knowledge

**This guide is for Papple v3 ONLY.** Do NOT apply v2 patterns — the provider, styling, and component API all changed:

| Feature       | v2 (DO NOT USE)                   | v3 (USE THIS)                               |
| ------------- | --------------------------------- | ------------------------------------------- |
| Provider      | `<PappleProvider>` required       | **No Provider needed**                      |
| Animations    | `framer-motion` package           | CSS-based, no extra deps                    |
| Component API | Flat props: `<Card title="x">`    | Compound: `<Card><Card.Header>`             |
| Styling       | Tailwind v3 + `@papple/theme`     | Tailwind v4 + `@papple/styles`         	  |
| Packages      | `@papple/system`, `@papple/theme` | `@papple/react`, `@papple/styles` 		  |

```tsx
// DO NOT DO THIS - v2 pattern
import { PappleProvider } from "@papple/react";
import { motion } from "framer-motion";

<PappleProvider>
	<Card title="Product" description="A great product" />
</PappleProvider>;
```

### CORRECT (v3 patterns)

```tsx
// DO THIS - v3 pattern (no provider, compound components)
import { Card } from "@papple/react";

<Card>
	<Card.Header>
		<Card.Title>Product</Card.Title>
		<Card.Description>A great product</Card.Description>
	</Card.Header>
</Card>;
```

**Always fetch v3 docs before implementing.**

---

## Core Principles

- Semantic variants (`primary`, `secondary`, `tertiary`) over visual descriptions
- Composition over configuration (compound components)
- CSS variable-based theming with `oklch` color space
- BEM naming convention for predictable styling

---

## Accessing Documentation & Component Information

**For component details, examples, props, and implementation patterns, always fetch documentation:**

### Installed Docs First

`@papple/react` ships its docs inside the package. When the project has it installed, they match the installed version, so read them before anything else:

- `node_modules/@papple/react/docs/llms.txt` — index: which page to read for a task, plus every component and guide
- `node_modules/@papple/react/docs/components/<name>.md` — one component (kebab-case, e.g. `date-picker.md`)
- `node_modules/@papple/react/docs/guides/<name>.md` — guides (`theming.md`, `styling.md`…)

The scripts below do this for you: `get_component_docs.mjs` and `get_docs.mjs` read the installed docs when they exist and fall back to the network when they do not, if `PAPPLE_DOCS_BASE` is set (Papple has no hosted docs yet). Run them from inside the project.

### With the Papple MCP Server

When the Papple React MCP server is connected, use its tools instead of the scripts. This skill is also served by that server, and the served copy has no `scripts/` folder.

| Instead of                       | Call the tool                                                        |
| -------------------------------- | -------------------------------------------------------------------- |
| `list_components.mjs`            | `list_components`                                                    |
| `get_component_docs.mjs Button`  | `get_component_docs` with `{ "components": ["Button"] }`             |
| `get_source.mjs Button`          | `get_component_source_code` with `{ "components": ["Button"] }`      |
| `get_styles.mjs Button`          | `get_component_source_styles` with `{ "components": ["Button"] }`    |
| `get_theme.mjs`                  | `get_theme_variables`                                                |
| `get_docs.mjs <path>`            | `get_docs` with `{ "path": "/docs/react/getting-started/theming" }`  |

Installed docs still come first: read them when the project has `@papple/react` installed.

### Using Scripts

```bash
# List all available components
node scripts/list_components.mjs

# Get component documentation (MDX)
node scripts/get_component_docs.mjs Button
node scripts/get_component_docs.mjs Button Card TextField

# Get component source code
node scripts/get_source.mjs Button

# Get component CSS styles (BEM classes)
node scripts/get_styles.mjs Button

# Get theme variables
node scripts/get_theme.mjs

# Get non-component docs (guides, releases)
node scripts/get_docs.mjs /docs/react/getting-started/theming
```

### Direct MDX URLs

Component docs: fetch `.mdx` with a concrete kebab-case slug. Run `node scripts/list_components.mjs` (or the `list_components` tool) when the slug is unknown, and never fetch a URL that still contains a placeholder.

Examples:

- Button: `https://github.com/kkhabour/Papple/blob/main/apps/docs/content/docs/en/react/components/(buttons)/button.mdx`
- Modal: `https://github.com/kkhabour/Papple/blob/main/apps/docs/content/docs/en/react/components/(overlays)/modal.mdx`
- Form: `https://github.com/kkhabour/Papple/blob/main/apps/docs/content/docs/en/react/components/(forms)/form.mdx`

Getting started guides: use a concrete topic URL such as `https://github.com/kkhabour/Papple/blob/main/apps/docs/content/docs/en/react/getting-started/(overview)/quick-start.mdx`.

**Important:** Always fetch component docs before implementing. The MDX docs include complete examples, props, anatomy, and API references.

---

## Installation Essentials

### Quick Install

```bash
npm i @papple/styles @papple/react tailwind-variants
```

### Framework Setup (Next.js App Router - Recommended)

1. **Install dependencies:**

```bash
npm i @papple/styles @papple/react tailwind-variants tailwindcss @tailwindcss/postcss postcss
```

2. **Create/update `app/globals.css`:**

```css
/* Tailwind CSS v4 - Must be first */
@import "tailwindcss";

/* Papple v3 styles - Must be after Tailwind */
@import "@papple/styles";
```

3. **Import in `app/layout.tsx`:**

```tsx
import "./globals.css";

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body>
				{/* No Provider needed in Papple v3! */}
				{children}
			</body>
		</html>
	);
}
```

4. **Configure PostCSS (`postcss.config.mjs`):**

```js
export default {
	plugins: {
		"@tailwindcss/postcss": {},
	},
};
```

### Critical Setup Requirements

1. **Tailwind CSS v4 is MANDATORY** - Papple v3 will NOT work with Tailwind CSS v3
2. **Use Compound Components** - Components use compound structure (e.g., `Card.Header`, `Card.Content`)
3. **Use onPress, not onClick** - For better accessibility, use `onPress` event handlers
4. **Import Order Matters** - Always import Tailwind CSS before Papple styles

---

## Component Patterns

All components use the **compound pattern** shown above (dot-notation subcomponents like `Card.Header`, `Card.Content`). Don't flatten to props — always compose with subcomponents. Fetch component docs for complete anatomy and examples.

---

## Semantic Variants

Papple uses semantic naming to communicate functional intent:

| Variant     | Purpose                           | Usage          |
| ----------- | --------------------------------- | -------------- |
| `primary`   | Main action to move forward       | 1 per context  |
| `secondary` | Alternative actions               | Multiple       |
| `tertiary`  | Dismissive actions (cancel, skip) | Sparingly      |
| `danger`    | Destructive actions               | When needed    |
| `ghost`     | Low-emphasis actions              | Minimal weight |
| `outline`   | Secondary actions                 | Bordered style |

**Don't use raw colors** - semantic variants adapt to themes and accessibility.

---

## Theming

Papple v3 uses CSS variables with `oklch` color space:

```css
:root {
	--accent: oklch(0.6204 0.195 253.83);
	--accent-foreground: var(--snow);
	--background: oklch(0.9702 0 0);
	--foreground: var(--eclipse);
}
```

**Get current theme variables:**

```bash
node scripts/get_theme.mjs
```

**Color naming:**

- Without suffix = background (e.g., `--accent`)
- With `-foreground` = text color (e.g., `--accent-foreground`)

**Theme switching:**

```html
<html class="dark" data-theme="dark"></html>
```

For detailed theming, fetch: `https://github.com/kkhabour/Papple/blob/main/apps/docs/content/docs/en/react/getting-started/(handbook)/theming.mdx`

**Global customization and custom themes:** to restyle components app-wide (tokens, BEM class overrides, new variants) or author a complete named light/dark theme, use the `papple-theming` skill. If it is not installed:

```bash
npx skills add kkhabour/Papple # then pick papple-theming
```
