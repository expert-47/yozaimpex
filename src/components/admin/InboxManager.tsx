"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CatalogDialog } from "@/components/admin/CatalogDialog";
import { FieldLabel } from "@/components/FormPrimitives";
import { useStore } from "@/context/StoreContext";
import {
  fetchContactMessages,
  updateContactThreadStatus,
} from "@/lib/store-service";
import type {
  ContactMessageDoc,
  ContactThreadDoc,
  ContactThreadStatus,
} from "@/types/store";

type ThreadFilter = "all" | "new" | "replied" | "archived";

const FILTERS: { id: ThreadFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "replied", label: "Replied" },
  { id: "archived", label: "Archived" },
];

function initials(name: string, email: string): string {
  const base = (name.trim() || email.split("@")[0] || "?").slice(0, 2);
  return base.toUpperCase();
}

function formatWhen(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (sameDay) {
    return d.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function SourceBadge({ source }: { source: ContactThreadDoc["source"] }) {
  if (source === "imap") {
    return <span className="adm-mail-badge is-imap">Inbox</span>;
  }
  return <span className="adm-mail-badge is-form">Form</span>;
}

export function InboxManager({
  threads,
  onRefresh,
}: {
  threads: ContactThreadDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [filter, setFilter] = useState<ThreadFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ContactMessageDoc[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");

  const selected = threads.find((t) => t.id === selectedId) ?? null;

  const counts = useMemo(() => {
    let n = 0;
    let r = 0;
    for (const t of threads) {
      if (t.status === "new") n++;
      else if (t.status === "replied") r++;
    }
    return { new: n, replied: r, total: threads.length };
  }, [threads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return threads.filter((t) => {
      if (filter !== "all" && t.status !== filter) return false;
      if (!q) return true;
      return (
        t.visitorEmail.toLowerCase().includes(q) ||
        t.visitorName.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
      );
    });
  }, [threads, filter, search]);

  const loadMessages = useCallback(async (threadId: string) => {
    setLoadingMessages(true);
    try {
      const rows = await fetchContactMessages(threadId);
      setMessages(rows);
    } catch {
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    void loadMessages(selectedId);
  }, [selectedId, loadMessages]);

  const syncMailbox = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/admin/mail/sync", { method: "POST" });
      const data = (await res.json()) as {
        error?: string;
        imported?: number;
      };
      if (!res.ok) throw new Error(data.error || "Sync failed.");
      await onRefresh();
      showToast(
        `Mailbox synced — ${data.imported ?? 0} new message(s) imported ✓`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Sync failed.");
    } finally {
      setSyncing(false);
    }
  };

  const sendReply = async () => {
    if (!selectedId || !reply.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/mail/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId: selectedId, body: reply.trim() }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Reply failed.");
      setReply("");
      await loadMessages(selectedId);
      await onRefresh();
      showToast("Reply sent ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Reply failed.");
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (status: ContactThreadStatus) => {
    if (!selectedId) return;
    try {
      await updateContactThreadStatus(selectedId, status);
      await onRefresh();
      showToast(`Thread marked ${status} ✓`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update.");
    }
  };

  const sendCompose = async () => {
    setSending(true);
    try {
      const res = await fetch("/api/admin/mail/compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: composeTo,
          subject: composeSubject,
          body: composeBody,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Send failed.");
      showToast("Email sent ✓");
      setComposeOpen(false);
      setComposeTo("");
      setComposeSubject("");
      setComposeBody("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Send failed.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="adm-mail-manager">
      <div className="adm-mail-summary" aria-label="Inbox summary">
        <div>
          <span>Needs reply</span>
          <b>{counts.new}</b>
        </div>
        <div>
          <span>Replied</span>
          <b>{counts.replied}</b>
        </div>
        <div>
          <span>All conversations</span>
          <b>{counts.total}</b>
        </div>
      </div>

      <div className="adm-mail-toolbar">
        <div className="adm-mail-toolbar-main">
          <div className="adm-mail-segment" role="group" aria-label="Filter threads">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="adm-mail-search">
            <label className="l" htmlFor="adm-inbox-search" style={{ position: "absolute", left: -9999 }}>
              Search inbox
            </label>
            <input
              id="adm-inbox-search"
              type="search"
              placeholder="Search name, email or subject…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="adm-mail-actions">
          <button
            type="button"
            className="ch"
            disabled={syncing}
            onClick={() => void syncMailbox()}
          >
            {syncing ? "Syncing…" : "Sync inbox"}
          </button>
          <button
            type="button"
            className="btn"
            style={{ border: 0 }}
            onClick={() => setComposeOpen(true)}
          >
            Compose
          </button>
        </div>
      </div>

      <p className="adm-mail-hint">
        {filtered.length} conversation{filtered.length === 1 ? "" : "s"} in this
        view · Pull mail from Namecheap with <strong>Sync inbox</strong>
      </p>

      <div className="adm-mail-workspace">
        <section className="adm-mail-panel" aria-label="Thread list">
          <div className="adm-mail-panel-head">Conversations</div>
          <div className="adm-mail-thread-list">
            {filtered.length === 0 ? (
              <p className="adm-review-empty mut">
                No messages here yet. Submit the contact form or sync your
                mailbox.
              </p>
            ) : (
              filtered.map((t) => {
                const title = t.visitorName || t.visitorEmail || "Unknown";
                const isActive = selectedId === t.id;
                const isUnread = t.status === "new";
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`adm-mail-thread${isActive ? " is-active" : ""}${isUnread ? " is-unread" : ""}`}
                    onClick={() => setSelectedId(t.id)}
                  >
                    <span className="adm-mail-avatar" aria-hidden="true">
                      {initials(t.visitorName, t.visitorEmail)}
                    </span>
                    <span className="adm-mail-thread-body">
                      <span className="adm-mail-thread-title">{title}</span>
                      <span className="adm-mail-thread-preview">
                        {t.subject}
                      </span>
                      <span className="adm-mail-thread-meta">
                        <SourceBadge source={t.source} />
                        {t.status === "new" ? (
                          <span className="adm-mail-badge is-new">New</span>
                        ) : (
                          <span className="adm-mail-badge">{t.status}</span>
                        )}
                        <span>{formatWhen(t.updatedAt)}</span>
                      </span>
                    </span>
                    {isUnread ? (
                      <span className="adm-mail-dot" aria-label="Unread" />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="adm-mail-panel adm-mail-detail" aria-label="Message detail">
          {!selected ? (
            <div className="adm-mail-detail-empty">
              <b>Select a conversation</b>
              <span>Choose a thread on the left to read and reply.</span>
            </div>
          ) : (
            <>
              <header className="adm-mail-detail-head">
                <h3>{selected.subject}</h3>
                <div className="adm-mail-detail-sub">
                  <p className="mut">
                    {selected.visitorName}
                    {selected.visitorEmail ? (
                      <>
                        {" · "}
                        <a href={`mailto:${selected.visitorEmail}`}>
                          {selected.visitorEmail}
                        </a>
                      </>
                    ) : null}
                  </p>
                  <div className="adm-mail-detail-actions">
                    <button
                      type="button"
                      className="ch"
                      onClick={() => void setStatus("archived")}
                    >
                      Archive
                    </button>
                    <button
                      type="button"
                      className="ch"
                      onClick={() => void setStatus("new")}
                    >
                      Mark unread
                    </button>
                  </div>
                </div>
              </header>

              <div className="adm-mail-messages">
                {loadingMessages ? (
                  <p className="mut">Loading messages…</p>
                ) : messages.length === 0 ? (
                  <p className="mut">No messages in this thread.</p>
                ) : (
                  messages.map((m) => (
                    <article
                      key={m.id}
                      className={`adm-mail-msg${m.direction === "outbound" ? " is-outbound" : ""}`}
                    >
                      <div className="adm-mail-msg-meta">
                        {m.direction === "outbound"
                          ? `You${m.adminEmail ? ` · ${m.adminEmail}` : ""}`
                          : m.fromEmail || "Customer"}
                        {" · "}
                        {m.createdAt
                          ? new Date(m.createdAt).toLocaleString()
                          : ""}
                      </div>
                      <p className="adm-mail-msg-text">{m.bodyText}</p>
                    </article>
                  ))
                )}
              </div>

              <div className="adm-mail-reply">
                <FieldLabel htmlFor="inbox-reply" label="Your reply" />
                <textarea
                  id="inbox-reply"
                  className="fi"
                  placeholder="Write your reply…"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
                <div className="adm-mail-reply-foot">
                  <button
                    type="button"
                    className="btn"
                    style={{ border: 0 }}
                    disabled={sending || !reply.trim()}
                    onClick={() => void sendReply()}
                  >
                    {sending ? "Sending…" : "Send reply"}
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {composeOpen ? (
        <CatalogDialog
          title="Compose email"
          busy={sending}
          onDismiss={() => !sending && setComposeOpen(false)}
        >
          <form
            className="adm-dialog-form"
            onSubmit={(e) => {
              e.preventDefault();
              void sendCompose();
            }}
          >
            <FieldLabel htmlFor="compose-to" label="To" required />
            <input
              id="compose-to"
              className="fi"
              type="email"
              required
              value={composeTo}
              onChange={(e) => setComposeTo(e.target.value)}
            />
            <FieldLabel htmlFor="compose-subj" label="Subject" required />
            <input
              id="compose-subj"
              className="fi"
              type="text"
              required
              value={composeSubject}
              onChange={(e) => setComposeSubject(e.target.value)}
            />
            <FieldLabel htmlFor="compose-body" label="Message" required />
            <textarea
              id="compose-body"
              className="fi"
              required
              style={{ minHeight: 140 }}
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
            />
            <div className="adm-dialog-actions">
              <button
                type="button"
                className="ch"
                disabled={sending}
                onClick={() => setComposeOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn" style={{ border: 0 }} disabled={sending}>
                {sending ? "Sending…" : "Send email"}
              </button>
            </div>
          </form>
        </CatalogDialog>
      ) : null}
    </div>
  );
}