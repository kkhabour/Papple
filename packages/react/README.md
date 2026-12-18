# Papple

Papple is a free, open-source React component library. It combines the accessibility of [React Aria](https://react-spectrum.adobe.com/react-aria/) with [Tailwind CSS v4](https://tailwindcss.com/). It has a compound component API (`Card.Header`, `Card.Content`, `Select.Item`), needs no `<Provider>`, and works with React 19 and Next.js.

Papple is a fork of [HeroUI](https://github.com/heroui-inc/heroui) v3. See [Credits](#credits).

## Features

- **Accessible by default.** Built on React Aria for keyboard, focus and screen-reader behavior.
- **Tailwind CSS v4.** No CSS-in-JS runtime.
- **Compound components.** Compose parts instead of passing deeply nested props.
- **No provider.** Import a component and use it.

## Packages

| Package | Description |
|---|---|
| `@papple/react` | The React components |
| `@papple/styles` | Styles and theme tokens |

Per-component imports are also available, for example `@papple/react/button`.

## Install

```bash
npm install @papple/react @papple/styles
```

## Quick start

Import the styles in your global CSS file:

```css
@import "tailwindcss";
@import "@papple/styles";
```

Use a component:

```tsx
import { Button } from "@papple/react";

export function App() {
  return <Button onPress={() => alert("Hello")}>Hello Papple</Button>;
}
```

## Documentation

The docs site lives in this repository (`apps/docs`). Run it locally:

```bash
corepack pnpm i
corepack pnpm dev:docs
```

Then open http://localhost:3000.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](https://github.com/kkhabour/Papple/blob/main/CONTRIBUTING.md) and follow the [Code of Conduct](https://github.com/kkhabour/Papple/blob/main/CODE_OF_CONDUCT.md). To report a security problem, read [SECURITY.md](https://github.com/kkhabour/Papple/blob/main/SECURITY.md).

## Credits

Papple is a fork of [HeroUI](https://github.com/heroui-inc/heroui) (formerly NextUI), created by NextUI Inc. and licensed under the Apache License 2.0. Thanks to the HeroUI team and contributors. HeroUI is a trademark of its owners. Papple is not affiliated with or endorsed by them. See [NOTICE](https://github.com/kkhabour/Papple/blob/main/NOTICE).

## License

[Apache-2.0](https://github.com/kkhabour/Papple/blob/main/LICENSE)
