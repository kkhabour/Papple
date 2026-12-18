import { useState, type ComponentProps } from "react";
export type ButtonProps = ComponentProps<"button"> & {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "tertiary"
    | "soft-danger";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  loading?: boolean;
};
export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  className = "",
  children,
  type = "button",
  disabled,
  ...p
}: ButtonProps) {
  return (
    <button
      {...p}
      type={type}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={"pp-btn " + className}
      data-full={fullWidth || undefined}
      data-variant={variant}
      data-size={size}
    >
      {loading && <span className="pp-spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
export function ToggleButton({
  defaultPressed = false,
  pressed,
  onToggle,
  ...p
}: Omit<ButtonProps, "onToggle"> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onToggle?: (v: boolean) => void;
}) {
  let [local, set] = useState(defaultPressed);
  const on = pressed ?? local;
  return (
    <Button
      variant={on ? "primary" : "secondary"}
      {...p}
      aria-pressed={on}
      onClick={(e) => {
        p.onClick?.(e);
        if (!e.defaultPrevented) {
          if (pressed === undefined) set(!on);
          onToggle?.(!on);
        }
      }}
    />
  );
}
export function ButtonGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="pp-row pp-group" role="group" aria-label={label}>
      {children}
    </div>
  );
}
export function IconButton({
  label,
  className = "",
  ...p
}: ButtonProps & { label: string }) {
  return (
    <Button
      {...p}
      aria-label={label}
      title={label}
      className={"pp-icon " + className}
    />
  );
}
