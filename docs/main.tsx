import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Globe,
  Smartphone,
  Menu,
  X,
  Sun,
  Moon,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  SlidersHorizontal,
  ChevronDown,
  ArrowUpRight,
  RotateCcw,
  Monitor,
  Palette,
  Code2,
} from "lucide-react";
import {
  BookOpen,
  Rocket,
  Boxes,
  Gauge,
  Route,
  PaintBucket,
  Blend,
  BookOpenText,
  SquareTerminal,
  Layers,
  FileCode,
  Palette as Swatch,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import catalog from "../catalog.json";
import raw from "./manifest.json";
import { Button, type ButtonProps } from "../src/base";
import "../src/styles.css";
import "../src/modules.css";
import "./docs.css";
import definitions from "./api.json";
import sizes from "./sizes.json";
const { useState, useEffect, useRef } = React;
const entries: Record<string, { desc: string; module: string; api: string }> =
  raw;
const names = Object.values(catalog).flat();
const groups = Object.entries({
  Buttons: [
    "Button",
    "ButtonGroup",
    "IconButton",
    "ToggleButton",
    "SubmitButton",
    "CopyButton",
  ],
  Forms: [
    ...catalog.Foundations.slice(34, 45).filter(
      (n) => !["Switch", "Slider"].includes(n),
    ),
    ...catalog.Forms.filter((n) => n !== "SubmitButton"),
  ],
  "Date and time": ["DatePicker", "TimePicker", "Calendar"],
  Navigation: catalog.Navigation,
  Overlays: ["Dialog", "Drawer", "Popover", "Toast", "Tooltip"],
  Controls: ["Slider", "RangeSlider", "Switch", "ColorPicker"],
  Feedback: [
    "Alert",
    "Banner",
    "Progress",
    "Meter",
    "Skeleton",
    "Spinner",
    "EmptyState",
  ],
  Layout: [
    "Card",
    "Container",
    "Panel",
    "Grid",
    "Stack",
    "Divider",
    "Spacer",
    "Accordion",
    "Disclosure",
  ],
  Media: ["Avatar", "AvatarGroup"],
  Typography: ["Heading", "Text", "Quote", "Code", "Kbd", "Link"],
  "Data display": [
    "Badge",
    "Chip",
    ...catalog["Data display"].filter((n) => n !== "Calendar"),
  ],
  Charts: catalog.Charts,
  "AI & chat": catalog["AI & chat"],
  "Agent workflows": catalog["Agent workflows"],
  "Voice & audio": catalog["Voice & audio"],
  "Developer tools": catalog["Developer tools"].filter(
    (n) => n !== "CopyButton",
  ),
  Mobile: catalog.Mobile,
});
const icons: Record<string, typeof BookOpen> = {
  Introduction: BookOpen,
  "Quick start": Rocket,
  Components: Boxes,
  Performance: Gauge,
  Theming: PaintBucket,
  Animation: Blend,
  Roadmap: Route,
  "AI prompts": Sparkles,
};
const repo = "https://github.com/kkhabour/Papple";
const live = names.filter((n) => entries[n]);
const menus = {
  "Getting started": [
    "Introduction",
    "Quick start",
    "Components",
    "Performance",
  ],
  Handbook: ["Theming", "Animation", "AI prompts", "Roadmap"],
};
const pages = Object.values(menus).flat();
const modules = import.meta.glob<Record<string, React.ComponentType>>(
  "./examples/*.tsx",
);
const sources = import.meta.glob<string>("./examples/*.tsx", {
  query: "?raw",
  import: "default",
});
const href = (name: string) => "#/" + encodeURIComponent(name);
const route = () => {
  let path = location.hash.slice(2);
  return (
    [...pages, ...names].find((n) => encodeURIComponent(n) === path) ||
    "Components"
  );
};
function copy(text: string, set: (s: string) => void) {
  navigator.clipboard
    .writeText(text)
    .then(() => set("Copied"))
    .catch(() => set("Copy failed"));
  setTimeout(() => set(""), 1700);
}
function CopyControl({ text, label }: { text: string; label?: string }) {
  let [note, set] = useState("");
  return (
    <button
      aria-label={note || label || "Copy code"}
      title={note || label || "Copy code"}
      className={"utility " + (label ? "copy-prompt" : "")}
      onClick={() => copy(text, set)}
    >
      {note ? <Check /> : label ? <Sparkles /> : <Copy />}
      {(label || note) && <span>{note || label}</span>}
    </button>
  );
}
function syntax(code: string) {
  return code.split("\n").map((ln, i) => (
    <div className="line" key={i}>
      <i>{i + 1}</i>
      {ln
        .split(
          /("[^"]*"|'[^']*'|\b(?:import|from|export|function|const|return|true|false|new)\b|\b[A-Z]\w+\b)/g,
        )
        .map((s, j) =>
          j % 2 ? (
            <span
              key={j}
              className={
                /^['"]/.test(s) ? "str" : /^[A-Z]/.test(s) ? "name" : "kw"
              }
            >
              {s}
            </span>
          ) : (
            s
          ),
        )}
      {"\n"}
    </div>
  ));
}
function Snippet({ code, short = false }: { code: string; short?: boolean }) {
  let [open, toggle] = useState(!short);
  return (
    <div className={"snippet " + (open ? "expanded" : "")}>
      <CopyControl text={code} />
      <pre>
        <code>{syntax(code)}</code>
      </pre>
      {short && (
        <button
          aria-expanded={open}
          className="reveal"
          onClick={() => toggle(!open)}
        >
          {open ? "Hide code" : "View code"} <ChevronDown />
        </button>
      )}
    </div>
  );
}
function Preview({
  children,
  code,
  first = false,
}: {
  children: React.ReactNode;
  code: string;
  first?: boolean;
}) {
  let [key, reset] = useState(0);
  let [settings, show] = useState(false);
  let [rtl, dir] = useState(false);
  let [theme, swap] = useState(false);
  return (
    <div className="frame">
      <div
        className={"stage " + (first ? "first" : "")}
        dir={rtl ? "rtl" : "ltr"}
        data-theme={
          theme
            ? document.documentElement.dataset.theme === "dark"
              ? "light"
              : "dark"
            : undefined
        }
      >
        <div className="tools">
          <button
            aria-label="Preview settings"
            aria-expanded={settings}
            onClick={() => show(!settings)}
          >
            <SlidersHorizontal />
          </button>
          {settings && (
            <div className="options">
              <button onClick={() => reset(key + 1)}>
                <RotateCcw /> Reset example
              </button>
              <button onClick={() => dir(!rtl)}>
                <Globe /> {rtl ? "Left to right" : "Right to left"}
              </button>
              <button onClick={() => swap(!theme)}>
                <Sun /> {theme ? "Match page" : "Invert theme"}
              </button>
            </div>
          )}
        </div>
        <div key={key} className="sample">
          {children}
        </div>
      </div>
      <Snippet code={code} short />
    </div>
  );
}
const variants = [
  "primary",
  "secondary",
  "tertiary",
  "outline",
  "ghost",
  "danger",
  "soft-danger",
] as const;
function Buttons() {
  let [variant, set] = useState<ButtonProps["variant"]>("primary");
  return (
    <>
      <h2 id="examples">Examples</h2>
      <h3 id="variants">Variants</h3>
      <Preview
        code={variants
          .map(
            (v) =>
              '<Button variant="' +
              v +
              '">' +
              v[0].toUpperCase() +
              v.slice(1) +
              "</Button>",
          )
          .join("\n")}
      >
        {variants.map((v) => (
          <Button key={v} variant={v} onClick={() => set(v)}>
            {v[0].toUpperCase() + v.slice(1)}
          </Button>
        ))}
      </Preview>
      <h3 id="sizes">Sizes</h3>
      <Preview
        code={["sm", "md", "lg"]
          .map(
            (v) =>
              '<Button size="' +
              v +
              '" variant="' +
              variant +
              '">Save</Button>',
          )
          .join("\n")}
      >
        <Button variant={variant} size="sm">
          Small
        </Button>
        <Button variant={variant}>Medium</Button>
        <Button variant={variant} size="lg">
          Large
        </Button>
      </Preview>
      <h3 id="states">Loading and disabled</h3>
      <Preview
        code={
          "<Button loading>Saving…</Button>\n<Button disabled>Save</Button>"
        }
      >
        <Button loading>Saving…</Button>
        <Button disabled>Save</Button>
      </Preview>
      <h3 id="contrast">Text contrast</h3>
      <p>
        The default blue gives 14 px text about 3.6:1 contrast at rest and 3.1:1
        on hover. Both fall below the WCAG AA minimum of 4.5:1. Use{" "}
        <code>data-contrast="more"</code> on the button or its parent for
        stronger contrast. This style also follows the system setting.
      </p>
      <Preview
        code={
          '<Button data-contrast="more" type="submit">Save changes</Button>'
        }
      >
        <Button data-contrast="more" type="submit">
          Save changes
        </Button>
      </Preview>
    </>
  );
}
function readExample(source: string, n: string) {
  const fn =
    source
      .split("export function " + n + "Demo")[1]
      ?.split("export function ")[0]
      ?.trim() || "";
  const imports = Object.keys(entries).filter(
    (k) => new RegExp("<" + k + "(?=[ /\\\\n>])").test(fn) || k === n,
  );
  return (
    '"use client"\n\nimport * as React from "react"\nimport { ' +
    imports.join(", ") +
    ' } from "papple-ui' +
    (catalog.Mobile.includes(n) ? "/native" : "") +
    '"\n\nexport function Example' +
    fn
  );
}
function API({ name }: { name: string }) {
  const rows = definitions[name as keyof typeof definitions];
  if (!rows?.length) return <p>This component takes no props.</p>;
  return (
    <>
      <p>
        {entries[name].api || "Pass these props to " + name + "."}
        {rows.some((r) => r.native)
          ? " The table includes commonly used native attributes."
          : ""}
      </p>
      <table className="api">
        <thead>
          <tr>
            <th>Prop</th>
            <th>Type</th>
            <th>Required</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td>
                <code>{r.key}</code>
              </td>
              <td>
                <code>{r.type}</code>
              </td>
              <td>{r.optional ? "No" : "Yes"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
function Performance({ name }: { name?: string }) {
  let size = (sizes as Record<string, number>)[name || ""];
  return (
    <>
      <h2 id="performance">Performance</h2>
      {size ? (
        <p>
          Importing <strong>{name}</strong> adds{" "}
          <strong>{(size / 1024).toFixed(2)} KiB</strong> of minified, gzipped
          JavaScript in the isolated example. React, React DOM and CSS are
          excluded. Shared dependencies count once in an app.
        </p>
      ) : (
        <p>
          {name && catalog.Mobile.includes(name)
            ? "Measure frame pacing on a physical device in a release build. The browser preview uses React Native Web."
            : "Run npm run measure to check compressed imports. Test in a production build on the devices your users have."}
        </p>
      )}
      <p>
        We target a visible response within 100 ms for 95% of common
        interactions. This is a target, not a measured result.
      </p>
      <a className="link" href={repo + "/blob/main/PERFORMANCE.md"}>
        Measurement guide <ArrowUpRight />
      </a>
    </>
  );
}
const tiles = new Map<string, React.LazyExoticComponent<React.ComponentType>>();
function Tile({ n }: { n: string }) {
  const root = useRef<HTMLAnchorElement>(null),
    [visible, set] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([row]) => set(row.isIntersecting),
      { rootMargin: "220px" },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  let Demo = tiles.get(n);
  if (!Demo) {
    Demo = React.lazy(async () => ({
      default: (await modules["./examples/" + entries[n].module + ".tsx"]())[
        n + "Demo"
      ],
    }));
    tiles.set(n, Demo);
  }
  return (
    <a className="tile" ref={root} href={href(n)}>
      <div className="tile-box">
        <div
          inert
          aria-hidden="true"
          className={
            [
              "IconButton",
              "Button",
              "ButtonGroup",
              "ToggleButton",
              "SubmitButton",
              "CopyButton",
            ].includes(n)
              ? "mini compact"
              : "mini"
          }
        >
          {visible &&
            (n === "Button" ? (
              <Button>
                <Search size={15} />
                Search
              </Button>
            ) : n === "ToggleButton" ? (
              <>
                <Button variant="secondary">Like</Button>
                <Button variant="tertiary">Liked</Button>
              </>
            ) : (
              <React.Suspense fallback={null}>
                <Demo />
              </React.Suspense>
            ))}
        </div>
      </div>
      <span>{n}</span>
    </a>
  );
}
function Catalog() {
  const [filter, set] = useState(""),
    [kind, select] = useState("All");
  const sections = groups
    .map(([label, list]) => ({
      label,
      list: list.filter(
        (n) =>
          entries[n] &&
          n.toLowerCase().includes(filter.toLowerCase().trim()) &&
          (kind === "All" ||
            (kind === "Native" ? label === "Mobile" : label !== "Mobile")),
      ),
    }))
    .filter((x) => x.list.length);
  return (
    <>
      <p className="lede">
        Browse Papple’s React components. Open a component to try it, read its
        API, and check its bundle size.
      </p>
      <div className="filter">
        <div className="platform">
          {["All", "Web", "Native"].map((k) => (
            <button
              className={kind === k ? "sel" : ""}
              aria-pressed={kind === k}
              onClick={() => select(k)}
              key={k}
            >
              {k}
            </button>
          ))}
        </div>
        <label>
          <Search />
          <input
            type="search"
            placeholder="Filter components"
            aria-label="Filter components"
            value={filter}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      {sections.map(({ label, list }) => (
        <section key={label}>
          <h2 id={label.toLowerCase().replaceAll(" ", "-")}>{label}</h2>
          <div className="tiles">
            {list.map((n) => (
              <Tile key={n} n={n} />
            ))}
          </div>
        </section>
      ))}
      {!sections.length && (
        <p role="status">
          No components match this filter.{" "}
          <button
            className="link"
            onClick={() => {
              set("");
              select("All");
            }}
          >
            Clear filters
          </button>
        </p>
      )}
    </>
  );
}
function Guide({ name }: { name: string }) {
  let [query, set] = useState("");
  if (name === "Components") return <Catalog />;
  if (name === "Roadmap")
    return (
      <>
        <p>
          {live.length} of {names.length} components have examples. The rest are
          listed in the plan.
        </p>
        <input
          className="pp-input"
          placeholder="Filter components"
          aria-label="Filter components"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        {groups.map(([g, ns]) => {
          let list = ns.filter((n) =>
            n.toLowerCase().includes(query.toLowerCase()),
          );
          return list.length ? (
            <section key={g}>
              <h2>{g}</h2>
              <div className="links">
                {list.map((n) =>
                  entries[n] ? (
                    <a key={n} href={href(n)}>
                      {n}
                    </a>
                  ) : (
                    <span key={n}>{n} · planned</span>
                  ),
                )}
              </div>
            </section>
          ) : null;
        })}
      </>
    );
  if (name === "Performance") return <Performance />;
  const content: Record<string, [string, string, string]> = {
    Introduction: [
      "Papple is an open-source collection of React components for everyday interfaces and AI workflows.",
      "Start with a component. Try the preview, expand its source and copy a prompt to adapt it to your app.",
      "Components",
    ],
    "Quick start": [
      "Run the docs locally with Node 22.12 or later and npm.",
      "The examples use the local papple-ui package. Build the library before installing the tarball in another app.",
      "Button",
    ],
    Theming: [
      "Choose a light or dark theme in the toolbar. Change the accent with the palette control.",
      "Set data-theme on the root element. Override tokens on a parent to change only one area.",
      "Animation",
    ],
    Animation: [
      "Motion gives feedback when a control responds.",
      "Press a button to see it compress. Open a panel to follow its transition. With reduced motion enabled the state changes immediately.",
      "Button",
    ],
    "AI prompts": [
      "Copy a prompt from any component page to send its example to your coding assistant.",
      "Prompts run only when you paste them into your own tool. Keep credentials and customer data out of them.",
      "Components",
    ],
  };
  const [a, b, c] = content[name];
  return (
    <>
      <p>{a}</p>
      <h2>{name === "Quick start" ? "Install with npm" : "Using Papple"}</h2>
      {name === "Quick start" && (
        <Snippet
          code={"git clone " + repo + ".git\ncd Papple\nnpm ci\nnpm run dev"}
        />
      )}
      <p>{b}</p>
      {name === "Theming" && (
        <Snippet code={".brand { --pp-accent: #6941cb; }"} />
      )}
      {name === "AI prompts" && (
        <Snippet code="Build a review screen using Papple. Show the proposed change and its source. Require confirmation and preserve focus on cancel." />
      )}
      <a className="link" href={href(c)}>
        {c} <ArrowRight />
      </a>
    </>
  );
}
function App() {
  let [name, go] = useState(route),
    [side, menu] = useState(false),
    [theme, setTheme] = useState(document.documentElement.dataset.theme!),
    [hue, choose] = useState(localStorage.pappleHue || ""),
    [q, query] = useState(""),
    [active, mark] = useState("Usage"),
    [loaded, put] = useState<{
      name: string;
      Demo: React.ComponentType;
      code: string;
    } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    info = entries[name],
    native = catalog.Mobile.includes(name),
    example = loaded?.name === name ? loaded : null,
    nav = [...pages, ...live],
    pos = nav.indexOf(name),
    adj = (d: number) => nav[(pos + d + nav.length) % nav.length],
    toc =
      name === "Components"
        ? groups
            .filter(([g, list]) => list.some((n) => entries[n]))
            .map(([g]) => g)
        : name === "Button"
          ? [
              "Usage",
              "Examples",
              "Variants",
              "Sizes",
              "States",
              "Contrast",
              "API reference",
              "Performance",
            ]
          : ["Usage", "API reference", "Performance"];
  function search() {
    query("");
    dialog.current?.showModal();
  }
  useEffect(() => {
    let change = () => {
      go(route());
      window.scrollTo(0, 0);
      menu(false);
      dialog.current?.close();
    };
    let keys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
      if (e.key === "Escape") menu(false);
    };
    addEventListener("hashchange", change);
    addEventListener("keydown", keys);
    return () => {
      removeEventListener("hashchange", change);
      removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    localStorage.pappleTheme = theme;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.setProperty("--pp-accent", hue);
    document.documentElement.style.setProperty("--pp-button-accent", hue);
    localStorage.pappleHue = hue;
  }, [theme, hue]);
  useEffect(() => {
    document.title = name + " · Papple UI";
    let here = document.querySelector("nav [aria-current]");
    if (here && here.getBoundingClientRect().top > innerHeight - 120)
      here.scrollIntoView({ block: "center" });
    else if (here && here.getBoundingClientRect().top < 115)
      here.scrollIntoView({ block: "start" });
    let valid = true;
    mark("Usage");
    if (info) {
      let f = "./examples/" + info.module + ".tsx";
      Promise.all([modules[f](), sources[f]()]).then(([m, s]) => {
        if (valid)
          put({ name, Demo: m[name + "Demo"], code: readExample(s, name) });
      });
    }
    let spy = () =>
      mark(
        toc
          .filter(
            (s) =>
              (document.getElementById(slug(s))?.getBoundingClientRect().top ??
                1e5) < 150,
          )
          .pop() || "Usage",
      );
    addEventListener("scroll", spy);
    return () => {
      valid = false;
      removeEventListener("scroll", spy);
    };
  }, [name]);
  function slug(s: string) {
    return s.toLowerCase().replaceAll(" ", "-");
  }
  let results = nav
    .filter((n) => n.toLowerCase().includes(q.toLowerCase().trim()))
    .slice(0, 24);
  function navLink(n: string) {
    let Icon = icons[n];
    return (
      <a
        key={n}
        aria-current={n === name ? "page" : undefined}
        onClick={() => {
          menu(false);
          dialog.current?.close();
        }}
        href={href(n)}
      >
        {Icon && <Icon />}
        {n}
        {n === "Components" && <small>{live.length}</small>}
      </a>
    );
  }
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip navigation
      </a>
      <header>
        <button className="open" aria-label="Menu" onClick={() => menu(!side)}>
          {side ? <X /> : <Menu />}
        </button>
        <a className="brand" href={href("Introduction")}>
          <img src="/papple.svg" alt="" />
          Papple
        </a>
        <a className="version" href={href("Roadmap")}>
          v0.1.0 <ChevronDown />
        </a>
        <div className="bar">
          <button
            className="utility"
            aria-label="Search documentation"
            title="Search (⌘ K)"
            onClick={search}
          >
            <Search />
          </button>
          <a
            aria-label="AI prompts"
            href={href("AI prompts")}
            className="utility"
          >
            <Sparkles />
          </a>
          <a className="utility github" href={repo} aria-label="GitHub">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5A11.7 11.7 0 0 0 8.3 23.3c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1.2a11.8 11.8 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.3 2.9.2 3.2.7.8 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .5Z" />
            </svg>
            GitHub
          </a>
          <div className="theme">
            <button
              title="Toggle theme"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Moon /> : <Sun />}
            </button>
            <button
              title="Change accent color"
              aria-label="Change accent color"
              onClick={() => {
                let colors = ["", "#7647cf", "#02735e", "#bd315d"];
                choose(colors[(colors.indexOf(hue) + 1) % colors.length]);
              }}
            >
              <i />
              <ChevronDown />
            </button>
          </div>
        </div>
      </header>
      {side && (
        <button
          className="scrim"
          aria-label="Close menu"
          onClick={() => menu(false)}
        />
      )}
      <nav className={side ? "visible" : ""}>
        <div className="platform">
          <a href={href("Button")} className={!native ? "sel" : ""}>
            <Globe />
            Web
          </a>
          <a
            href={href(
              live.find((n) => catalog.Mobile.includes(n)) || "Roadmap",
            )}
            className={native ? "sel" : ""}
          >
            <Smartphone />
            Native
          </a>
        </div>
        <div className="rail">
          {[
            ...Object.entries(menus),
            ...groups.filter(([g]) =>
              native ? g === "Mobile" : g !== "Mobile",
            ),
          ].map(([g, list]) => {
            let links = list.filter((n) => nav.includes(n));
            return links.length ? (
              <div key={g}>
                <h4>{g}</h4>
                {links.map(navLink)}
                {import.meta.env.DEV && g === "Getting started" && (
                  <a href={info ? "/comparison/#" + name : "/comparison/"}>
                    <Blend /> Comparison
                  </a>
                )}
              </div>
            ) : null;
          })}
        </div>
      </nav>
      <main id="main" tabIndex={-1}>
        <div className="heading">
          <h1>{name === "Components" ? "All Components (React)" : name}</h1>
          {name !== "Components" && (
            <div className="bar">
              {info && (
                <CopyControl
                  label="Copy prompt"
                  text={
                    "Use the Papple " +
                    name +
                    " component. " +
                    info.desc +
                    " Keep keyboard access, both themes and reduced motion. Adapt this example to my project.\n" +
                    (example?.code || "")
                  }
                />
              )}
              <a title={adj(-1)} className="utility" href={href(adj(-1))}>
                <ArrowLeft />
              </a>
              <a title={adj(1)} className="utility" href={href(adj(1))}>
                <ArrowRight />
              </a>
            </div>
          )}
        </div>
        {info ? (
          <>
            <p className="lede">{info.desc}</p>
            {native && (
              <p>
                React Native Web preview. Gestures may differ on your phone.
              </p>
            )}
            <h2 id="usage">Usage</h2>
            {example ? (
              <Preview key={name} code={example.code} first>
                <example.Demo />
              </Preview>
            ) : (
              <p>Loading example…</p>
            )}
            {name === "Button" && <Buttons />}
            <h2 id="api-reference">API reference</h2>
            <API name={name} />
            <a
              className="link"
              href={repo + "/blob/main/src/" + info.module + ".tsx"}
            >
              View source <ArrowUpRight />
            </a>
            <Performance name={name} />
          </>
        ) : pages.includes(name) ? (
          <Guide key={name} name={name} />
        ) : (
          <a href={href("Roadmap")}>See roadmap</a>
        )}
        <footer>
          <a href={href(adj(-1))}>
            <ArrowLeft />
            {adj(-1)}
          </a>
          <a href={href(adj(1))}>
            {adj(1)}
            <ArrowRight />
          </a>
        </footer>
      </main>
      <aside className={name === "Button" ? "nested" : ""}>
        {(info || name === "Components") && (
          <>
            <h4>On this page</h4>
            {toc.map((s) => (
              <button
                className={s === active ? "current" : ""}
                key={s}
                onClick={() =>
                  document.getElementById(slug(s))?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion:reduce)")
                      .matches
                      ? "instant"
                      : "smooth",
                  })
                }
              >
                {s === "States" ? "Loading and disabled" : s}
              </button>
            ))}
          </>
        )}
        <h4>Resources</h4>
        <a href={repo}>
          <Code2 /> Source <ArrowUpRight />
        </a>
        <a href={repo + "/blob/main/PLAN.md"}>
          <Route /> Project plan <ArrowUpRight />
        </a>
        <a href={href("AI prompts")}>
          <Sparkles /> AI prompts
        </a>
        <div className="support">
          <strong>Contribute to Papple</strong>
          <p>Help improve a component or report an issue.</p>
          <a href={repo + "/issues"}>
            Open GitHub <ArrowUpRight />
          </a>
        </div>
      </aside>
      <dialog
        ref={dialog}
        className="search"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <div className="query">
            <Search />
            <input
              placeholder="Search Papple…"
              aria-label="Search Papple"
              value={q}
              onChange={(e) => query(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) {
                  location.hash = href(results[0]);
                  dialog.current?.close();
                }
              }}
            />
            <button onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          {results.map(navLink)}
          {!results.length && <p>No matches. Try another name.</p>}
        </div>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
