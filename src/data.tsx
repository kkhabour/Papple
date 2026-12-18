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
import { Avatar } from "./foundation";
type Numbers = { data: Record<string, number> };
export function Table({
  headings,
  rows,
}: {
  headings: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="pp-scroll">
      <table className="pp-table">
        <thead>
          <tr>
            {headings.map((h, i) => (
              <th scope="col" key={i}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function ReviewTable({
  rows,
  onChange,
}: {
  rows: { id: string; label: string; blocked?: boolean }[];
  onChange?: (ids: string[]) => void;
}) {
  let [v, set] = useState<string[]>([]);
  let valid = v.filter((id) => rows.some((r) => r.id === id && !r.blocked));
  return (
    <div className="pp-stack">
      <Table
        headings={["Select", "Record", "Status"]}
        rows={rows.map((r) => [
          <input
            type="checkbox"
            aria-label={r.label}
            disabled={r.blocked}
            checked={valid.includes(r.id)}
            onChange={(e) => {
              let x = e.target.checked
                ? [...valid, r.id]
                : valid.filter((k) => k !== r.id);
              set(x);
              onChange?.(x);
            }}
          />,
          r.label,
          r.blocked ? "Blocked" : "Ready",
        ])}
      />
      <output>{valid.length} selected</output>
    </div>
  );
}
export function MetricCard({
  label,
  value,
  children,
}: Label & { value: ReactNode; children?: ReactNode }) {
  return (
    <div className="pp-box pp-stack">
      <span className="pp-text">{label}</span>
      <strong style={{ fontSize: 28 }}>{value}</strong>
      {children}
    </div>
  );
}
export function MetricGroup({ data }: Numbers) {
  return (
    <div className="pp-row">
      {Object.entries(data).map(([label, v]) => (
        <MetricCard key={label} label={label} value={v} />
      ))}
    </div>
  );
}
export function TrendChip({ percent }: { percent: number }) {
  return (
    <span
      className="pp-pill"
      style={{ color: percent > 0 ? "var(--pp-good)" : undefined }}
    >
      {percent > 0 ? "+" : ""}
      {percent}%
    </span>
  );
}
export function NumberValue({
  value,
  locale = "en-US",
  currency,
}: {
  value: number;
  locale?: string;
  currency?: string;
}) {
  return (
    <data value={value}>
      {new Intl.NumberFormat(
        locale,
        currency ? { style: "currency", currency } : {},
      ).format(value)}
    </data>
  );
}
export function ListBox({ items, label, onSelect }: Pick & Label) {
  return (
    <select
      aria-label={label}
      className="pp-input"
      size={Math.max(2, items.length)}
      onChange={(e) => onSelect?.(e.target.value)}
    >
      {items.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function Calendar({
  label,
  onSelect,
}: Label & { onSelect?: (iso: string) => void }) {
  return (
    <A.Calendar aria-label={label} onChange={(d) => onSelect?.(d.toString())}>
      <div className="pp-row">
        <A.Button aria-label="Previous month" slot="previous">
          ‹
        </A.Button>
        <A.Heading />
        <A.Button aria-label="Next month" slot="next">
          ›
        </A.Button>
      </div>
      <A.CalendarGrid>
        {(date) => <A.CalendarCell date={date} />}
      </A.CalendarGrid>
    </A.Calendar>
  );
}
export function Heatmap({ values }: { values: number[] }) {
  let max = Math.max(...values, 1);
  let [day, set] = useState(0);
  return (
    <div className="pp-stack">
      <div className="pp-heat">
        {values.map((v, i) => (
          <button
            key={i}
            aria-label={"Day " + (i + 1) + ", " + v}
            onFocus={() => set(i)}
            onClick={() => set(i)}
            onMouseEnter={() => set(i)}
            style={{
              background:
                "color-mix(in srgb,var(--pp-accent) " +
                Math.max(8, (v / max) * 100) +
                "%,var(--pp-chip))",
            }}
          />
        ))}
      </div>
      <output>
        Day {day + 1} · {values[day] ?? "No data"}
      </output>
    </div>
  );
}
export function FileTree({ files }: { files: Record<string, string[]> }) {
  return (
    <div className="pp-stack">
      {Object.entries(files).map(([folder, list]) => (
        <details key={folder}>
          <summary>{folder}/</summary>
          <ul>
            {list.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
export function Kanban({
  tasks,
  stages,
  onMove,
}: {
  tasks: string[];
  stages: string[];
  onMove?: (task: string, stage: string) => void;
}) {
  let [s, set] = useState<Record<string, string>>({});
  return (
    <div className="pp-row">
      {stages.map((g) => (
        <div className="pp-stack pp-box" key={g}>
          <strong>{g}</strong>
          {tasks
            .filter((t) => (s[t] ?? stages[0]) === g)
            .map((t) => (
              <label key={t} className="pp-stack">
                {t}
                <select
                  value={g}
                  onChange={(e) => {
                    set({ ...s, [t]: e.target.value });
                    onMove?.(t, e.target.value);
                  }}
                >
                  {stages.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            ))}
        </div>
      ))}
    </div>
  );
}
export function TagList({ items }: Items) {
  return (
    <div className="pp-row">
      {items.map((t) => (
        <span className="pp-pill" key={t}>
          {t}
        </span>
      ))}
    </div>
  );
}
export function Checklist({
  items,
  onChange,
}: Items & { onChange?: (done: string[]) => void }) {
  let [v, set] = useState<string[]>([]);
  return (
    <div className="pp-stack">
      {items.map((t) => (
        <label key={t}>
          <input
            checked={v.includes(t)}
            type="checkbox"
            onChange={(e) => {
              let a = e.target.checked ? [...v, t] : v.filter((x) => x !== t);
              set(a);
              onChange?.(a);
            }}
          />{" "}
          {t}
        </label>
      ))}
      <output>{items.filter((t) => !v.includes(t)).length} remaining</output>
    </div>
  );
}
export function EmptyResults({
  query,
  onClear,
}: {
  query: string;
  onClear?: () => void;
}) {
  return (
    <div className="pp-empty">
      No results for “{query}”{" "}
      {onClear && <Button onClick={onClear}>Clear search</Button>}
    </div>
  );
}
export function AvatarList({ items }: Items) {
  return (
    <div className="pp-stack">
      {items.map((n) => (
        <div key={n} className="pp-row">
          <Avatar name={n} />
          {n}
        </div>
      ))}
    </div>
  );
}
export function DataSummary({ values }: { values: number[] }) {
  let total = values.reduce((a, b) => a + b, 0);
  return (
    <MetricGroup
      data={{
        Count: values.length,
        Total: total,
        ...(values.length ? { Mean: +(total / values.length).toFixed(2) } : {}),
      }}
    />
  );
}
export function DescriptionList({ data }: { data: Record<string, ReactNode> }) {
  return (
    <dl>
      {Object.entries(data).map(([k, v]) => (
        <div key={k} className="pp-row">
          <dt className="pp-text">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
export function KeyValueTable({ data }: { data: Record<string, ReactNode> }) {
  return <Table headings={["Field", "Value"]} rows={Object.entries(data)} />;
}
export function Leaderboard({ data }: Numbers) {
  return (
    <Table
      headings={["Rank", "Name", "Score"]}
      rows={Object.entries(data)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v], i) => [i + 1, k, v])}
    />
  );
}
export function ComparisonTable({
  data,
}: {
  data: Record<string, [ReactNode, ReactNode]>;
}) {
  return (
    <Table
      headings={["Feature", "Before", "After"]}
      rows={Object.entries(data).map(([k, v]) => [k, ...v])}
    />
  );
}
export function DataList({ items }: Items) {
  let [q, set] = useState("");
  let a = items.filter((i) => i.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="pp-stack">
      <input
        type="search"
        aria-label="Filter items"
        placeholder="Filter…"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {a.length ? (
        a.map((i) => <span key={i}>{i}</span>)
      ) : (
        <EmptyResults query={q} onClear={() => set("")} />
      )}
    </div>
  );
}
export function Timeline({ data }: { data: Record<string, string> }) {
  return (
    <ol className="pp-stack pp-Timeline">
      {Object.entries(data).map(([k, v]) => (
        <li key={k}>
          <span className="pp-text">{k}</span> <span className="">{v}</span>
        </li>
      ))}
    </ol>
  );
}
export function StatusList({ data }: { data: Record<string, string> }) {
  return (
    <ul className="pp-stack pp-StatusList">
      {Object.entries(data).map(([k, v]) => (
        <li key={k}>
          <span className="pp-text">{k}</span>{" "}
          <span className="pp-pill">{v}</span>
        </li>
      ))}
    </ul>
  );
}
export function ActivityFeed({ data }: { data: Record<string, string> }) {
  return (
    <ol className="pp-stack pp-ActivityFeed">
      {Object.entries(data)
        .reverse()
        .map(([k, v]) => (
          <li key={k}>
            <span className="pp-text">{k}</span> <span className="">{v}</span>
          </li>
        ))}
    </ol>
  );
}
export function EventLog({ data }: { data: Record<string, string> }) {
  return (
    <div role="log" className="pp-stack pp-EventLog">
      {Object.entries(data).map(([k, v]) => (
        <code key={k}>
          <span className="pp-text">{k}</span> <span className="">{v}</span>
        </code>
      ))}
    </div>
  );
}
