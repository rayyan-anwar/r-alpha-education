"use client";

import { FormEvent, useState } from "react";

type Result = { title: string; link: string; snippet: string; source: string };
type Payload = { configured?: boolean; results?: Result[]; error?: string };
type SearchMode = "all" | "trusted";

const sites = [
  ["Government notices", "gov.in"], ["UPSC", "upsc.gov.in"],
  ["SSC", "ssc.gov.in"], ["Scholarships", "scholarships.gov.in"],
  ["Career Service", "ncs.gov.in"], ["SWAYAM", "swayam.gov.in"],
];

export function EducationSearch() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [mode, setMode] = useState<SearchMode>("all");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [configured, setConfigured] = useState<boolean | null>(null);

  const google = (q: string, domain?: string) =>
    "https://www.google.com/search?q=" + encodeURIComponent(q + (domain ? " site:" + domain : ""));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim().slice(0, 160);
    if (q.length < 2 || loading) return;
    setSubmitted(q);
    setLoading(true);
    setMessage("");
    setResults([]);
    setConfigured(null);
    try {
      const response = await fetch(
        "/api/education-search?q=" + encodeURIComponent(q) + "&mode=" + mode,
        { cache: "no-store" },
      );
      const payload = await response.json() as Payload;
      if (!response.ok) throw new Error(payload.error || "Search is temporarily unavailable.");
      setConfigured(Boolean(payload.configured));
      setResults(payload.results ?? []);
      if (!payload.configured) {
        setMessage(mode === "all"
          ? "Google results need the administrator to configure Google Programmable Search. You can still open the same query on Google."
          : "Trusted-source search needs Google Programmable Search or Vertex AI Search credentials. Use the official-source links below meanwhile.");
      } else if (!payload.results?.length) {
        setMessage("No results were returned. Try a broader phrase or open the search directly on Google.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Search could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="education-search" aria-labelledby="education-search-title">
      <div className="education-search-heading">
        <span className="eyebrow">RESEARCH & DISCOVERY</span>
        <h2 id="education-search-title">Find what you <em>need to know.</em></h2>
        <p>Search the web and see available results here, or narrow discovery to trusted education and official sources.</p>
      </div>
      <div className="education-search-tabs" role="group" aria-label="Search type">
        <button type="button" className={mode === "all" ? "is-active" : ""} aria-pressed={mode === "all"} onClick={() => setMode("all")}>Google Search</button>
        <button type="button" className={mode === "trusted" ? "is-active" : ""} aria-pressed={mode === "trusted"} onClick={() => setMode("trusted")}>Trusted education sources</button>
      </div>
      <form className="education-search-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="education-search-query">Search education topics and resources</label>
        <input id="education-search-query" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={160} minLength={2} placeholder="Search exams, scholarships, subjects, careers…" />
        <button type="submit" disabled={query.trim().length < 2 || loading}>{loading ? "Searching…" : "Search"}</button>
      </form>
      {mode === "trusted" && (
        <div className="trusted-source-chips">
          {sites.map(([label, domain]) => <a key={domain} href={google(query || "education", domain)} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
        </div>
      )}
      {loading && <div className="education-search-loading" role="status"><span /> Searching {mode === "all" ? "Google" : "trusted sources"}…</div>}
      {message && <p className="education-search-message" role="status">{message}</p>}
      {results.length > 0 && (
        <div className="education-search-results" aria-live="polite">
          <div className="education-search-results-heading"><strong>{results.length} results</strong><span>{mode === "all" ? "WEB SEARCH" : "TRUSTED SOURCES"}</span></div>
          {results.map((result, index) => (
            <article key={result.link || index}>
              <span>{result.source}</span>
              <h3><a href={result.link} target="_blank" rel="noopener noreferrer">{result.title}</a></h3>
              <p>{result.snippet || "Open the source to read the full information."}</p>
              <a className="education-result-open" href={result.link} target="_blank" rel="noopener noreferrer">Open source ↗</a>
            </article>
          ))}
        </div>
      )}
      {submitted && (
        <a className="underlined-link education-google-fallback" href={google(submitted)} target="_blank" rel="noopener noreferrer">
          {configured && results.length ? "View more results on Google ↗" : "Open this search directly on Google ↗"}
        </a>
      )}
      <p className="education-search-note">Search snippets and links are provided by external search services. Verify exam dates, eligibility, fees and application instructions on the issuing organisation’s official website.</p>
    </section>
  );
}
