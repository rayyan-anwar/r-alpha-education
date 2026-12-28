"use client";

import { useEffect, useMemo, useState } from "react";

const boards = [
  { value: "CBSE", label: "CBSE" },
  { value: "CISCE ICSE ISC", label: "CISCE (ICSE / ISC)" },
  { value: "NIOS", label: "NIOS" },
  { value: "IB International Baccalaureate", label: "International Baccalaureate (IB)" },
  { value: "Cambridge IGCSE A Level", label: "Cambridge (IGCSE / A Level)" },
  { value: "NCERT", label: "NCERT / National curriculum" },
  { value: "Andhra Pradesh Board BSEAP AP", label: "Andhra Pradesh" },
  { value: "Arunachal Pradesh State Board", label: "Arunachal Pradesh" },
  { value: "Assam SEBA AHSEC", label: "Assam" },
  { value: "Bihar BSEB", label: "Bihar" },
  { value: "Chhattisgarh CGBSE", label: "Chhattisgarh" },
  { value: "Goa GBSHSE", label: "Goa" },
  { value: "Gujarat GSEB", label: "Gujarat" },
  { value: "Haryana HBSE BSEH", label: "Haryana" },
  { value: "Himachal Pradesh HPBOSE", label: "Himachal Pradesh" },
  { value: "Jharkhand JAC", label: "Jharkhand" },
  { value: "Karnataka KSEAB", label: "Karnataka" },
  { value: "Kerala DHSE Kerala Pareeksha Bhavan", label: "Kerala" },
  { value: "Madhya Pradesh MPBSE", label: "Madhya Pradesh" },
  { value: "Maharashtra MSBSHSE", label: "Maharashtra" },
  { value: "Manipur COHSEM BSEM", label: "Manipur" },
  { value: "Meghalaya MBOSE", label: "Meghalaya" },
  { value: "Mizoram MBSE", label: "Mizoram" },
  { value: "Nagaland NBSE", label: "Nagaland" },
  { value: "Odisha BSE Odisha CHSE", label: "Odisha" },
  { value: "Punjab PSEB", label: "Punjab" },
  { value: "Rajasthan RBSE BSER", label: "Rajasthan" },
  { value: "Sikkim State Board", label: "Sikkim" },
  { value: "Tamil Nadu State Board TNBSE DGE", label: "Tamil Nadu" },
  { value: "Telangana BSE Telangana TSBIE", label: "Telangana" },
  { value: "Tripura TBSE", label: "Tripura" },
  { value: "Uttar Pradesh UPMSP UP Board", label: "Uttar Pradesh (UP Board)" },
  { value: "Uttarakhand UBSE", label: "Uttarakhand" },
  { value: "West Bengal WBBSE WBCHSE", label: "West Bengal" },
  { value: "Jammu and Kashmir JKBOSE", label: "Jammu & Kashmir" },
  { value: "Ladakh JKBOSE", label: "Ladakh" },
  { value: "Delhi Directorate of Education", label: "Delhi" },
];
const grades = ["Pre-primary", ...Array.from({ length: 12 }, (_, index) => String(index + 1)), "Undergraduate", "Postgraduate", "Competitive exams"];
const subjects = ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "Hindi", "Social Science", "History", "Geography", "Political Science", "Economics", "Computer Science", "General Knowledge", "Reasoning", "Quantitative Aptitude"];
const resourceTypes = [
  { value: "practice questions MCQ with answers", label: "Practice questions / MCQs" },
  { value: "chapter wise worksheet questions with solutions", label: "Chapter-wise worksheets" },
  { value: "previous year question paper answer key", label: "Previous-year papers" },
  { value: "sample question paper marking scheme", label: "Sample papers and marking schemes" },
];
const sources = [
  { name: "DIKSHA", domain: "diksha.gov.in", url: "https://diksha.gov.in/", note: "Government learning resources and curriculum-linked material" },
  { name: "NCERT", domain: "ncert.nic.in", url: "https://ncert.nic.in/", note: "Textbook-aligned learning and assessment material" },
  { name: "CBSE", domain: "cbseacademic.nic.in", url: "https://cbseacademic.nic.in/", note: "CBSE curriculum, sample papers and question resources" },
  { name: "UP Board", domain: "upmsp.edu.in", url: "https://upmsp.edu.in/", note: "UPMSP syllabus, model papers and official resources" },
  { name: "CISCE", domain: "cisce.org", url: "https://cisce.org/", note: "ICSE and ISC curriculum and examination resources" },
];
type Result = { title: string; link: string; snippet: string; source: string };
type Payload = { results?: Result[]; error?: string; configured?: boolean };
type CseWindow = Window & { google?: { search?: { cse?: { element?: {
  getElement?: (name: string) => { execute: (query: string) => void } | null;
  render?: (config: { div: string; tag: string; gname: string }) => void;
} } } } };

export function OnlinePracticeFinder() {
  const [board, setBoard] = useState("CBSE");
  const [grade, setGrade] = useState("10");
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState("");
  const [resourceType, setResourceType] = useState(resourceTypes[0].value);
  const [language, setLanguage] = useState("English");
  const [confirmed, setConfirmed] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const query = useMemo(() => [
    board, grade === "Pre-primary" || grade === "Undergraduate" || grade === "Postgraduate" || grade === "Competitive exams" ? grade : "Class " + grade,
    subject, chapter.trim(), resourceType, language,
  ].filter(Boolean).join(" "), [board, grade, subject, chapter, resourceType, language]);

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
    if (!submittedQuery) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      const cse = (window as CseWindow).google?.search?.cse?.element;
      if (cse) {
        let element = cse.getElement?.("practiceResults");
        if (!element) {
          cse.render?.({ div: "practice-web-results", tag: "searchresults-only", gname: "practiceResults" });
          element = cse.getElement?.("practiceResults");
        }
        if (element) {
          element.execute(submittedQuery + " (site:diksha.gov.in OR site:ncert.nic.in OR site:cbseacademic.nic.in OR site:upmsp.edu.in OR site:cisce.org OR site:gov.in OR site:ac.in)");
          window.clearInterval(timer);
        }
      }
      attempts += 1;
      if (attempts >= 24) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [submittedQuery]);

  async function findMaterial() {
    setConfirmed(true);
    setSubmittedQuery(query);
    setResults([]);
    setMessage("");
    setLoading(true);
    try {
      const response = await fetch("/api/education-search?q=" + encodeURIComponent(query) + "&mode=trusted", {
        cache: "no-store",
        signal: AbortSignal.timeout(14000),
      });
      const payload = await response.json() as Payload;
      setResults(payload.results ?? []);
      if (payload.error || !payload.configured) setMessage("Some catalogue results need administrator configuration. More matching resources are shown below.");
      else if (!payload.results?.length) setMessage("No catalogue matches yet. Check the in-page results below or try a broader topic.");
    } catch {
      setMessage("The catalogue service did not respond. The in-page search below is still available.");
    } finally {
      setLoading(false);
      window.setTimeout(() => document.getElementById("online-practice-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  }

  return <section className="online-practice-finder" aria-labelledby="online-practice-title">
    <div className="online-practice-heading">
      <span className="eyebrow">TARGETED SOURCE SEARCH</span>
      <h3 id="online-practice-title">Find practice material<br /><em>for the right class.</em></h3>
      <p>Choose your board or curriculum, class, subject and language. Matching learning resources appear here and link to their original publishers.</p>
    </div>
    <div className="online-practice-form">
      <label>Board / curriculum<select value={board} onChange={(event) => { setBoard(event.target.value); setConfirmed(false); }}><option value="CBSE">CBSE</option>{boards.filter((item) => item.value !== "CBSE").map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Class / level<select value={grade} onChange={(event) => { setGrade(event.target.value); setConfirmed(false); }}>{grades.map((item) => <option key={item} value={item}>{item === "Pre-primary" || item === "Undergraduate" || item === "Postgraduate" || item === "Competitive exams" ? item : "Class " + item}</option>)}</select></label>
      <label>Subject<select value={subject} onChange={(event) => { setSubject(event.target.value); setConfirmed(false); }}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Material type<select value={resourceType} onChange={(event) => { setResourceType(event.target.value); setConfirmed(false); }}>{resourceTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Chapter / topic (optional)<input value={chapter} onChange={(event) => { setChapter(event.target.value); setConfirmed(false); }} placeholder="e.g. Real Numbers" maxLength={100} /></label>
      <label>Language<select value={language} onChange={(event) => { setLanguage(event.target.value); setConfirmed(false); }}><option>English</option><option>Hindi</option><option>Urdu</option></select></label>
    </div>
    <div className="online-practice-confirm"><div><span className="eyebrow">YOUR SELECTION</span><strong>{board} · {grade === "Pre-primary" || grade === "Undergraduate" || grade === "Postgraduate" || grade === "Competitive exams" ? grade : "Class " + grade} · {subject}</strong><small>{resourceTypes.find((item) => item.value === resourceType)?.label} · {language}{chapter.trim() ? " · " + chapter.trim() : ""}</small></div><button className="button button-dark" type="button" onClick={() => void findMaterial()} disabled={loading}>{loading ? "Searching…" : confirmed ? "Search again" : "Find my material"}</button></div>
    {confirmed && <div id="online-practice-results" aria-live="polite">
      <div className="online-practice-query"><span>SEARCH QUERY</span><p>{submittedQuery}</p></div>
      {message && <p className="online-practice-disclaimer" role="status">{message}</p>}
      {results.length > 0 && <div className="education-search-results">
        <div className="education-search-results-heading"><strong>{results.length} catalogue results</strong><span>LEARNING RESOURCES</span></div>
        {results.map((result, index) => <article key={result.link || index}><span>{result.source}</span><h3><a href={result.link} target="_blank" rel="noopener noreferrer">{result.title}</a></h3><p>{result.snippet}</p><a className="education-result-open" href={result.link} target="_blank" rel="noopener noreferrer">Open source ↗</a></article>)}
      </div>}
      <section className="education-search-results education-search-embedded" aria-label="More matching resources">
        <div className="education-search-results-heading"><strong>More matching resources</strong><span>SEARCH RESULTS</span></div>
        <div id="practice-web-results" className="gcse-searchresults-only" data-gname="practiceResults" />
      </section>
      <div className="online-practice-sources">{sources.map((source) => <article className="online-practice-source" key={source.domain}>
        <div><strong>{source.name}</strong><small>{source.note}</small></div>
        <a href={source.url} target="_blank" rel="noopener noreferrer">Open official site <span aria-hidden="true">↗</span></a>
      </article>)}</div>
      <p className="online-practice-disclaimer">Search results are links to third-party publishers, not questions imported into R-Alpha. Check the paper year, syllabus and answer key before using a resource. Reuse or redistribution requires the publisher&apos;s licence or permission.</p>
    </div>}
  </section>;
}
