"use client";
// src/components/dashboard/sections/AdminListParts.tsx
// Potongan tampilan bersama untuk daftar pesanan dan permintaan investor deck.

import type { ReactNode } from "react";
import { cn } from "@/utils";

export interface StatusStyle {
  label: string;
  color: string;
  bg: string;
  border: string;
}

export function StatusPill({ style }: { style: StatusStyle }) {
  return (
    <span
      className="px-2 py-px rounded text-[10px]"
      style={{
        background: style.bg,
        color: style.color,
        border: `0.5px solid ${style.border}`,
      }}
    >
      {style.label}
    </span>
  );
}

export function StatusFilter<T extends string>({
  options,
  active,
  onChange,
}: {
  options: { id: T; label: string; count: number }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Filter">
      {options.map((o) => {
        const on = o.id === active;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            aria-pressed={on}
            className="px-3 py-1.5 rounded-md text-xs transition-colors"
            style={{
              background: on ? "var(--bg-elevated)" : "transparent",
              color: on ? "var(--text-primary)" : "var(--text-muted)",
              border: `0.5px solid ${on ? "var(--border-strong)" : "var(--border-subtle)"}`,
            }}
          >
            {o.label} ({o.count})
          </button>
        );
      })}
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  disabled,
  primary,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "px-3 py-1.5 rounded text-[11px] transition-opacity hover:opacity-80",
        disabled && "opacity-50 cursor-default",
      )}
      style={{
        background: primary ? "rgba(45,90,46,0.12)" : "transparent",
        color: primary ? "var(--forest-sage)" : "var(--text-muted)",
        border: `0.5px solid ${primary ? "rgba(45,90,46,0.35)" : "var(--border-subtle)"}`,
      }}
    >
      {children}
    </button>
  );
}

export function ListState({
  icon,
  text,
  onRetry,
}: {
  icon: string;
  text: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 gap-3 text-sm"
      style={{ color: "var(--text-muted)" }}
      role="status"
    >
      <i className={cn("fas", icon)} aria-hidden />
      <p>{text}</p>
      {onRetry && <ActionButton onClick={onRetry}>Coba lagi</ActionButton>}
    </div>
  );
}
