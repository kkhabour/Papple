import * as React from "react";
import {
  useState,
  useRef,
  useId,
  useEffect,
  type ReactNode,
  type ComponentProps,
} from "react";
import { Button } from "./base";
type Content = { children: ReactNode };
type Label = { label: string };
type Items = { items: string[] };
type Pick = Items & { onSelect?: (value: string) => void };
type TextValue = { text: string };

import * as A from "react-aria-components";
type Links = {
  links: Record<string, string>;
  current?: string;
  label?: string;
};
function Actions({
  items,
  label,
  onSelect,
  context,
}: Pick & Label & { context: boolean }) {
  let [open, set] = useState(false);
  return (
    <A.MenuTrigger isOpen={open} onOpenChange={set}>
      <A.Button
        className="pp-btn"
        onContextMenu={(e) => {
          if (context) {
            e.preventDefault();
            set(true);
          }
        }}
      >
        {label}
      </A.Button>
      <A.Popover className="pp-card">
        <A.Menu aria-label={label} onAction={(id) => onSelect?.(String(id))}>
          {items.map((i) => (
            <A.MenuItem key={i} className="pp-tab" id={i}>
              {i}
            </A.MenuItem>
          ))}
        </A.Menu>
      </A.Popover>
    </A.MenuTrigger>
  );
}

export function Navbar({ links, current, label = "Navbar" }: Links) {
  return (
    <div
      role="navigation"
      aria-label={label}
      className="pp-links pp-row pp-box"
    >
      {Object.entries(links).map(([name, url], i) => (
        <React.Fragment key={name}>
          <a aria-current={name === current ? "page" : undefined} href={url}>
            {name}
          </a>
        </React.Fragment>
      ))}
    </div>
  );
}
export function Sidebar({ links, current, label = "Sidebar" }: Links) {
  return (
    <div
      role="navigation"
      aria-label={label}
      className="pp-links pp-stack pp-box"
    >
      {Object.entries(links).map(([name, url], i) => (
        <React.Fragment key={name}>
          <a aria-current={name === current ? "page" : undefined} href={url}>
            {name}
          </a>
        </React.Fragment>
      ))}
    </div>
  );
}
export function Breadcrumbs({ links, current, label = "Breadcrumbs" }: Links) {
  return (
    <div role="navigation" aria-label={label} className="pp-links pp-row">
      {Object.entries(links).map(([name, url], i) => (
        <React.Fragment key={name}>
          {i > 0 && <span aria-hidden>/</span>}
          <a aria-current={name === current ? "page" : undefined} href={url}>
            {name}
          </a>
        </React.Fragment>
      ))}
    </div>
  );
}
export function TableOfContents({
  links,
  current,
  label = "TableOfContents",
}: Links) {
  return (
    <div role="navigation" aria-label={label} className="pp-links pp-stack">
      {Object.entries(links).map(([name, url], i) => (
        <React.Fragment key={name}>
          <a aria-current={name === current ? "page" : undefined} href={url}>
            {name}
          </a>
        </React.Fragment>
      ))}
    </div>
  );
}
export function BottomNav({ links, current, label = "BottomNav" }: Links) {
  return (
    <div
      role="navigation"
      aria-label={label}
      className="pp-links pp-row pp-bottom"
    >
      {Object.entries(links).map(([name, url], i) => (
        <React.Fragment key={name}>
          <a aria-current={name === current ? "page" : undefined} href={url}>
            {name}
          </a>
        </React.Fragment>
      ))}
    </div>
  );
}
export function Pagination({
  pages,
  page,
  onChange,
}: {
  pages: number;
  page?: number;
  onChange?: (v: number) => void;
}) {
  const [cur, set] = useState(1),
    total = Math.max(1, Math.trunc(pages)),
    v = Math.min(total, Math.max(1, page ?? cur));
  function change(x: number) {
    set(x);
    onChange?.(x);
  }
  return (
    <div className="pp-row" role="navigation" aria-label="Pagination">
      <Button
        size="sm"
        variant="secondary"
        disabled={v === 1}
        onClick={() => change(v - 1)}
      >
        Previous
      </Button>
      <output>
        {v} of {total}
      </output>
      <Button
        size="sm"
        variant="secondary"
        disabled={v === total}
        onClick={() => change(v + 1)}
      >
        Next
      </Button>
    </div>
  );
}
export function Tabs({
  panels,
  label,
  onSelect,
}: Label & {
  panels: Record<string, ReactNode>;
  onSelect?: (id: string) => void;
}) {
  return (
    <A.Tabs
      className="pp-stack"
      onSelectionChange={(id) => onSelect?.(String(id))}
    >
      <A.TabList className="pp-row" aria-label={label}>
        {Object.keys(panels).map((n) => (
          <A.Tab key={n} className="pp-tab" id={n}>
            {n}
          </A.Tab>
        ))}
      </A.TabList>
      {Object.entries(panels).map(([n, content]) => (
        <A.TabPanel key={n} id={n}>
          {content}
        </A.TabPanel>
      ))}
    </A.Tabs>
  );
}
export function Stepper({ items, step }: Items & { step: number }) {
  return (
    <ol className="pp-row" style={{ padding: 0 }}>
      {items.map((s, i) => (
        <li
          className="pp-pill"
          aria-current={step === i + 1 ? "step" : undefined}
          style={
            step === i + 1
              ? { background: "var(--pp-accent)", color: "white" }
              : {}
          }
          key={s}
        >
          {i + 1}. {s}
        </li>
      ))}
    </ol>
  );
}
export function SegmentedControl({
  items,
  label,
  onSelect,
  value,
}: Label & Pick & { value?: string }) {
  let [v, set] = useState(items[0]);
  return (
    <A.RadioGroup
      aria-label={label}
      orientation="horizontal"
      className="pp-row pp-box"
      value={value ?? v}
      onChange={(x) => {
        set(x);
        onSelect?.(x);
      }}
    >
      {items.map((x) => (
        <A.Radio className="pp-tab" key={x} value={x}>
          {x}
        </A.Radio>
      ))}
    </A.RadioGroup>
  );
}
export function CommandMenu({ items, onSelect }: Pick) {
  let [q, set] = useState(""),
    ref = useRef<HTMLDialogElement>(null);
  const filtered = items.filter((x) =>
    x.toLowerCase().includes(q.toLowerCase()),
  );
  function choose(s: string) {
    ref.current?.close();
    onSelect?.(s);
  }
  return (
    <>
      <Button
        onClick={() => {
          set("");
          ref.current?.showModal();
        }}
      >
        Find a command
      </Button>
      <dialog ref={ref} className="pp-window" aria-label="Find a command">
        <div className="pp-stack">
          <input
            type="search"
            aria-label="Search commands"
            value={q}
            placeholder="Search commands"
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                filtered[0] &&
                !e.nativeEvent.isComposing
              )
                choose(filtered[0]);
            }}
          />
          {filtered.map((x) => (
            <Button key={x} variant="ghost" onClick={() => choose(x)}>
              {x}
            </Button>
          ))}
          {!filtered.length && "No commands found"}
          <Button onClick={() => ref.current?.close()}>Close</Button>
        </div>
      </dialog>
    </>
  );
}
export function Dropdown(p: Pick & Label) {
  return <Actions {...p} context={false} />;
}
export function ContextMenu(p: Pick & Label) {
  return <Actions {...p} context={true} />;
}
export function Toolbar({ label, items, onSelect }: Pick & Label) {
  return (
    <A.Toolbar aria-label={label} className="pp-row">
      {items.map((s) => (
        <A.Button className="pp-btn" key={s} onPress={() => onSelect?.(s)}>
          {s}
        </A.Button>
      ))}
    </A.Toolbar>
  );
}
export function SkipLink({ target, children }: Content & { target: string }) {
  return (
    <a
      className="pp-link"
      href={"#" + target}
      onClick={(e) => {
        let t = document.getElementById(target);
        if (t) {
          e.preventDefault();
          if (t.tabIndex < 0) t.tabIndex = -1;
          t.focus();
          t.scrollIntoView();
        }
      }}
    >
      {children}
    </a>
  );
}
export function SplitPane({
  first,
  second,
  onChange,
}: {
  first: ReactNode;
  second: ReactNode;
  onChange?: (percent: number) => void;
}) {
  let [v, set] = useState(40);
  return (
    <div className="pp-stack" style={{ width: 420 }}>
      <div style={{ display: "grid", gridTemplateColumns: v + "% 1fr" }}>
        <div className="pp-box">{first}</div>
        <div className="pp-box">{second}</div>
      </div>
      <input
        type="range"
        aria-label="First pane width"
        min={20}
        max={80}
        value={v}
        onChange={(e) => {
          set(+e.target.value);
          onChange?.(+e.target.value);
        }}
      />
    </div>
  );
}
