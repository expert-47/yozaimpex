"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function CatalogDialog({ title, onDismiss, busy = false, compact = false, children }: {
  title: string; onDismiss: () => void; busy?: boolean; compact?: boolean; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const node = dialog.current;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    node?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      node?.close();
      document.body.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);
  return <dialog ref={dialog} aria-labelledby={titleId} className={`adm-catalog-dialog${compact ? " is-compact" : ""}`} onCancel={(event) => { event.preventDefault(); if (!busy) onDismiss(); }}>
    <header className="adm-dialog-header">
      <h2 id={titleId}>{title}</h2>
      {!compact && <button type="button" className="ch" onClick={onDismiss} disabled={busy} aria-label="Close editor">Close</button>}
    </header>
    {children}
  </dialog>;
}

export function ConfirmCatalogDelete({ name, kind, onDismiss, onConfirm }: {
  name: string; kind: "product" | "category"; onDismiss: () => void; onConfirm: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <CatalogDialog title={`Delete ${kind}?`} onDismiss={onDismiss} busy={pending} compact>
    <div className="adm-confirm-content">
      <p><strong>{name}</strong> will be removed. This action cannot be undone.</p>
      {error && <p className="adm-media-error" role="alert">{error}</p>}
      <div className="adm-dialog-actions">
        <button type="button" className="ch" autoFocus disabled={pending} onClick={onDismiss}>Cancel</button>
        <button type="button" className="ch adm-delete-confirm" disabled={pending} onClick={async () => {
          setPending(true);
          setError("");
          try { await onConfirm(); onDismiss(); }
          catch (err) { setError(err instanceof Error ? err.message : "Delete failed. Try again."); setPending(false); }
        }}>{pending ? "Deleting…" : `Delete ${kind}`}</button>
      </div>
    </div>
  </CatalogDialog>;
}
