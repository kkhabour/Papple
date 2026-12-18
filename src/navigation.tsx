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
const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : React.useLayoutEffect;
const FOCUSABLE =
  "a[href],button,input,select,textarea,iframe,[contenteditable],[tabindex]:not([tabindex='-1'])";
type Box = { x: number; y: number; w: number; h: number };

export function Tabs({
  panels,
  label,
  onSelect,
}: Label & {
  panels: Record<string, ReactNode>;
  onSelect?: (id: string) => void;
}) {
  const keys = Object.keys(panels);
  const base = useId();
  const [sel, setSel] = useState(keys[0]);
  const current = sel !== undefined && keys.includes(sel) ? sel : keys[0];
  const curRef = useRef(current);
  useIsoLayoutEffect(() => {
    curRef.current = current;
  }, [current]);
  const [fv, setFv] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [edges, setEdges] = useState(0);
  const [panelTab, setPanelTab] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const from = useRef<Box | null>(null);
  const tid = (i: number) => `${base}-tab-${i}`;
  const ci = keys.indexOf(current as string);

  const tabEls = () =>
    Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(":scope > [role=tab]") ??
        [],
    );

  // Position of an element relative to the list (scroll-invariant), unscaled.
  function rel(el: Element): Box | null {
    const list = listRef.current;
    if (!list) return null;
    const a = el.getBoundingClientRect(),
      l = list.getBoundingClientRect(),
      ratio = l.width / (parseFloat(getComputedStyle(list).width) || 1),
      s = Math.abs(ratio - 1) < 0.00001 ? 1 : ratio || 1;
    return {
      x: (a.left - l.left) / s,
      y: (a.top - l.top) / s,
      w: a.width / s,
      h: a.height / s,
    };
  }

  function select(k: string) {
    if (k === curRef.current) return;
    from.current = indRef.current ? rel(indRef.current) : null;
    curRef.current = k;
    setSel(k);
    onSelect?.(k);
  }

  function reveal(tab: HTMLElement) {
    const sc = scrollRef.current;
    if (!sc) return;
    const a = sc.getBoundingClientRect(),
      b = tab.getBoundingClientRect(),
      pad = 4;
    if (b.left - pad < a.left) sc.scrollLeft -= a.left - b.left + pad;
    else if (b.right + pad > a.right) sc.scrollLeft += b.right - a.right + pad;
  }

  function syncEdges() {
    const sc = scrollRef.current;
    if (!sc) return;
    const max = sc.scrollWidth - sc.clientWidth,
      x = Math.abs(sc.scrollLeft),
      rtl = getComputedStyle(sc).direction === "rtl",
      start = x > 1,
      end = x < max - 1,
      left = rtl ? end : start,
      right = rtl ? start : end;
    setEdges((left ? 1 : 0) | (right ? 2 : 0));
  }

  useEffect(() => {
    const sc = scrollRef.current,
      list = listRef.current;
    syncEdges();
    if (!sc || !list || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncEdges);
    ro.observe(sc);
    ro.observe(list);
    return () => ro.disconnect();
  }, [keys.length]);

  // FLIP: start the freshly mounted indicator at the old indicator's box,
  // then release inline styles so CSS transitions to translate:none / 100%.
  useIsoLayoutEffect(() => {
    const f = from.current,
      ind = indRef.current;
    from.current = null;
    if (!ind) return;
    const tab = ind.parentElement as HTMLElement;
    const reduce =
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (f && !reduce) {
      const t = rel(tab);
      if (t) {
        const dx = f.x - t.x,
          dy = f.y - t.y,
          st = ind.style;
        st.setProperty("transition", "none");
        st.setProperty("translate", dy ? `${dx}px ${dy}px` : `${dx}px`);
        st.setProperty("width", f.w + "px");
        st.setProperty("height", f.h + "px");
        void ind.offsetWidth;
        for (const p of ["transition", "translate", "width", "height"])
          st.removeProperty(p);
      }
    }
    reveal(tab);
    syncEdges();
  }, [current]);

  useIsoLayoutEffect(() => {
    const p = panelRef.current;
    setPanelTab(!p?.querySelector(FOCUSABLE));
  }, [current, panels]);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const tabs = tabEls(),
      i = tabs.indexOf(document.activeElement as HTMLElement),
      n = keys.length;
    if (i < 0 || !n) return;
    setFv(keys[i]);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let j: number;
    switch (e.key) {
      case "ArrowRight":
        j = i + (rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        j = i + (rtl ? 1 : -1);
        break;
      case "Home":
        j = 0;
        break;
      case "End":
        j = n - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    j = (j + n) % n;
    select(keys[j]);
    tabs[j]?.focus();
  }

  if (!keys.length) return null;

  return (
    <div className="pp-tabs" data-slot="tabs" data-orientation="horizontal">
      <div className="pp-tabs-track" data-slot="tabs-list-container">
        <div
          ref={scrollRef}
          className="pp-tabs-scroll"
          data-slot="scroll-shadow"
          data-left={edges & 1 ? "" : undefined}
          data-right={edges & 2 ? "" : undefined}
          onScroll={syncEdges}
        >
          <div
            ref={listRef}
            role="tablist"
            aria-label={label}
            aria-orientation="horizontal"
            className="pp-tabs-list"
            data-slot="tabs-list"
            onKeyDown={onKeyDown}
          >
            {keys.map((k, i) => {
              const on = k === current;
              return (
                <div
                  key={k}
                  id={tid(i)}
                  role="tab"
                  tabIndex={on ? 0 : -1}
                  aria-selected={on}
                  aria-controls={on ? `${base}-panel` : undefined}
                  className="pp-tabs-tab"
                  data-slot="tabs-tab"
                  data-selected={on ? "" : undefined}
                  data-hovered={hover === k ? "" : undefined}
                  data-focus-visible={fv === k ? "" : undefined}
                  onPointerDown={(e) => {
                    if (e.pointerType === "mouse" && e.button === 0) select(k);
                  }}
                  onClick={() => select(k)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setHover(k);
                  }}
                  onPointerLeave={() => setHover((h) => (h === k ? null : h))}
                  onFocus={(e) => {
                    setFv(e.currentTarget.matches(":focus-visible") ? k : null);
                    reveal(e.currentTarget);
                  }}
                  onBlur={() => setFv((v) => (v === k ? null : v))}
                >
                  {k}
                  {on && (
                    <div
                      ref={indRef}
                      className="pp-tabs-indicator"
                      data-slot="tabs-indicator"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div
        ref={panelRef}
        key={current}
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={tid(ci)}
        tabIndex={panelTab ? 0 : undefined}
        className="pp-tabs-panel"
        data-slot="tabs-panel"
      >
        {panels[current as string]}
      </div>
    </div>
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
