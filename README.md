<img src="public/papple.svg" width="54" alt="Papple">

# Papple

Free React components for everyday interfaces and AI workflows. Explore a working example, copy its source, or take a prompt into your editor.

![Browse Papple’s React components](images/Components-1440-dark.png)

## Try it locally

Use Node 22.12+ and npm.

```sh
git clone https://github.com/kkhabour/Papple.git
cd Papple
npm ci
npm run dev
```

Open [localhost on port 4820](http://localhost:4820). Set `DOCS_PORT` in `.env` to change the port. Press ⌘K or Ctrl K to search. Open the sliders in a preview to reset the example, flip the reading direction or invert the theme.

## Use the library in an app

Run `npm run pack:ui` from this repository. Install the resulting file in your React 19 app with `npm install /path/to/papple-ui-0.1.0.tgz`. This project has no published npm release yet.

```tsx
import 'papple-ui/styles.css'
import { Button, Drawer } from 'papple-ui'

export function OrderDetails({note}: {note: string}) {
  return <Drawer label="Read source">{note}</Drawer>
}
```

The library ships ES modules and TypeScript declarations. Import the CSS once. Scope dark mode by setting `data-theme="dark"` on a parent. Change `--pp-accent` to match your brand.

![Button API and examples](images/Button-1440-light.png)

## Verify a change

Follow the [independent component review](REVIEW.md) for every control. Run `npm run review:status` to see coverage. Run `npm run review -- Button` for an isolated package comparison. Each measured region and every reviewer category must reach 10/10. In local development, open [Comparison](http://localhost:4820/comparison/) to follow results and check budgets.

- Run `npm run build` to check types and build the library and docs.
- With the site running, use `npm run verify` to exercise the catalog in Chrome. Use `npm run shots` to capture desktop and mobile screenshots.
- Run `npm run consumer` to install the archive in a separate fixture. Run `npm run bench` to check the resulting production build in Chrome. See [how we measure](PERFORMANCE.md).
- Use `npm run measure` when the library changes. Run `npm run api` to regenerate component prop tables from TypeScript.

## Development

Papple is in development. Follow the [250-component plan](PLAN.md) and [measurement guide](PERFORMANCE.md). Use the source here until packages are published. No API keys or hosted services are needed for examples.

MIT © Papple contributors. See the [third-party notices](packages/ui/THIRD_PARTY_NOTICES.md) for adapted material.
