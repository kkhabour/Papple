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
import * as Aria from "react-aria-components";
export type OverlayProps = Label &
  Content & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    closeLabel?: string;
    dismissable?: boolean;
  };
function Overlay({
  label,
  children,
  mode,
  open,
  defaultOpen = false,
  onOpenChange,
  closeLabel = "Close",
  dismissable = true,
}: OverlayProps & { mode: string }) {
  const [internal, setInternal] = useState(defaultOpen);
  const shown = open ?? internal;
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  const request = (next: boolean) => {
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  useEffect(() => {
    const el = ref.current!;
    if (shown && !el.open) el.showModal();
    if (!shown && el.open) el.close();
  }, [shown]);
  return (
    <>
      <Button
        aria-haspopup="dialog"
        aria-expanded={shown}
        aria-controls={id}
        onClick={() => request(true)}
      >
        {label}
      </Button>
      <dialog
        className={"pp-window pp-" + mode}
        id={id}
        aria-labelledby={id + "-title"}
        ref={ref}
        onCancel={(e) => {
          e.preventDefault();
          if (dismissable) request(false);
        }}
        onClick={(e) => {
          if (dismissable && e.target === ref.current) {
            let b = ref.current.getBoundingClientRect();
            if (
              e.clientX < b.left ||
              e.clientX > b.right ||
              e.clientY < b.top ||
              e.clientY > b.bottom
            )
              request(false);
          }
        }}
      >
        <div className="pp-stack">
          <strong id={id + "-title"}>{label}</strong>
          {children}
          <Button onClick={() => request(false)}>{closeLabel}</Button>
        </div>
      </dialog>
    </>
  );
}
export function Badge({ className = "", ...p }: ComponentProps<"span">) {
  return <span {...p} className={"pp-pill " + className} />;
}
export function Card({ className = "", ...p }: ComponentProps<"article">) {
  return <article {...p} className={"pp-card " + className} />;
}
export function Stack({ className = "", ...p }: ComponentProps<"div">) {
  return <div {...p} className={"pp-stack " + className} />;
}
export function Grid({ className = "", ...p }: ComponentProps<"div">) {
  return <div {...p} className={"pp-grid " + className} />;
}
export function Container({ className = "", ...p }: ComponentProps<"div">) {
  return <div {...p} className={"pp-container " + className} />;
}
export function Panel({ className = "", ...p }: ComponentProps<"section">) {
  return <section {...p} className={"pp-box " + className} />;
}
export function Heading({ className = "", ...p }: ComponentProps<"h2">) {
  return <h2 {...p} className={"pp-heading " + className} />;
}
export function Text({ className = "", ...p }: ComponentProps<"span">) {
  return <span {...p} className={"pp-text " + className} />;
}
export function Kbd({ className = "", ...p }: ComponentProps<"kbd">) {
  return <kbd {...p} className={"pp-kbd " + className} />;
}
export function Code({ className = "", ...p }: ComponentProps<"code">) {
  return <code {...p} className={"pp-code " + className} />;
}
export function Quote({ className = "", ...p }: ComponentProps<"blockquote">) {
  return <blockquote {...p} className={"pp-quote " + className} />;
}
export function Banner({ className = "", ...p }: ComponentProps<"aside">) {
  return <aside {...p} className={"pp-banner " + className} />;
}
export function Link(p: ComponentProps<"a">) {
  return <a className="pp-link" {...p} />;
}
export function Chip({
  children,
  onRemove,
}: Content & { onRemove?: () => void }) {
  return (
    <span className="pp-pill">
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={"Remove " + children}
          onClick={onRemove}
        >
          ×
        </button>
      )}
    </span>
  );
}
export function Avatar({ name, src }: { name: string; src?: string }) {
  let [failed, set] = useState("");
  return src && src !== failed ? (
    <img className="pp-avatar" src={src} alt={name} onError={() => set(src)} />
  ) : (
    <span className="pp-avatar" role="img" aria-label={name}>
      {name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
export function AvatarGroup({
  names,
  limit = 5,
}: {
  names: string[];
  limit?: number;
}) {
  return (
    <div className="pp-avatars">
      {names.slice(0, limit).map((n, i) => (
        <Avatar name={n} key={i} />
      ))}
      {names.length > limit && (
        <span className="pp-avatar">+{names.length - limit}</span>
      )}
    </div>
  );
}
export function Divider() {
  return <hr className="pp-divider" />;
}
export function Spacer({ size = 16 }: { size?: number }) {
  return (
    <span
      aria-hidden
      style={{ display: "block", width: size, height: size, flexShrink: 0 }}
    />
  );
}
export function Alert({ children }: Content) {
  return (
    <div role="alert" className="pp-alert">
      {children}
    </div>
  );
}
export function EmptyState({ title, children }: Content & { title: string }) {
  return (
    <div className="pp-empty">
      <strong>{title}</strong>
      <div className="pp-text">{children}</div>
    </div>
  );
}
export function Skeleton({
  width = 120,
  height = 20,
}: {
  width?: number;
  height?: number;
}) {
  return <span aria-hidden className="pp-skeleton" style={{ width, height }} />;
}
export function Spinner({ label }: Label) {
  return <span role="status" aria-label={label} className="pp-spinner" />;
}
export function Progress({
  label,
  value,
  max = 100,
}: Label & { value: number; max?: number }) {
  return (
    <label className="pp-stack">
      {label} · {value} / {max}
      <progress value={value} max={max} />
    </label>
  );
}
export function Meter({
  label,
  value,
  max = 100,
}: Label & { value: number; max?: number }) {
  return (
    <label className="pp-stack">
      {label} · {value} / {max}
      <meter value={value} max={max} />
    </label>
  );
}
export function Tooltip({ label, children }: Label & Content) {
  return (
    <Aria.TooltipTrigger delay={150}>
      <Aria.Button className="pp-btn">{children}</Aria.Button>
      <Aria.Tooltip className="pp-tip">{label}</Aria.Tooltip>
    </Aria.TooltipTrigger>
  );
}
export function Disclosure({ label, children }: Label & Content) {
  return (
    <details className="pp-box">
      <summary>{label}</summary>
      {children}
    </details>
  );
}
export function Accordion({
  sections,
}: {
  sections: Record<string, ReactNode>;
}) {
  let id = useId();
  return (
    <div className="pp-stack">
      {Object.entries(sections).map(([k, v]) => (
        <details key={k} name={id} className="pp-box">
          <summary>{k}</summary>
          {v}
        </details>
      ))}
    </div>
  );
}
export function Toast({
  message,
  duration = 3000,
}: {
  message: string;
  duration?: number;
}) {
  let [show, set] = useState(false);
  useEffect(() => {
    set(!!message);
    let id = setTimeout(() => set(false), duration);
    return () => clearTimeout(id);
  }, [message, duration]);
  return (
    <span role="status">
      {show && <span className="pp-pill">{message}</span>}
    </span>
  );
}
export function Dialog(p: OverlayProps) {
  return <Overlay {...p} mode="Dialog" />;
}
export function Popover({ label, children }: Label & Content) {
  return (
    <Aria.DialogTrigger>
      <Aria.Button className="pp-btn">{label}</Aria.Button>
      <Aria.Popover className="pp-card">
        <Aria.Dialog className="pp-stack" aria-label={label}>
          {children}
          <Aria.Button className="pp-btn" slot="close">
            Close
          </Aria.Button>
        </Aria.Dialog>
      </Aria.Popover>
    </Aria.DialogTrigger>
  );
}
export function Drawer(p: OverlayProps) {
  return <Overlay {...p} mode="Drawer" />;
}
