"use client";

import { useEffect, useMemo, useState } from "react";

export type PassportStage = "Saved" | "Preparing" | "Applied" | "Exam" | "Interview" | "Result" | "Closed";
export type PassportEntry = { id: string; title: string; organisation: string; source: string; deadline: string; stage: PassportStage; createdAt: number };
type Props = { initialEntries?: PassportEntry[] };
const stages: PassportStage[] = ["Saved", "Preparing", "Applied", "Exam", "Interview", "Result", "Closed"];
const storageKey = "ralpha-education-opportunity-passport-v1";

export function PassportWorkspace({ initialEntries }: Props) {
  const accountMode = initialEntries !== undefined;
  const [entries, setEntries] = useState<PassportEntry[]>(initialEntries ?? []);
  const [ready, setReady] = useState(accountMode);
  const [filter, setFilter] = useState<PassportStage | "All">("All");
  const [title, setTitle] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [source, setSource] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (accountMode) return;
    let savedEntries: PassportEntry[] | null = null;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) savedEntries = parsed as PassportEntry[];
      }
    } catch {
      // Browser storage is optional; keep the in-session workspace available.
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (savedEntries) setEntries(savedEntries);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [accountMode]);

  useEffect(() => {
    if (ready && !accountMode) {
      try { window.localStorage.setItem(storageKey, JSON.stringify(entries)); }
      catch { /* Browser storage is optional. */ }
    }
  }, [entries, ready, accountMode]);

  const visible = useMemo(() => entries.filter((entry) => filter === "All" || entry.stage === filter).sort((a, b) => b.createdAt - a.createdAt), [entries, filter]);

  const addEntry = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !organisation.trim()) return;
    if (source.trim()) {
      try { const url = new URL(source); if (!["http:", "https:"].includes(url.protocol)) throw new Error(); }
      catch { setError("Enter a valid http or https source link, or leave it blank."); return; }
    }
    const draft = { title: title.trim(), organisation: organisation.trim(), source: source.trim(), deadline };
    if (accountMode) {
      const response = await fetch("/api/passport", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? "Could not save this entry."); return; }
      setEntries((current) => [result.entry as PassportEntry, ...current]);
    } else {
      setEntries((current) => [{ id: crypto.randomUUID(), ...draft, stage: "Saved", createdAt: Date.now() }, ...current]);
    }
    setTitle(""); setOrganisation(""); setSource(""); setDeadline(""); setError("");
  };

  const updateStage = async (id: string, stage: PassportStage) => {
    if (accountMode) {
      const response = await fetch("/api/passport", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, stage }) });
      if (!response.ok) { setError("Could not update this application stage."); return; }
    }
    setEntries((current) => current.map((entry) => entry.id === id ? { ...entry, stage } : entry));
  };

  const removeEntry = async (id: string) => {
    if (accountMode) {
      const response = await fetch(`/api/passport?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) { setError("Could not remove this entry."); return; }
    }
    setEntries((current) => current.filter((entry) => entry.id !== id));
  };

  return <div className="workspace">
    <div className="workspace-notice"><strong>{accountMode ? "Synced to your account" : "Private to this browser"}</strong><span>{accountMode ? "Your entries are stored securely in your student account and available when you sign in on another device." : "Sign in to sync entries across devices. Until then, this first release saves entries on this device only."}</span></div>
    <div className="workspace-stats"><div><span>TRACKED</span><strong>{entries.length}</strong></div><div><span>IN PROGRESS</span><strong>{entries.filter((entry) => !["Closed", "Result"].includes(entry.stage)).length}</strong></div><div><span>APPLIED</span><strong>{entries.filter((entry) => ["Applied", "Exam", "Interview", "Result"].includes(entry.stage)).length}</strong></div></div>
    <form className="passport-form" onSubmit={addEntry}>
      <div className="form-heading"><span className="eyebrow">ADD TO YOUR PASSPORT</span><h2>Keep the next step<br /><em>within reach.</em></h2></div>
      <div className="form-fields">
        <label>Opportunity or role<input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Graduate trainee" /></label>
        <label>Organisation<input required maxLength={120} value={organisation} onChange={(event) => setOrganisation(event.target.value)} placeholder="e.g. Recruiting authority" /></label>
        <label>Official source link <span className="optional">(optional)</span><input type="url" maxLength={500} value={source} onChange={(event) => setSource(event.target.value)} placeholder="https://" /></label>
        <label>Closing date <span className="optional">(if stated)</span><input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark" type="submit">Save opportunity <span>+</span></button>
    </form>
    <div className="passport-list-head"><div><span className="eyebrow">YOUR APPLICATIONS</span><h2>A record of <em>progress.</em></h2></div><label className="filter-label">Show<select value={filter} onChange={(event) => setFilter(event.target.value as PassportStage | "All")}><option>All</option>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></label></div>
    {!ready ? <p className="empty-state">Loading your saved opportunities…</p> : visible.length === 0 ? <div className="empty-state"><strong>{entries.length ? "No entries in this stage." : "Your passport starts here."}</strong><p>Add an opportunity above. Keep its official notice handy and update the stage as you progress.</p></div> :
      <div className="passport-entries">{visible.map((entry) => <article className="passport-entry" key={entry.id}>
        <div className="entry-main"><span className="entry-org">{entry.organisation}</span><h3>{entry.title}</h3><div className="entry-meta">{entry.deadline ? <>Closing date: {new Date(entry.deadline + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</> : "No closing date recorded"}{entry.source && <> · <a href={entry.source} target="_blank" rel="noreferrer">Open source ↗</a></>}</div></div>
        <label className="stage-control">Stage<select value={entry.stage} onChange={(event) => updateStage(entry.id, event.target.value as PassportStage)}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></label>
        <button className="remove-entry" type="button" onClick={() => removeEntry(entry.id)} aria-label={`Remove ${entry.title}`}>Remove</button>
      </article>)}</div>}
  </div>;
}
