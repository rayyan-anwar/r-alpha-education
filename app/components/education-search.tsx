"use client";

import { FormEvent, useEffect, useState } from "react";
import { SkeletonCards } from "./ui-states";

type Result = { title: string; link: string; snippet: string; source: string };
type Payload = { configured?: boolean; results?: Result[]; error?: string };
type SearchMode = "all" | "trusted";

const sites = [
  ["Government notices", "https://www.india.gov.in/"], ["Universities", "https://www.ugc.gov.in/"],
  ["UPSC", "https://www.upsc.gov.in/"], ["SSC", "https://ssc.gov.in/"],
  ["Scholarships", "https://scholarships.gov.in/"], ["Career services", "https://www.ncs.gov.in/"],
];

const trustedQuery = "site:gov.in OR site:ac.in OR site:upsc.gov.in OR site:ssc.gov.in OR site:nta.ac.in OR site:scholarships.gov.in OR site:rbi.org.in OR site:ncs.gov.in";

type CseWindow = Window & { google?: { search?: { cse?: { element?: {
  getElement?: (name: string) => { execute: (query: string) => void } | null;
  render?: (config: { div: string; tag: string; gname: string }) => void;
} } } } };

export function EducationSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [mode, setMode] = useState<SearchMode>("all");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [searchRun, setSearchRun] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const scriptId = "r-alpha-google-cse-script";
    if (document.getElementById(scriptId)) return;
    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.src = "https://cse.google.com/cse.js?cx=65638738b484c4cb6";
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (!submitted) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      const cse = (window as CseWindow).google?.search?.cse?.element;
      if (cse) {
        let element = cse.getElement?.("homeResults");
        if (!element) {
          cse.render?.({ div: "home-web-results", tag: "searchresults-only", gname: "homeResults" });
          element = cse.getElement?.("homeResults");
        }
        if (element) {
          element.execute(mode === "trusted" ? submitted + " " + trustedQuery : submitted);
          window.clearInterval(timer);
        }
      }
      attempts += 1;
      if (attempts >= 24) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [submitted, mode, searchRun]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = debouncedQuery.slice(0, 160);
    if (q.length < 2 || loading) return;
    setSubmitted(q);
    setSearchRun((value) => value + 1);
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/education-search?q=" + encodeURIComponent(q) + "&mode=" + mode, {
        cache: "no-store",
        signal: AbortSignal.timeout(14000),
      });
      const payload = await response.json() as Payload;
      if (!response.ok && response.status !== 502) throw new Error(payload.error || "Search is temporarily unavailable.");
      setResults(payload.results ?? []);
      if (payload.error) setMessage("Some catalogue results could not be loaded. The in-page search below may still return matches.");
      else if (!payload.configured) setMessage("The in-page search is available below. Some enhanced catalogue results need administrator configuration.");
      else if (!payload.results?.length) setMessage("No catalogue matches yet. Check the in-page results below or try a broader phrase.");
    } catch {
      setMessage("The catalogue service did not respond. The in-page search below is still available.");
    } finally {
      setLoading(false);
      window.setTimeout(() => document.getElementById("home-search-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  }

  return (
    <section className="education-search" aria-labelledby="education-search-title">
      <div className="education-search-heading">
        <span className="eyebrow">RESEARCH & DISCOVERY</span>
        <h2 id="education-search-title">Find what you <em>need to know.</em></h2>
        <p>Search learning topics, exam notices, scholarships and trusted education resources in one place.</p>
      </div>
      <div className="education-search-tabs" role="group" aria-label="Search scope">
        <button type="button" className={mode === "all" ? "is-active" : ""} aria-pressed={mode === "all"} onClick={() => setMode("all")}>Everything</button>
        <button type="button" className={mode === "trusted" ? "is-active" : ""} aria-pressed={mode === "trusted"} onClick={() => setMode("trusted")}>Official & trusted sources</button>
      </div>
      <form className="education-search-form" onSubmit={submit} aria-busy={loading}>
        <input className="education-search-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search exams, scholarships, subjects, careers…" aria-label="Search education topics and resources" minLength={2} maxLength={160} />
        <button type="submit" disabled={query.trim().length < 2 || loading || debouncedQuery !== query.trim()}>{loading ? "Searching…" : "Search"}</button>
      </form>
      {mode === "trusted" && (
        <div className="trusted-source-chips">
          {sites.map(([label, domain]) => <a key={domain} href={domain} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
        </div>
      )}
      {loading && <div className="education-search-loading" role="status"><span /> Searching resources…</div>}
      {loading && results.length === 0 && <SkeletonCards count={3} className="ra-search-skeleton" />}
      {message && <p className="education-search-message" role="status">{message}</p>}
      {submitted && (
        <div id="home-search-results" className="education-search-results-wrap" aria-live="polite">
          {results.length > 0 && <div className="education-search-results">
            <div className="education-search-results-heading"><strong>{results.length} catalogue results</strong><span>{mode === "all" ? "LEARNING RESOURCES" : "TRUSTED SOURCES"}</span></div>
            {results.map((result, index) => (
              <article key={result.link || index}>
                <span>{result.source}</span>
                <h3><a href={result.link} target="_blank" rel="noopener noreferrer">{result.title}</a></h3>
                <p>{result.snippet || "Open the source to read the full information."}</p>
                <a className="education-result-open" href={result.link} target="_blank" rel="noopener noreferrer">Open source ↗</a>
              </article>
            ))}
          </div>}
          <section className="education-search-results education-search-embedded" aria-label="More search results">
            <div className="education-search-results-heading"><strong>More matching resources</strong><span>SEARCH RESULTS</span></div>
            <div id="home-web-results" className="gcse-searchresults-only" data-gname="homeResults" />
          </section>
        </div>
      )}
      <p className="education-search-note">Always verify exam dates, eligibility, fees and application instructions on the issuing organisation’s official website.</p>
    </section>
  );
}
