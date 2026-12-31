"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FieldLabel } from "@/components/FormPrimitives";
import { useStore } from "@/context/StoreContext";
import {
  removeNewsletterSubscriber,
  unsubscribeNewsletter,
} from "@/lib/store-service";
import type { NewsletterSubscriberDoc } from "@/types/store";

type SubFilter = "all" | "active" | "unsubscribed";

const FILTERS: { id: SubFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "unsubscribed", label: "Unsubscribed" },
];

function formatWhen(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
}

export function SubscribersManager({
  subscribers,
  onRefresh,
}: {
  subscribers: NewsletterSubscriberDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [filter, setFilter] = useState<SubFilter>("active");
  const [search, setSearch] = useState("");
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastBody, setBroadcastBody] = useState("");
  const [broadcasting, setBroadcasting] = useState(false);
  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [sending, setSending] = useState(false);

  const stats = useMemo(() => {
    let active = 0;
    let welcomed = 0;
    for (const s of subscribers) {
      if (!s.unsubscribedAt) active++;
      if (s.welcomeSentAt && !s.unsubscribedAt) welcomed++;
    }
    return { active, welcomed, total: subscribers.length };
  }, [subscribers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subscribers.filter((s) => {
      if (filter === "active" && s.unsubscribedAt) return false;
      if (filter === "unsubscribed" && !s.unsubscribedAt) return false;
      if (!q) return true;
      return s.email.toLowerCase().includes(q);
    });
  }, [subscribers, filter, search]);

  const handleUnsubscribe = async (email: string) => {
    try {
      await unsubscribeNewsletter(email);
      await onRefresh();
      showToast("Subscriber unsubscribed ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not unsubscribe.");
    }
  };

  const handleDelete = async (id: string, email: string) => {
    if (!window.confirm(`Remove ${email} from the list?`)) return;
    try {
      await removeNewsletterSubscriber(id);
      await onRefresh();
      showToast("Subscriber removed ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not remove.");
    }
  };

  const sendBroadcast = async () => {
    setBroadcasting(true);
    try {
      const res = await fetch("/api/admin/mail/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: broadcastSubject,
          body: broadcastBody,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        sent?: number;
        failed?: number;
      };
      if (!res.ok) throw new Error(data.error || "Broadcast failed.");
      showToast(
        `Sent to ${data.sent ?? 0} subscriber(s)${
          data.failed ? ` (${data.failed} failed)` : ""
        } ✓`
      );
      setBroadcastSubject("");
      setBroadcastBody("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Broadcast failed.");
    } finally {
      setBroadcasting(false);
    }
  };

  const sendOne = async () => {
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
      <div className="adm-mail-summary" aria-label="Subscriber summary">
        <div>
          <span>Active</span>
          <b>{stats.active}</b>
        </div>
        <div>
          <span>Welcome sent</span>
          <b>{stats.welcomed}</b>
        </div>
        <div>
          <span>Total records</span>
          <b>{stats.total}</b>
        </div>
      </div>

      <p className="adm-mail-hint">
        New signups get the welcome email and discount from the promotion marked
        in{" "}
        <Link href="/admin/promotions" style={{ fontWeight: 700 }}>
          Promotions
        </Link>
        .
      </p>

      <div className="adm-sub-layout">
        <div className="adm-mail-panel" style={{ minHeight: 0 }}>
          <div className="adm-sub-list-head" style={{ padding: "14px 16px 0" }}>
            <h2>Audience</h2>
            <div className="adm-mail-segment" role="group" aria-label="Filter subscribers">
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
          </div>
          <div className="adm-mail-search" style={{ padding: "12px 16px" }}>
            <input
              type="search"
              placeholder="Search by email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="adm-catalog-rows" style={{ border: 0, borderRadius: 0 }}>
            {filtered.length === 0 ? (
              <p className="adm-review-empty mut">No subscribers match this filter.</p>
            ) : (
              filtered.map((s) => {
                const active = !s.unsubscribedAt;
                return (
                  <div key={s.id} className="adm-sub-row">
                    <span className="adm-mail-avatar" aria-hidden="true">
                      {s.email.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="adm-sub-email">{s.email}</div>
                      <div className="adm-sub-meta">
                        Joined {formatWhen(s.subscribedAt)}
                        {s.welcomeSentAt ? " · Welcome email sent" : ""}
                        {s.unsubscribedAt
                          ? ` · Left ${formatWhen(s.unsubscribedAt)}`
                          : ""}
                      </div>
                      <span
                        className={`adm-sub-status ${active ? "is-active" : "is-off"}`}
                      >
                        {active ? "Active" : "Unsubscribed"}
                      </span>
                    </div>
                    <div>
                      {active ? (
                        <button
                          type="button"
                          className="ch"
                          onClick={() => void handleUnsubscribe(s.email)}
                        >
                          Unsubscribe
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="ch"
                        onClick={() => {
                          setComposeTo(s.email);
                          setComposeSubject("");
                          setComposeBody("");
                        }}
                      >
                        Email
                      </button>
                      <button
                        type="button"
                        className="ch"
                        onClick={() => void handleDelete(s.id, s.email)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="adm-mail-side-stack">
          <div className="adm-mail-side-card">
            <h3>Send campaign</h3>
            <p className="mut">
              Delivers to up to 200 active subscribers with your branded email
              template.
            </p>
            <FieldLabel htmlFor="bc-subj" label="Subject" />
            <input
              id="bc-subj"
              className="fi"
              value={broadcastSubject}
              onChange={(e) => setBroadcastSubject(e.target.value)}
            />
            <FieldLabel htmlFor="bc-body" label="Message" />
            <textarea
              id="bc-body"
              className="fi"
              value={broadcastBody}
              onChange={(e) => setBroadcastBody(e.target.value)}
            />
            <button
              type="button"
              className="btn"
              style={{ border: 0 }}
              disabled={broadcasting}
              onClick={() => void sendBroadcast()}
            >
              {broadcasting ? "Sending…" : `Send to ${stats.active} active`}
            </button>
          </div>

          <div className="adm-mail-side-card">
            <h3>Direct email</h3>
            <p className="mut">
              Send one message — pick someone from the list with Email or enter an
              address.
            </p>
            <FieldLabel htmlFor="dm-to" label="To" />
            <input
              id="dm-to"
              className="fi"
              type="email"
              value={composeTo}
              onChange={(e) => setComposeTo(e.target.value)}
            />
            <FieldLabel htmlFor="dm-subj" label="Subject" />
            <input
              id="dm-subj"
              className="fi"
              type="text"
              value={composeSubject}
              onChange={(e) => setComposeSubject(e.target.value)}
            />
            <FieldLabel htmlFor="dm-body" label="Message" />
            <textarea
              id="dm-body"
              className="fi"
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
            />
            <button
              type="button"
              className="ch"
              disabled={sending}
              onClick={() => void sendOne()}
            >
              {sending ? "Sending…" : "Send email"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}