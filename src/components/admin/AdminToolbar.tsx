"use client";

import type { ReactNode } from "react";

export function AdminStatGrid({
  children,
  label,
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <div className="adm-stat-grid" aria-label={label}>
      {children}
    </div>
  );
}

export function AdminStat({ title, value }: { title: string; value: ReactNode }) {
  return (
    <div>
      <span>{title}</span>
      <b>{value}</b>
    </div>
  );
}

export function AdminToolbar({
  children,
  actions,
}: {
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="adm-mail-toolbar">
      <div className="adm-mail-toolbar-main">{children}</div>
      {actions ? <div className="adm-mail-actions">{actions}</div> : null}
    </div>
  );
}

export function AdminSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="adm-mail-segment" role="group" aria-label={ariaLabel}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function AdminSearchField({
  id,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="adm-mail-search">
      <input
        id={id}
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}