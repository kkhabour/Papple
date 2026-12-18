import { useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "./fixture.css";

export const labels = {
  Button: "Click me",
  Switch: "Enable notifications",
  Checkbox: "Accept terms and conditions",
  TextField: "Email",
  placeholder: "you@example.com",
  Tabs: "Project",
  Drawer: "Project details",
  description: "Review the changes before publishing.",
  close: "Close",
};

export const panels = {
  Overview: "View your project overview.",
  Analytics: "View your usage data.",
  Reports: "View your reports.",
};

export function mount(fixtures) {
  const query = new URLSearchParams(location.search);
  const theme = query.get("theme") ?? "light";
  const component = query.get("component");
  const disabled = query.get("disabled") === "1";
  if (!["light", "dark"].includes(theme)) throw Error("Unknown theme");
  if (!Object.hasOwn(fixtures, component)) throw Error("Unknown component");
  const Fixture = fixtures[component];
  document.documentElement.className = theme;
  document.documentElement.dataset.theme = theme;
  function Subject() {
    const [count, setCount] = useState(0);
    return (
      <div id="subject" data-count={count}>
        <Fixture disabled={disabled} activate={() => setCount((n) => n + 1)} />
      </div>
    );
  }
  createRoot(document.getElementById("root")).render(<Subject />);
}
