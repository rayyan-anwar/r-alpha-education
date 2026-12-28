"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Update = {
  id: string;
  title: string;
  original_url: string;
  summary: string;
  published_at: string | null;
  last_seen_at: string;
  category: string;
  source_name: string;
  authority_type: "official" | "discovery";
  revision_count: number;
};

function displayCategory(item: Update) {
  const title = item.title.replace(/sarkari\\s*result/gi, " ").replace(/sarkariresult/gi, " ");
  if (/admit.?card|hall.?ticket|call.?letter|e-admit/i.test(title)) return "Admit card";
  if (/answer.?key|response.?sheet|objection|challenge/i.test(title)) return "Answer key";
  if (/(^|[^a-z])result([^a-z]|$)|score.?card|merit.?list|selection.?list/i.test(title)) return "Result";
  if (/scholarship|fellowship|stipend/i.test(title)) return "Scholarship";
  if (/admission|counselling|counseling|seat.?allotment|entrance/i.test(title)) return "Admission";
  if (/exam.?calendar|exam.?date|timetable|time.?table|schedule|postpon/i.test(title)) return "Exam schedule";
  if (/syllabus|exam.?pattern|previous.?paper/i.test(title)) return "Study resource";
  if (/recruitment|vacan|apply.?online|application|online.?form|walk.?in|walkin/i.test(title)) return "Recruitment";
  return "Other notice";
}

function formatDate(value: string | null) {
  if (!value) return "Publication time not supplied";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Publication time not supplied"
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function NoticeArchiveFilters({ updates }: { updates: Update[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [source, setSource] = useState("all");
  useEffect(() => {
    const refresh = window.setInterval(() => router.refresh(), 60_000);
    return () => window.clearInterval(refresh);
  }, [router]);
  const categories = useMemo(() => [...new Set(updates.map(displayCategory))].sort(), [updates]);
  const sources = useMemo(() => [...new Set(updates.map((item) => item.source_name))].sort(), [updates]);
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return updates.filter((item) => {
      const matchesQuery = !needle || [item.title, item.summary, item.source_name, item.category]
        .some((value) => value.toLocaleLowerCase().includes(needle));
      return matchesQuery
        && (category === "all" || displayCategory(item) === category)
        && (source === "all" || item.source_name === source);
    });
  }, [updates, query, category, source]);

  return (
    <>
      <div className="notice-filter-panel" role="search" aria-label="Filter exam notices">
        <label className="notice-search-label">
          <span>SEARCH NOTICES</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try UPSC, admit card, result…" />
        </label>
        <label className="filter-label">
          CATEGORY
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="filter-label">
          SOURCE
          <select value={source} onChange={(event) => setSource(event.target.value)}>
            <option value="all">All sources</option>
            {sources.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button type="button" className="notice-filter-reset" onClick={() => { setQuery(""); setCategory("all"); setSource("all"); }}>
          Reset filters
        </button>
      </div>
      <p className="roadmap-footnote" aria-live="polite">
        Showing {filtered.length} of {updates.length} saved notices. New and changed notices are retained; items not seen for 90 days are archived.
      </p>
      {filtered.length ? (
        <div className="live-listings">
          {filtered.map((item) => (
            <article className="live-listing" key={item.id}>
              <div className="live-listing-top">
                <span>{item.source_name} · {displayCategory(item)}</span>
                <strong>{item.authority_type === "official" ? "Official feed" : "Discovery feed"}</strong>
              </div>
              <h3><a href={item.original_url} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
              {item.summary && <p>{item.summary}</p>}
              <div className="live-listing-meta">
                <span>{formatDate(item.published_at)}</span>
                <span>Last collected: {formatDate(item.last_seen_at)}</span>
                {item.revision_count > 1 && <span>Updated {item.revision_count} times</span>}
              </div>
              <a className="underlined-link" href={item.original_url} target="_blank" rel="noopener noreferrer">{item.authority_type === "official" ? "Open official notice ↗" : "Open discovered update ↗"}</a>
            </article>
          ))}
        </div>
      ) : (
        <div className="calendar-empty" role="status">
          <span className="eyebrow">NO MATCHING NOTICES</span>
          <h2>Try a different<br /><em>search or filter.</em></h2>
          <p>Clear one or more filters to see the latest saved updates.</p>
        </div>
      )}
    </>
  );
}
