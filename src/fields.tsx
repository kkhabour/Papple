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
type FieldProps = Label & Omit<ComponentProps<"input">, "type">;
function Field({ label, type, ...p }: FieldProps & { type: string }) {
  let check = type === "checkbox";
  return (
    <label className={check ? "pp-row" : "pp-stack"}>
      {!check && label}
      <input type={type} className={check ? "pp-check" : "pp-input"} {...p} />
      {check && label}
    </label>
  );
}
// TextField structure adapted from HeroUI 3.2.9 for Papple's native input.
// Copyright 2025 NextUI Inc. See packages/ui/THIRD_PARTY_NOTICES.md.
export function TextField({
  label,
  id,
  className,
  type = "text",
  ...p
}: FieldProps & {
  type?: "text" | "email" | "password" | "search" | "url" | "tel";
}) {
  let autoId = useId();
  let inputId = id || autoId;
  return (
    <div data-slot="textfield" className="pp-tf">
      <label data-slot="label" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...p}
        id={inputId}
        type={type}
        data-slot="input"
        className={className ? "pp-tf-input " + className : "pp-tf-input"}
      />
    </div>
  );
}
export function SearchField(p: FieldProps) {
  return <Field type="search" {...p} />;
}
export function NumberField(p: FieldProps) {
  return <Field type="number" {...p} />;
}
export function PasswordField(p: FieldProps) {
  return <Field type="password" {...p} />;
}
export function FileInput(p: FieldProps) {
  return <Field type="file" {...p} />;
}
export function ColorPicker(p: FieldProps) {
  return <Field type="color" {...p} />;
}
export function DatePicker(p: FieldProps) {
  return <Field type="date" {...p} />;
}
export function TimePicker(p: FieldProps) {
  return <Field type="time" {...p} />;
}
export function Slider(p: FieldProps) {
  return <Field type="range" {...p} />;
}
// Switch geometry adapted from HeroUI 3.2.9 for Papple's native input.
// Copyright 2025 NextUI Inc. See packages/ui/THIRD_PARTY_NOTICES.md.
export function Switch({ label, ...p }: FieldProps) {
  return (
    <div data-slot="switch" className="pp-sw">
      <label data-slot="switch-content">
        <span>
          <input type="checkbox" role="switch" {...p} />
        </span>
        <span data-slot="switch-control">
          <span data-slot="switch-thumb" />
        </span>
        <span data-slot="label">{label}</span>
      </label>
    </div>
  );
}
// Indicator geometry adapted from HeroUI 3.2.9 for Papple's native input.
// Copyright 2025 NextUI Inc. See packages/ui/THIRD_PARTY_NOTICES.md.
export function Checkbox({ label, ...p }: FieldProps) {
  return (
    <div data-slot="checkbox" className="pp-cb">
      <label data-slot="checkbox-content">
        <span>
          <input type="checkbox" {...p} />
        </span>
        <span data-slot="checkbox-control">
          <span aria-hidden="true" data-slot="checkbox-indicator">
            <svg
              aria-hidden="true"
              data-slot="checkbox-default-indicator--checkmark"
              fill="none"
              role="presentation"
              stroke="currentColor"
              strokeDasharray="22"
              strokeDashoffset="66"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 17 18"
            >
              <polyline points="1 9 7 14 15 4" />
            </svg>
            <svg
              aria-hidden="true"
              data-slot="checkbox-default-indicator--indeterminate"
              fill="none"
              role="presentation"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="3"
              viewBox="0 0 24 24"
            >
              <line x1="21" x2="3" y1="12" y2="12" />
            </svg>
          </span>
        </span>
        {label}
      </label>
    </div>
  );
}
export function PhoneField(p: FieldProps) {
  return <Field type="tel" {...p} />;
}
export function EmailField(p: FieldProps) {
  return <Field type="email" {...p} />;
}
export function URLField(p: FieldProps) {
  return <Field type="url" {...p} />;
}
export function CurrencyField(p: FieldProps) {
  return <Field type="number" step="0.01" {...p} />;
}
export function OTPInput(p: FieldProps) {
  return (
    <Field
      type="text"
      inputMode="numeric"
      pattern="[0-9]{6}"
      autoComplete="one-time-code"
      maxLength={6}
      {...p}
    />
  );
}
export function ConsentField(p: FieldProps) {
  return <Field type="checkbox" required {...p} />;
}
export function Form(p: ComponentProps<"form">) {
  return (
    <form className="pp-stack" {...p}>
      {p.children}
    </form>
  );
}
export function Fieldset(p: ComponentProps<"fieldset">) {
  return (
    <fieldset className="pp-stack" {...p}>
      {p.children}
    </fieldset>
  );
}
export function FormField(p: ComponentProps<"label">) {
  return (
    <label className="pp-stack" {...p}>
      {p.children}
    </label>
  );
}
export function RequiredMark(p: ComponentProps<"span">) {
  return (
    <span className="pp-stack" {...p}>
      <span aria-label="required">*</span>
    </span>
  );
}
export function FieldError(p: ComponentProps<"span">) {
  return (
    <span className="pp-alert" role="alert" {...p}>
      {p.children}
    </span>
  );
}
export function HelpText(p: ComponentProps<"small">) {
  return (
    <small className="pp-text" {...p}>
      {p.children}
    </small>
  );
}
export function TextArea({ label, ...p }: Label & ComponentProps<"textarea">) {
  return (
    <label className="pp-stack">
      {label}
      <textarea rows={4} className="pp-input" {...p} />
    </label>
  );
}
export function RadioGroup({
  label,
  items,
  onSelect,
  name,
}: Label & Pick & { name?: string }) {
  let id = useId();
  return (
    <fieldset className="pp-stack pp-box">
      <legend>{label}</legend>
      {items.map((s) => (
        <label key={s}>
          <input
            type="radio"
            name={name || id}
            value={s}
            onChange={() => onSelect?.(s)}
          />{" "}
          {s}
        </label>
      ))}
    </fieldset>
  );
}
export function Select({
  label,
  items,
  ...p
}: Label & Items & ComponentProps<"select">) {
  return (
    <label className="pp-stack">
      {label}
      <select className="pp-input" multiple={false} {...p}>
        {items.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  );
}
export function MultiSelect({
  label,
  items,
  ...p
}: Label & Items & ComponentProps<"select">) {
  return (
    <label className="pp-stack">
      {label}
      <select className="pp-input" multiple={true} {...p}>
        {items.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  );
}
export function RangeSlider({
  max = 100,
  min = 0,
  onChange,
}: {
  max?: number;
  min?: number;
  onChange?: (a: number, b: number) => void;
}) {
  let [[a, b], set] = useState([min, max]);
  function update(x: number, y: number) {
    set([x, y]);
    onChange?.(x, y);
  }
  return (
    <div className="pp-stack">
      <Slider
        label={"From " + a}
        min={min}
        max={max}
        value={a}
        onChange={(e) => update(Math.min(+e.target.value, b), b)}
      />
      <Slider
        label={"To " + b}
        min={min}
        max={max}
        value={b}
        onChange={(e) => update(a, Math.max(a, +e.target.value))}
      />
    </div>
  );
}
export function CharacterCount({ text, max }: TextValue & { max: number }) {
  return (
    <output className="pp-text">
      {text.length} / {max}
    </output>
  );
}
export function TagInput({
  label,
  onChange,
}: Label & { onChange?: (tags: string[]) => void }) {
  let [tags, set] = useState<string[]>([]);
  function update(t: string[]) {
    set(t);
    onChange?.(t);
  }
  return (
    <div className="pp-stack">
      <TextField
        label={label}
        placeholder="Type and press Enter"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            let v = e.currentTarget.value.trim();
            if (v && !tags.includes(v)) update([...tags, v]);
            e.currentTarget.value = "";
          }
        }}
      />
      <div className="pp-row">
        {tags.map((t) => (
          <Button
            key={t}
            size="sm"
            variant="secondary"
            aria-label={"Remove " + t}
            onClick={() => update(tags.filter((x) => x !== t))}
          >
            {t} ×
          </Button>
        ))}
      </div>
    </div>
  );
}
export function DropZone({
  label,
  onFiles,
}: Label & { onFiles?: (files: File[]) => void }) {
  let [v, set] = useState("");
  function pick(f: FileList | null) {
    if (f) {
      set(Array.from(f, (x) => x.name).join(", "));
      onFiles?.(Array.from(f));
    }
  }
  return (
    <div
      className="pp-box"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        pick(e.dataTransfer.files);
      }}
    >
      <FileInput
        multiple
        label={label}
        onChange={(e) => pick(e.target.files)}
      />
      <output>{v}</output>
    </div>
  );
}
export function Rating({
  label,
  onSelect,
}: Label & { onSelect?: (n: number) => void }) {
  let [v, set] = useState(0);
  return (
    <div className="pp-stack">
      {label}
      <div className="pp-row">
        {[1, 2, 3, 4, 5].map((n) => (
          <Button
            key={n}
            size="sm"
            variant={v >= n ? "primary" : "secondary"}
            aria-pressed={v === n}
            onClick={() => {
              set(n);
              onSelect?.(n);
            }}
          >
            {n}
          </Button>
        ))}
      </div>
    </div>
  );
}
export function Autocomplete({ label, items, ...p }: FieldProps & Items) {
  let id = useId();
  return (
    <>
      <TextField {...p} label={label} list={id} />
      <datalist id={id}>
        {items.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
    </>
  );
}
export function DateRangePicker({
  onChange,
}: {
  onChange?: (start: string, end: string) => void;
}) {
  let [a, setA] = useState(""),
    [b, setB] = useState("");
  return (
    <div className="pp-row">
      <DatePicker
        label="Start"
        value={a}
        max={b || undefined}
        onChange={(e) => {
          setA(e.target.value);
          onChange?.(e.target.value, b);
        }}
      />
      <DatePicker
        label="End"
        min={a}
        value={b}
        onChange={(e) => {
          setB(e.target.value);
          onChange?.(a, e.target.value);
        }}
      />
    </div>
  );
}
export function SubmitButton(p: ComponentProps<typeof Button>) {
  return <Button {...p} type="submit" />;
}
