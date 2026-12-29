"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export const money = (value: number): string => new Intl.NumberFormat("vi-VN").format(Math.round(value));

/** "1.250.000 đ", with a minus sign for a negative number. */
export function Money({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={className}>
      {value < 0 ? "−" : ""}
      {money(Math.abs(value))} đ
    </span>
  );
}

export function Chip({
  active,
  onClick,
  children,
  tone = "accent",
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  tone?: "accent" | "danger";
}) {
  const on = tone === "danger" ? "border-danger bg-danger-bg text-danger" : "border-accent bg-accent/10 text-accent";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${
        active ? on : "border-border bg-surface text-foreground hover:border-accent/40"
      }`}
    >
      {children}
    </button>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-foreground">
        {label}
      </label>
      <div id={id}>{children}</div>
      {hint && <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "w-full min-h-12 rounded-xl border-2 border-border bg-surface px-3 py-2.5 text-base text-foreground outline-none transition-colors focus:border-accent";

/** An amount typed with digits only; shown with dots between thousands. */
export function MoneyInput({
  value,
  onChange,
  autoFocus,
  big,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  autoFocus?: boolean;
  big?: boolean;
  label: string;
}) {
  const shown = value > 0 ? money(value) : "";
  return (
    <div className="flex gap-2">
      <input
        aria-label={label}
        inputMode="numeric"
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder="0"
        value={shown}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 13);
          onChange(digits === "" ? 0 : Number(digits));
        }}
        className={`${inputClass} ${big ? "text-right text-2xl font-bold" : "text-right"}`}
      />
      <button
        type="button"
        onClick={() => onChange(value * 1000)}
        aria-label="Thêm ba số không"
        className="min-h-12 min-w-14 rounded-xl border-2 border-border bg-surface px-3 text-sm font-bold text-accent transition-colors hover:border-accent/40"
      >
        000
      </button>
    </div>
  );
}

/** A panel that slides up from the bottom on a phone and sits in the middle on a wide screen. */
export function Sheet({ open, onClose, title, children, back }: { open: boolean; onClose: () => void; title: string; children: ReactNode; back?: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Đóng" className="absolute inset-0 bg-black/40" onClick={onClose} tabIndex={-1} />
      <div
        ref={panel}
        tabIndex={-1}
        className="relative flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-background shadow-2xl outline-none md:max-w-lg md:rounded-3xl"
      >
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          {back && (
            <button type="button" onClick={back} aria-label="Quay lại" className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-muted hover:bg-border/60">
              ←
            </button>
          )}
          <h2 className="flex-1 text-base font-bold text-foreground">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-muted hover:bg-border/60">
            ✕
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-4 pb-8">{children}</div>
      </div>
    </div>
  );
}

export function Toast({ message, actionLabel, onAction, onDone }: { message: string; actionLabel?: string; onAction?: () => void; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 7000);
    return () => window.clearTimeout(timer);
  }, [onDone, message]);
  return (
    <div className="fixed inset-x-0 bottom-44 z-[60] flex justify-center px-4 md:bottom-24" role="status" aria-live="polite">
      <div className="flex max-w-md items-center gap-3 rounded-2xl bg-foreground px-4 py-3 text-sm text-white shadow-xl">
        <span className="flex-1">{message}</span>
        {actionLabel && onAction && (
          <button type="button" onClick={onAction} className="rounded-lg px-2 py-1 font-bold text-amber-300 hover:bg-white/10">
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
