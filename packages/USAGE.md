# Papple

Import the CSS once. Use a parent with `data-theme="dark"` to select dark mode.

```tsx
import "papple-ui/styles.css"
import { Button } from "papple-ui"

export function SaveDraft({save}: { save: () => void }) {
  return <Button onClick={save}>Save draft</Button>
}
```

See [Papple on GitHub](https://github.com/kkhabour/Papple) for the component catalog, tests, and known limitations.
