import { createRoot } from "react-dom/client";
import * as React from "react";
import {
  Button,
  Drawer,
  Switch,
  ReviewTable,
  Dialog,
  ToggleButton,
  TextField,
} from "papple-ui";
import "papple-ui/styles.css";
function App() {
  const [count, set] = React.useState(0);
  return (
    <div
      style={{
        maxWidth: 520,
        margin: "24px auto",
        padding: 16,
        display: "grid",
        gap: 20,
        fontFamily: "system-ui",
      }}
    >
      <h1>Review orders</h1>
      <Button onClick={() => set((c) => c + 1)}>Count {count}</Button>
      <Button loading onClick={() => set(-1)}>
        Saving
      </Button>
      <ToggleButton>Pin</ToggleButton>
      <Switch label="Include notes" />
      <TextField label="Reference" name="reference" />
      <ReviewTable
        rows={[
          { id: "o1", label: "Order one" },
          { id: "o2", label: "Order two", blocked: true },
        ]}
      />
      <Drawer label="Read source">
        <p>Two notebooks, blue.</p>
      </Drawer>
      <Dialog label="Confirm order">Confirm two notebooks.</Dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
