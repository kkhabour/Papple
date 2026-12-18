import { createRoot } from "react-dom/client";
import * as React from "react";
import {
  Button,
  Checkbox,
  Drawer,
  Switch,
  Tabs,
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

// One production export per measurement. The regular consumer checks above
// still exercise these controls together on the default route.
function Probe({ name }: { name: string }) {
  const [count, setCount] = React.useState(0);
  const controls: Record<string, React.ReactNode> = {
    Button: (
      <Button onClick={() => setCount((n) => n + 1)}>Count {count}</Button>
    ),
    Checkbox: <Checkbox label="Accept terms" />,
    Switch: <Switch label="Include notes" />,
    TextField: <TextField label="Reference" />,
    Tabs: (
      <Tabs
        label="Order details"
        panels={{ Overview: "Two notebooks.", Activity: "Order shipped." }}
      />
    ),
    Drawer: (
      <Drawer label="Read source">
        <p>Two notebooks, blue.</p>
      </Drawer>
    ),
  };
  return (
    <div
      id="probe"
      style={{
        display: "grid",
        width: 340,
        margin: "80px auto",
        fontFamily: "system-ui",
      }}
    >
      {controls[name]}
    </div>
  );
}

function ToggleForm({ Control }: { Control: typeof Checkbox | typeof Switch }) {
  const [notify, setNotify] = React.useState(false);
  const [changes, setChanges] = React.useState(0);
  return (
    <form>
      <Control name="terms" value="accepted" required label="Accept terms" />
      <Control
        name="notify"
        label="Email me"
        checked={notify}
        onChange={(event) => {
          setNotify(event.currentTarget.checked);
          setChanges((n) => n + 1);
        }}
      />
      <output>{changes}</output>
      <Control name="locked" label="Managed by team" disabled defaultChecked />
      {Control === Checkbox && (
        <Checkbox
          name="all"
          label="All items"
          ref={(node) => {
            if (node) node.indeterminate = true;
          }}
        />
      )}
    </form>
  );
}

function TextForm() {
  const input = React.useRef<HTMLInputElement>(null);
  const [name, setName] = React.useState("");
  return (
    <form style={{ maxWidth: "100%", fontFamily: "system-ui" }}>
      <TextField label="City" name="city" defaultValue="Rabat" maxLength={12} />
      <TextField
        ref={input}
        label="Project"
        name="project"
        id="project-field"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
        required
        aria-describedby="project-help"
      />
      <span id="project-help">Enter a project name</span>
      <output>{name}</output>
      <TextField
        label="Hidden from submission"
        name="disabled"
        disabled
        defaultValue="off"
      />
      <TextField label="Reference" name="code" readOnly value="007" />
      <button type="button" onClick={() => input.current?.focus()}>
        Focus project
      </button>
    </form>
  );
}

const probe = new URLSearchParams(location.search).get("probe");
createRoot(document.getElementById("root")!).render(
  probe === "TextForm" ? (
    <TextForm />
  ) : probe === "CheckboxForm" || probe === "SwitchForm" ? (
    <ToggleForm Control={probe === "CheckboxForm" ? Checkbox : Switch} />
  ) : probe ? (
    <Probe name={probe} />
  ) : (
    <App />
  ),
);
