import * as React from "react";
type Plot = { label: string; color?: string };
type Series = Plot & { values: readonly number[]; labels?: readonly string[] };
const ink = "var(--pp-accent, #1762d9)";
const palette = [ink, "#9874eb", "#22af98", "#f7af49", "#ea6788", "#7487a9"];
const sum = (arr: readonly number[]) => arr.reduce((a, b) => a + b, 0);
const cx = (i: number, len: number) =>
  len === 1 ? 170 : 12 + (i * 316) / (len - 1);
const rotation = (a: number, r: number) => [
  170 + r * Math.sin(a),
  92 - r * Math.cos(a),
];
function Canvas({
  label,
  color = ink,
  summary,
  children,
  small = false,
}: Plot & { summary: string; children: React.ReactNode; small?: boolean }) {
  const titleId = React.useId();
  return (
    <svg
      viewBox="0 0 340 184"
      width={small ? 128 : 340}
      style={{ maxWidth: "100%", height: "auto", color }}
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>{label + ". " + summary}</title>
      {children}
    </svg>
  );
}
function Values({
  label,
  color,
  values,
  labels,
  kind,
}: Series & { kind: string }) {
  const count = values.length;
  if (!count || values.some((n) => !Number.isFinite(n)))
    return <span role="status">{label} · No valid data</span>;
  const ratio = ["pie", "ring", "radar", "funnel", "histogram"].includes(kind);
  if (ratio && (values.some((n) => n < 0) || sum(values) <= 0))
    return (
      <span role="status">
        {label} · Supply non-negative values with a positive total.
      </span>
    );
  const cumulative = [0];
  if (kind === "waterfall")
    values.forEach((v) =>
      cumulative.push(cumulative[cumulative.length - 1] + v),
    );
  const scale = kind === "waterfall" ? cumulative : values;
  const hi = scale.reduce((a, b) => Math.max(a, b), 0),
    lo = scale.reduce((a, b) => Math.min(a, b), 0);
  const y = (v: number) => 170 - (156 * (v - lo)) / (hi - lo || 1);
  const pts = values.map((v, i) => [cx(i, count), y(v)]),
    points = pts.map((p) => p.join(",")).join(" ");
  const w = 316 / count;
  const summary = values
    .map((v, i) => (labels?.[i] || String(i + 1)) + " = " + v)
    .join(", ");
  const name = (i: number) => summary.split(", ")[i];
  let start = 0;
  return (
    <Canvas
      label={label}
      color={color}
      summary={summary}
      small={kind === "spark"}
    >
      {["line", "area", "spark"].includes(kind) ? (
        <>
          {kind === "area" && (
            <polygon
              points={"12," + y(0) + " " + points + " 328," + y(0)}
              fill="currentColor"
              opacity=".16"
            />
          )}
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth={kind === "spark" ? 6 : 3}
            strokeLinejoin="round"
            strokeLinecap="round"
            points={points}
          />
          {pts.map(([x, t], i) => (
            <circle key={i} cx={x} cy={t} r="4" fill="currentColor">
              <title>{name(i)}</title>
            </circle>
          ))}
        </>
      ) : kind === "pie" || kind === "ring" ? (
        values.map((n, i) => {
          let share = (100 * n) / sum(values),
            offset = start;
          start += share;
          return (
            <circle
              key={i}
              cx="170"
              cy="92"
              r={kind === "pie" ? 41 : 64}
              stroke={i ? palette[i % palette.length] : "currentColor"}
              fill="none"
              pathLength={100}
              strokeWidth={kind === "pie" ? 82 : 35}
              strokeDasharray={share + " " + (100 - share)}
              strokeDashoffset={-offset}
              transform="rotate(-90 170 92)"
            >
              <title>{name(i)}</title>
            </circle>
          );
        })
      ) : kind === "radar" ? (
        <>
          {[1, 0.66, 0.33].map((r) => (
            <polygon
              key={r}
              fill="none"
              stroke="currentColor"
              opacity=".24"
              points={values
                .map((v, i) =>
                  rotation((2 * Math.PI * i) / count, 82 * r).join(","),
                )
                .join(" ")}
            />
          ))}
          <polygon
            fill="currentColor"
            fillOpacity=".2"
            stroke="currentColor"
            strokeWidth={2}
            points={values
              .map((v, i) =>
                rotation((2 * Math.PI * i) / count, (82 * v) / hi).join(","),
              )
              .join(" ")}
          />
        </>
      ) : kind === "funnel" ? (
        values.map((v, i) => {
          let a = (150 * v) / hi,
            b = (150 * (values[i + 1] ?? v)) / hi,
            t = 180 / count;
          return (
            <polygon
              key={i}
              fill="currentColor"
              opacity={1 - (i / count) * 0.55}
              points={[
                [170 - a, t * i],
                [170 + a, t * i],
                [170 + b, t * (i + 1) - 2],
                [170 - b, t * (i + 1) - 2],
              ]
                .map((p) => p.join(","))
                .join(" ")}
            >
              <title>{name(i)}</title>
            </polygon>
          );
        })
      ) : kind === "bar" ? (
        values.map((v, i) => (
          <rect
            key={i}
            x={12 + 2 * (170 - Math.max(y(v), y(0)))}
            y={8 + (168 * i) / count}
            height={140 / count}
            width={2 * Math.abs(y(v) - y(0))}
            rx={4}
            fill="currentColor"
          >
            <title>{name(i)}</title>
          </rect>
        ))
      ) : (
        <>
          <path
            d={"M12 " + y(0) + "h316"}
            stroke="currentColor"
            opacity=".25"
          />
          {values.map((v, i) => {
            const a = y(cumulative[i] ?? 0),
              b = y(cumulative[i + 1] ?? v),
              x = 12 + i * w;
            return kind === "lollipop" ? (
              <g key={i} stroke="currentColor" strokeWidth="2">
                <title>{name(i)}</title>
                <line x1={x + w / 2} y1={a} x2={x + w / 2} y2={b} />
                <circle
                  cx={x + w / 2}
                  cy={b}
                  r={Math.min(w * 0.3, 6)}
                  fill="currentColor"
                />
              </g>
            ) : (
              <rect
                key={i}
                x={x + w * 0.07}
                y={Math.min(a, b)}
                width={kind === "histogram" ? w * 0.98 : w * 0.86}
                rx={kind === "histogram" ? 0 : 3}
                height={Math.abs(a - b)}
                fill={v < 0 ? "#cd4760" : "currentColor"}
              >
                <title>{name(i)}</title>
              </rect>
            );
          })}
        </>
      )}
    </Canvas>
  );
}

type Points = Plot & { points: [number, number, number?][] };
function Dots({ label, color, points, bubble }: Points & { bubble: boolean }) {
  let xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  function norm(x: number, range: number[]) {
    let a = Math.min(...range),
      b = Math.max(...range);
    return a === b ? 0.5 : (x - a) / (b - a);
  }
  return (
    <Canvas {...{ label, color }} summary={JSON.stringify(points)}>
      {points.map(([x, y, r], i) => (
        <circle
          key={i}
          fill="currentColor"
          opacity=".7"
          cx={24 + 292 * norm(x, xs)}
          cy={160 - 136 * norm(y, ys)}
          r={bubble ? Math.min(Math.sqrt(Math.abs(r ?? 1)) * 2, 22) : 5}
        >
          <title>{points[i].join(", ")}</title>
        </circle>
      ))}
    </Canvas>
  );
}
type Pair = Plot & { pairs: [number, number][] };
function Pairs({ pairs, label, color, kind }: Pair & { kind: string }) {
  let max = Math.max(
      1,
      ...pairs.flatMap(([a, b]) => (kind === "stack" ? [a + b] : [a, b])),
    ),
    w = 310 / pairs.length;
  if (pairs.some((p) => p.some((v) => !Number.isFinite(v) || v < 0)))
    return <span role="status">Supply non-negative values.</span>;
  return (
    <Canvas {...{ label, color }} summary={JSON.stringify(pairs)}>
      {pairs.map(([x, y], i) => {
        let a = (150 * x) / max,
          b = (150 * y) / max,
          l = 15 + w * i;
        return kind === "slope" ? (
          <path
            key={i}
            d={"M32 " + (166 - a) + " L308 " + (166 - b)}
            strokeWidth="4"
            strokeLinecap="round"
            stroke={i ? palette[i % 6] : "currentColor"}
          >
            <title>{x + " to " + y}</title>
          </path>
        ) : (
          <g key={i}>
            <title>{x + ", " + y}</title>
            <rect
              x={l}
              y={166 - a}
              width={w * (kind === "stack" ? 0.8 : 0.38)}
              height={a}
              rx="2"
              fill="currentColor"
            />
            <rect
              x={l + (kind === "stack" ? 0 : w * 0.4)}
              y={166 - b - (kind === "stack" ? a : 0)}
              width={w * (kind === "stack" ? 0.8 : 0.38)}
              height={b}
              rx="2"
              fill="#9d85df"
            />
          </g>
        );
      })}
    </Canvas>
  );
}

export function LineChart(props: Series) {
  return <Values {...props} kind="line" />;
}
export function Sparkline(props: Series) {
  return <Values {...props} kind="spark" />;
}
export function AreaChart(props: Series) {
  return <Values {...props} kind="area" />;
}
export function BarChart(props: Series) {
  return <Values {...props} kind="bar" />;
}
export function ColumnChart(props: Series) {
  return <Values {...props} kind="column" />;
}
export function PieChart(props: Series) {
  return <Values {...props} kind="pie" />;
}
export function DonutChart(props: Series) {
  return <Values {...props} kind="ring" />;
}
export function RadarChart(props: Series) {
  return <Values {...props} kind="radar" />;
}
export function FunnelChart(props: Series) {
  return <Values {...props} kind="funnel" />;
}
export function LollipopChart(props: Series) {
  return <Values {...props} kind="lollipop" />;
}
export function WaterfallChart(props: Series) {
  return <Values {...props} kind="waterfall" />;
}
export function Histogram(props: Series) {
  return <Values {...props} kind="histogram" />;
}
export function ScatterPlot(props: Points) {
  return <Dots {...props} bubble={false} />;
}
export function BubbleChart(props: Points) {
  return <Dots {...props} bubble={true} />;
}
export function StackedBarChart(props: Pair) {
  return <Pairs {...props} kind="stack" />;
}
export function GroupedBarChart(props: Pair) {
  return <Pairs {...props} kind="group" />;
}
export function SlopeChart(props: Pair) {
  return <Pairs {...props} kind="slope" />;
}
export function GaugeChart({
  label,
  color,
  value,
  max = 100,
}: Plot & { value: number; max?: number }) {
  let v = Math.min(Math.max(value / Math.max(max, 1), 0), 1) * 100;
  return (
    <Canvas {...{ label, color }} summary={value + " of " + max}>
      <path
        d="M30 158a140 140 0 0 1 280 0"
        stroke="var(--pp-chip)"
        fill="none"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <path
        d="M30 158a140 140 0 0 1 280 0"
        stroke="currentColor"
        fill="none"
        pathLength={100}
        strokeDasharray={v + " 100"}
        strokeWidth="26"
        strokeLinecap="round"
      />
      <text
        x="170"
        y="145"
        fill="var(--pp-ink)"
        textAnchor="middle"
        fontSize="42"
      >
        {Math.round(v)}%
      </text>
    </Canvas>
  );
}
export function BulletChart({
  label,
  color,
  value,
  target,
  max = 100,
}: Plot & { value: number; target: number; max?: number }) {
  let w = (x: number) => Math.max(0, Math.min(1, x / Math.max(max, 1))) * 310;
  return (
    <Canvas
      {...{ label, color }}
      summary={value + " / " + max + ", target " + target}
    >
      <rect
        x="15"
        y="67"
        width="310"
        height="50"
        rx="8"
        fill="var(--pp-chip)"
      />
      <rect
        x="15"
        y="77"
        width={w(value)}
        height="30"
        rx="5"
        fill="currentColor"
      />
      <rect
        x={13 + w(target)}
        y="59"
        width="4"
        height="66"
        fill="var(--pp-ink)"
      />
    </Canvas>
  );
}
export function CandlestickChart({
  label,
  color,
  candles,
}: Plot & { candles: [number, number, number, number][] }) {
  const top = Math.max(...candles.map((c) => c[1])),
    bottom = Math.min(...candles.map((c) => c[2]));
  const y = (x: number) => 170 - (156 * (x - bottom)) / (top - bottom || 1),
    w = 316 / candles.length;
  return (
    <Canvas {...{ label, color }} summary={JSON.stringify(candles)}>
      {candles.map(([o, h, l, c], i) => {
        let x = 12 + w * (i + 0.5),
          ink = c >= o ? "var(--pp-good)" : "#cf3858";
        return (
          <g key={i}>
            <title>{[o, h, l, c].join(", ")}</title>
            <path
              d={"M" + x + " " + y(h) + " V" + y(l)}
              stroke={ink}
              strokeWidth={2}
            />
            <rect
              x={x - w * 0.26}
              y={Math.min(y(o), y(c))}
              height={Math.max(1, Math.abs(y(o) - y(c)))}
              width={w * 0.52}
              fill={ink}
            />
          </g>
        );
      })}
    </Canvas>
  );
}
