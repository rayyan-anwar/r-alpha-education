"use client";

import { useState } from "react";

export type NoticeAlertItem = {
  id: string;
  created_at: string;
  notice: {
    title: string;
    category: string;
    source_name: string;
    original_url: string;
  } | null;
};

export function NoticeAlerts({ alerts }: { alerts: NoticeAlertItem[] }) {
  const [items, setItems] = useState(alerts);
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!items.length) return null;

  async function markRead(id: string) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/notice-alerts/${id}/read`, { method: "POST" });
      if (response.ok) setItems((current) => current.filter((item) => item.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="notice-alerts" aria-labelledby="notice-alerts-title">
      <div className="notice-alerts-heading">
        <div><span className="eyebrow">YOUR NEW UPDATES</span><h3 id="notice-alerts-title">New exam alerts</h3></div>
        <span>{items.length} unread</span>
      </div>
      {items.map((item) => item.notice && (
        <article className="notice-alert-item" key={item.id}>
          <div><span>{item.notice.source_name} · {item.notice.category}</span><a href={item.notice.original_url} target="_blank" rel="noopener noreferrer">{item.notice.title}</a></div>
          <button type="button" disabled={busyId === item.id} onClick={() => void markRead(item.id)}>
            {busyId === item.id ? "Saving…" : "Mark read"}
          </button>
        </article>
      ))}
    </section>
  );
}
