import * as React from "react";
import {
  Navbar,
  Sidebar,
  Breadcrumbs,
  TableOfContents,
  BottomNav,
  Pagination,
  Tabs,
  Stepper,
  SegmentedControl,
  CommandMenu,
  Dropdown,
  ContextMenu,
  Toolbar,
  SkipLink,
  SplitPane,
} from "../../src/navigation";

export function NavbarDemo() {
  return (
    <>
      <Navbar
        links={{
          Home: "#/Introduction",
          Library: "#/Components",
          Button: "#/Button",
        }}
        current="Button"
      />
    </>
  );
}

export function SidebarDemo() {
  return (
    <>
      <Sidebar
        links={{
          Home: "#/Introduction",
          Library: "#/Components",
          Button: "#/Button",
        }}
        current="Button"
      />
    </>
  );
}

export function BreadcrumbsDemo() {
  return (
    <>
      <Breadcrumbs
        links={{
          Home: "#/Introduction",
          Library: "#/Components",
          Button: "#/Button",
        }}
        current="Button"
      />
    </>
  );
}

export function TableOfContentsDemo() {
  return (
    <>
      <TableOfContents
        links={{
          Home: "#/Introduction",
          Library: "#/Components",
          Button: "#/Button",
        }}
        current="Button"
      />
    </>
  );
}

export function BottomNavDemo() {
  return (
    <>
      <BottomNav
        links={{
          Home: "#/Introduction",
          Library: "#/Components",
          Button: "#/Button",
        }}
        current="Button"
      />
    </>
  );
}

export function PaginationDemo() {
  return (
    <>
      <Pagination pages={8} />
    </>
  );
}

export function TabsDemo() {
  return (
    <>
      <Tabs
        label="Project"
        panels={{ Details: "Created May 12", Activity: "No updates yet." }}
      />
    </>
  );
}

export function StepperDemo() {
  return (
    <>
      <Stepper items={["Draft", "Review", "Publish"]} step={2} />
    </>
  );
}

export function SegmentedControlDemo() {
  return (
    <>
      <SegmentedControl label="Layout" items={["Grid", "List"]} />
    </>
  );
}

export function CommandMenuDemo() {
  const [v, set] = React.useState("");
  return (
    <>
      <CommandMenu
        items={["Create draft", "Open files", "Find a project"]}
        onSelect={set}
      />
      <output>{v}</output>
    </>
  );
}

export function DropdownDemo() {
  const [v, set] = React.useState("");
  return (
    <>
      <Dropdown
        label="Actions"
        items={["Duplicate", "Archive"]}
        onSelect={set}
      />
      <output>{v}</output>
    </>
  );
}

export function ContextMenuDemo() {
  const [v, set] = React.useState("");
  return (
    <>
      <ContextMenu
        label="Actions"
        items={["Duplicate", "Archive"]}
        onSelect={set}
      />
      <output>{v}</output>
    </>
  );
}

export function ToolbarDemo() {
  const [v, set] = React.useState("");
  return (
    <>
      <Toolbar
        label="Formatting"
        items={["Bold", "Italic", "Undo"]}
        onSelect={set}
      />
      <output>{v}</output>
    </>
  );
}

export function SkipLinkDemo() {
  return (
    <>
      <SkipLink target="main">Skip to content</SkipLink>
    </>
  );
}

export function SplitPaneDemo() {
  return (
    <>
      <SplitPane first="Inbox" second="Selected message" />
    </>
  );
}
