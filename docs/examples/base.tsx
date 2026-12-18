import * as React from "react";
import { Button, ToggleButton, ButtonGroup, IconButton } from "../../src/base";

export function ButtonDemo() {
  const [count, setCount] = React.useState(0);
  return (
    <Button onClick={() => setCount((c) => c + 1)}>
      {count
        ? "Clicked " + count + (count === 1 ? " time" : " times")
        : "Click me"}
    </Button>
  );
}

export function ToggleButtonDemo() {
  return <ToggleButton>Pin to sidebar</ToggleButton>;
}

export function ButtonGroupDemo() {
  return (
    <ButtonGroup label="Editor">
      <Button>Save draft</Button>
      <Button variant="secondary">Discard</Button>
    </ButtonGroup>
  );
}

export function IconButtonDemo() {
  return (
    <IconButton label="Add a note">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path stroke="currentColor" strokeWidth="2" d="M8 1v14M1 8h14" />
      </svg>
    </IconButton>
  );
}
