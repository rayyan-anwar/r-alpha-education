/* eslint-disable @next/next/no-img-element -- These images use user/provider-controlled remote URLs; keep native loading and avoid remote image-host allowlisting. */
"use client";

import { FormEvent, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { GooeyInput } from "@/components/ui/gooey-input";

type Paper = { id: string; title: string; authors: string; year?: number; url: string; pdf?: string; openAccess: boolean };
type Book = { key: string; title: string; authors: string; year?: number; url: string; cover?: string };
type Video = { id: string; title: string; description: string; channel: string; publishedAt: string; thumbnail: string };
type SearchPayload = { papers?: Paper[]; books?: Book[]; availability?: { papers?: boolean; books?: boolean }; note?: string };
type VideoPayload = { configured?: boolean; videos?: Video[]; error?: string };
type Tab = "all" | "videos" | "books" | "papers" | "pdf";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "all", label: "All resources" }, { id: "videos", label: "Videos" },
  { id: "books", label: "Books" }, { id: "papers", label: "Research papers" }, { id: "pdf", label: "Open PDFs" },
];

function subscribeToReducedMotion(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function getServerReducedMotionSnapshot() { return false; }

function CountUp({ value }: { value: number }) {
  const prefersReducedMotion = useSyncExternalStore(subscribeToReducedMotion, getReducedMotionSnapshot, getServerReducedMotionSnapshot);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion) return;
    let frame = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min(1, (now - start) / 520);
      setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [value, prefersReducedMotion]);
  return <span>{prefersReducedMotion ? value : count}</span>;
}

export function DigitalLibrarySearch() {
  const [query, setQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [provider, setProvider] = useState("all");
  const [submitted, setSubmitted] = useState("");
  const [searchRun, setSearchRun] = useState(0);
  const [tab, setTab] = useState<Tab>("all");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [activePdf, setActivePdf] = useState<Paper | null>(null);
  const [readingList, setReadingList] = useState<Book[]>([]);
  const [flyingBook, setFlyingBook] = useState<string | null>(null);
  const [favourites, setFavourites] = useState<string[]>([]);
  useEffect(() => {
    const restoreSavedResources = () => {
      try {
        const saved = JSON.parse(window.localStorage.getItem("r-alpha-library-list") || "[]") as Book[];
        const liked = JSON.parse(window.localStorage.getItem("r-alpha-library-favourites") || "[]") as string[];
        setReadingList(Array.isArray(saved) ? saved : []);
        setFavourites(Array.isArray(liked) ? liked : []);
      } catch { setReadingList([]); setFavourites([]); }
    };
    const restoreTimer = window.setTimeout(restoreSavedResources, 0);
    return () => window.clearTimeout(restoreTimer);
  }, []);
  function toggleFavourite(id: string) {
    setFavourites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      try { window.localStorage.setItem("r-alpha-library-favourites", JSON.stringify(next)); } catch { /* Storage is optional. */ }
      return next;
    });
  }
  function addToReadingList(book: Book) {
    setFlyingBook(book.key);
    setReadingList((current) => {
      if (current.some((item) => item.key === book.key)) return current;
      const next = [...current, book];
      try { window.localStorage.setItem("r-alpha-library-list", JSON.stringify(next)); } catch { /* Storage is optional. */ }
      return next;
    });
    window.setTimeout(() => setFlyingBook(null), 650);
  }
  function removeFromReadingList(key: string) {
    setReadingList((current) => {
      const next = current.filter((item) => item.key !== key);
      try { window.localStorage.setItem("r-alpha-library-list", JSON.stringify(next)); } catch { /* Storage is optional. */ }
      return next;
    });
  }

  useEffect(() => {
    if (!submitted) return;
    const needsNdli = provider === "all" || provider === "ndli";
    const needsWeb = provider === "all" || provider === "google";
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      type GoogleCSEWindow = Window & { google?: { search?: { cse?: { element?: {
        getElement?: (name: string) => { execute: (query: string) => void } | null;
        render?: (config: { div: string; tag: string; gname: string; attributes?: { as_sitesearch?: string } }) => void;
      } } } } };
      const cse = (window as GoogleCSEWindow).google?.search?.cse?.element;
      if (cse) {
        let ndliReady = !needsNdli;
        let webReady = !needsWeb;
        if (needsNdli) {
          let ndliElement = cse.getElement?.("ndliResults");
          if (!ndliElement) {
            cse.render?.({ div: "ndli-results", tag: "searchresults-only", gname: "ndliResults", attributes: { as_sitesearch: "ndl.iitkgp.ac.in" } });
            ndliElement = cse.getElement?.("ndliResults");
          }
          if (ndliElement) { ndliElement.execute(submitted); ndliReady = true; }
        }
        if (needsWeb) {
          let webElement = cse.getElement?.("webResults");
          if (!webElement) {
            cse.render?.({ div: "google-results", tag: "searchresults-only", gname: "webResults" });
            webElement = cse.getElement?.("webResults");
          }
          if (webElement) { webElement.execute(submitted); webReady = true; }
        }
        if (ndliReady && webReady) window.clearInterval(timer);
      }
      if (attempts >= 24) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [submitted, provider, searchRun]);

  useEffect(() => {
    const scriptId = "r-alpha-google-cse-script";
    if (document.getElementById(scriptId)) return;
    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.src = "https://cse.google.com/cse.js?cx=65638738b484c4cb6";
    document.body.appendChild(script);
  }, []);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const baseQuery = query.trim().slice(0, 120);
    if (baseQuery.length < 2) return;
    const refinements = [selectedClass, selectedSubject, selectedLanguage].filter(Boolean);
    const q = [baseQuery, ...refinements].join(" ").slice(0, 180);
    setSearchRun((current) => current + 1);
    setSubmitted(q); setBusy(true); setMessage(""); setActivePdf(null);
    setPapers([]); setBooks([]); setVideos([]);
    try {
      const needsCatalogue = provider === "all" || provider === "openlibrary" || provider === "openalex";
      const needsVideos = provider === "all" || provider === "youtube";
      const [catalogueResult, videoResult] = await Promise.allSettled([
        needsCatalogue
          ? fetch("/api/library-search?q=" + encodeURIComponent(q), { cache: "no-store" }).then(async (response) => {
              if (!response.ok) throw new Error("Book and research search is temporarily unavailable.");
              return await response.json() as SearchPayload;
            })
          : Promise.resolve({ papers: [], books: [] } as SearchPayload),
        needsVideos
          ? fetch("/api/youtube-search?q=" + encodeURIComponent(q), { cache: "no-store" }).then(async (response) => {
              if (!response.ok) throw new Error("YouTube search is temporarily unavailable.");
              return await response.json() as VideoPayload;
            })
          : Promise.resolve({ videos: [] } as VideoPayload),
      ]);
      const catalogue = catalogueResult.status === "fulfilled" ? catalogueResult.value : { papers: [], books: [] };
      const videoData = videoResult.status === "fulfilled" ? videoResult.value : { videos: [], error: "YouTube search is temporarily unavailable." };
      setPapers(catalogue.papers ?? []);
      setBooks(catalogue.books ?? []);
      setVideos(videoData.videos ?? []);
      const hasApiResults = Boolean(catalogue.papers?.length || catalogue.books?.length || videoData.videos?.length);
      const issues: string[] = [];
      if (needsCatalogue && catalogueResult.status === "rejected") issues.push("Book and research search is temporarily unavailable.");
      if (needsVideos && videoResult.status === "rejected") issues.push("YouTube search is temporarily unavailable.");
      if (provider === "all" && videoData.configured === false) issues.push("YouTube video search needs the administrator's API key.");
      if (provider === "youtube" && videoData.configured === false) issues.push("YouTube video search needs the administrator's API key. Direct YouTube search remains available below.");
      if (!hasApiResults && !issues.length && (needsCatalogue || needsVideos)) issues.push("No matching resources were returned. Try a broader topic or use the official source searches below.");
      setMessage(issues.join(" "));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Search could not be completed.");
    } finally { setBusy(false); }
  }

  const filtered = useMemo(() => ({
    videos: videos,
    books: books,
    papers: papers,
    pdfs: papers.filter((paper) => paper.pdf),
  }), [videos, books, papers]);

  const show = (kind: Tab) => tab === "all" || tab === kind;
  const providerIs = (name: string) => provider === "all" || provider === name;
  const externalSearch = (site: string) => "https://www.google.com/search?q=" + encodeURIComponent(submitted + " " + site);

  return <section id="smart-library-search" className="digital-library-search" aria-labelledby="digital-library-search-title">
    <div className="digital-library-heading">
      <span className="eyebrow">R-ALPHA SMART LEARNING SEARCH</span>
      <h2 id="digital-library-search-title">One topic. <em>Many ways to learn.</em></h2>
      <p>Search videos, books and open-access research together. Results link to their original publishers and repositories.</p>
    </div>
    <form className={`digital-library-form${busy ? " is-loading" : ""}`} onSubmit={search} aria-busy={busy}>
      <div className="digital-library-query-row">
        <GooeyInput className="digital-library-gooey-input" collapsedWidth={48} expandedWidth="100%" value={query} onValueChange={setQuery} placeholder="Try: Class 10 Physics, photosynthesis, machine learning…" ariaLabel="Search books, videos and research resources" />
        <button className="digital-library-submit" type="submit" disabled={busy || query.trim().length < 2}>{busy ? "Searching…" : "Search library"}</button>
      </div>
      <div className="digital-library-filter-grid" aria-label="Refine learning search">
        <label>Class / level<select value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)}><option value="">All classes / levels</option>{["Class 6","Class 7","Class 8","Class 9","Class 10","Class 11","Class 12","Undergraduate","Postgraduate","Competitive exams"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Subject<select value={selectedSubject} onChange={(event) => setSelectedSubject(event.target.value)}><option value="">All subjects</option>{["Mathematics","Physics","Chemistry","Biology","Computer Science","English","History","Geography","Economics","General Knowledge"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Language<select value={selectedLanguage} onChange={(event) => setSelectedLanguage(event.target.value)}><option value="">Any language</option>{["English","Hindi","Urdu","Bengali","Tamil","Telugu","Marathi","Malayalam","Gujarati","Punjabi"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Source<select value={provider} onChange={(event) => setProvider(event.target.value)}><option value="all">All sources</option><option value="ndli">NDLI</option><option value="youtube">YouTube</option><option value="openlibrary">Open Library</option><option value="openalex">OpenAlex / research</option><option value="google">Google web search</option></select></label>
      </div>
    </form>
    <div className="digital-library-source-line"><span>SEARCH SOURCES</span><span>NDLI · OpenAlex · Open Library · YouTube API (when configured)</span></div>
    <div className="digital-library-ndli-search"><div><span className="eyebrow">NATIONAL DIGITAL LIBRARY OF INDIA</span><strong>Explore NDLI’s learning collection</strong><p>Search books, articles, theses, lectures, question papers and other learning resources on the official NDLI portal.</p></div><a href="https://ndl.iitkgp.ac.in/ch_search" target="_blank" rel="noopener noreferrer">Open NDLI Search ↗</a></div>
    {submitted && <div className="digital-library-results" aria-live="polite" aria-busy={busy}>
      <div className="digital-library-result-head"><span className="eyebrow">RESULTS FOR</span><strong>{submitted}</strong></div>
      {(providerIs("ndli") || provider === "all") && <section className="digital-library-group digital-library-ndli-results" aria-labelledby="ndli-search-results-title">
        <div className="digital-library-result-head"><span className="eyebrow">NATIONAL DIGITAL LIBRARY OF INDIA</span><strong id="ndli-search-results-title">NDLI resources for “{submitted}”</strong></div>
        <p className="digital-library-small-note">Showing NDLI pages indexed by the connected Google Programmable Search Engine. Open each record at NDLI to view its resource type, education level, provider and access details.</p>
        <div id="ndli-results" className="gcse-searchresults-only" data-gname="ndliResults" data-as_sitesearch="ndl.iitkgp.ac.in" />
        <p className="digital-library-small-note">NDLI attribution is retained. Resource access may depend on the original provider and NDLI registration.</p>
      </section>}

      <div className="digital-library-tabs" role="tablist" aria-label="Filter resource type">
        {tabs.map((item) => <button key={item.id} type="button" className={tab === item.id ? "is-active" : ""} role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)}>{item.label}</button>)}
      </div>
      {message && <p className="digital-library-message" role="status">{message}</p>}
      {providerIs("youtube") && show("videos") && filtered.videos.length > 0 && <section className="digital-library-group"><h3>Video lessons <span><CountUp value={filtered.videos.length} /></span></h3><div className="digital-library-video-grid">
        {filtered.videos.map((video) => <article className="digital-library-video reveal-on-scroll" key={video.id}>
          <div className="digital-library-video-frame"><iframe src={"https://www.youtube-nocookie.com/embed/" + encodeURIComponent(video.id)} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /><a className="youtube-action" href={"https://www.youtube.com/watch?v=" + encodeURIComponent(video.id)} target="_blank" rel="noopener noreferrer">▶ Open on YouTube ↗</a></div>
          <div className="digital-library-card-title"><h4>{video.title}</h4><button className={`library-heart${favourites.includes("video:" + video.id) ? " is-favourite" : ""}`} type="button" aria-label={favourites.includes("video:" + video.id) ? "Remove video from favourites" : "Save video to favourites"} aria-pressed={favourites.includes("video:" + video.id)} onClick={() => toggleFavourite("video:" + video.id)}>♥</button></div><p>{video.channel}</p>
        </article>)}
      </div></section>}
      {providerIs("youtube") && filtered.videos.length === 0 && !busy && <section className="digital-library-group digital-library-youtube-fallback"><h3>YouTube lesson search</h3><p>Direct video search is available even when the YouTube Data API is not configured. Results open on YouTube and are provided by the original creators.</p><a className="youtube-action" href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(submitted)} target="_blank" rel="noopener noreferrer">▶ Search on YouTube ↗</a></section>}
      {providerIs("openlibrary") && show("books") && filtered.books.length > 0 && <section className="digital-library-group"><h3>Books & e-books <span><CountUp value={filtered.books.length} /></span></h3><div className="digital-library-list">
        {filtered.books.map((book) => <article className="digital-library-item reveal-on-scroll" key={book.key}>
          {book.cover ? <img src={book.cover} alt="" loading="lazy" /> : <div className="digital-library-book-placeholder">BOOK</div>}
          <div className="digital-library-book-copy"><div className="digital-library-card-title"><h4>{book.title}</h4><button className={`library-heart${favourites.includes("book:" + book.key) ? " is-favourite" : ""}`} type="button" aria-label={favourites.includes("book:" + book.key) ? "Remove book from favourites" : "Save book to favourites"} aria-pressed={favourites.includes("book:" + book.key)} onClick={() => toggleFavourite("book:" + book.key)}>♥</button></div><p>{book.authors}{book.year ? " · " + book.year : ""}</p><div className="digital-library-item-actions"><a href={book.url} target="_blank" rel="noopener noreferrer">View catalogue record ↗</a><button className={`library-add-button${flyingBook === book.key ? " is-flying" : ""}`} type="button" onClick={() => addToReadingList(book)} disabled={readingList.some((item) => item.key === book.key)}>{readingList.some((item) => item.key === book.key) ? "Added to reading list" : "＋ Add to reading list"}</button></div></div>
        </article>)}
      </div></section>}
      {providerIs("openalex") && show("papers") && filtered.papers.length > 0 && <section className="digital-library-group"><h3>Research papers <span><CountUp value={filtered.papers.length} /></span></h3><div className="digital-library-list">
        {filtered.papers.map((paper) => <article className="digital-library-paper reveal-on-scroll" key={paper.id}>
          <div><div className="digital-library-card-title"><span className="digital-library-access">{paper.openAccess ? "OPEN ACCESS" : "PUBLISHER ACCESS"}</span><button className={`library-heart${favourites.includes("paper:" + paper.id) ? " is-favourite" : ""}`} type="button" aria-label={favourites.includes("paper:" + paper.id) ? "Remove paper from favourites" : "Save paper to favourites"} aria-pressed={favourites.includes("paper:" + paper.id)} onClick={() => toggleFavourite("paper:" + paper.id)}>♥</button></div><h4>{paper.title}</h4><p>{paper.authors}{paper.year ? " · " + paper.year : ""}</p>
            <div className="digital-library-item-actions"><a href={paper.url} target="_blank" rel="noopener noreferrer">Publisher / repository ↗</a>{paper.pdf && <button type="button" onClick={() => setActivePdf(paper)}>Read available PDF</button>}</div>
          </div>
        </article>)}
      </div></section>}
      {providerIs("openalex") && show("pdf") && filtered.pdfs.length > 0 && <section className="digital-library-group"><h3>Open-access PDFs <span><CountUp value={filtered.pdfs.length} /></span></h3><p className="digital-library-small-note">Only PDF links explicitly identified by OpenAlex as open access are offered for preview. The original rights and reuse terms still apply.</p>
        {activePdf && <div className="digital-library-pdf-viewer"><div><strong>{activePdf.title}</strong><button type="button" onClick={() => setActivePdf(null)}>Close reader</button></div><iframe src={activePdf.pdf} title={"PDF preview: " + activePdf.title} loading="lazy" /><a href={activePdf.pdf} target="_blank" rel="noopener noreferrer">Open original PDF ↗</a></div>}
        <div className="digital-library-pdf-links">{filtered.pdfs.map((paper) => <button type="button" key={paper.id} onClick={() => setActivePdf(paper)}>{paper.title} <span>Read PDF</span></button>)}</div>
      </section>}
      {(provider === "all" ? !filtered.videos.length && !filtered.books.length && !filtered.papers.length : provider === "openlibrary" ? !filtered.books.length : provider === "openalex" ? !filtered.papers.length : false) && !busy && <p className="digital-library-empty">No results in the selected catalogues for this search.</p>}
    </div>}
    {readingList.length > 0 && <aside className="library-sticky-bar" aria-live="polite"><div><span className="eyebrow">YOUR READING LIST</span><strong>{readingList.length} {readingList.length === 1 ? "book" : "books"} saved</strong></div><details><summary>View list</summary><ul>{readingList.map((book) => <li key={book.key}><a href={book.url} target="_blank" rel="noopener noreferrer">{book.title}</a><button type="button" onClick={() => removeFromReadingList(book.key)} aria-label={`Remove ${book.title}`}>Remove</button></li>)}</ul></details><button className="library-bar-clear" type="button" onClick={() => { setReadingList([]); try { window.localStorage.removeItem("r-alpha-library-list"); } catch { /* Storage is optional. */ } }}>Clear</button></aside>}
    {(providerIs("google") || provider === "all") && <section className="digital-library-google" aria-labelledby="digital-library-google-title">
      <div className="eyebrow">GOOGLE WEB DISCOVERY</div>
      <h3 id="digital-library-google-title">Search across the web</h3>
      <p>Find additional learning material, reference pages and educational resources from across the web.</p>
      <div id="google-results" className="gcse-searchresults-only" data-gname="webResults" />
      <span className="digital-library-google-note">Google search results are provided by Google. Check the original publisher before relying on information.</span>
    </section>}
    <div className="digital-library-official">
      <span className="eyebrow">MORE AUTHORISED DISCOVERY</span>
      <div>{[["DIKSHA","site:diksha.gov.in"],["OER Commons","site:oercommons.org"],["Wikibooks","site:en.wikibooks.org"],["Open Textbook Library","site:open.umn.edu/opentextbooks"],["Wikimedia Commons","site:commons.wikimedia.org"],["OpenStax","site:openstax.org"],["MIT OpenCourseWare","site:ocw.mit.edu"],["SWAYAM","site:swayam.gov.in"],["NCERT","site:ncert.nic.in"],["NROER","site:nroer.gov.in"],["NDLI","site:ndl.iitkgp.ac.in"]].map(([label, site]) => <a key={label} href={externalSearch(site)} target="_blank" rel="noopener noreferrer">{label} search ↗</a>)}</div>
      <p>NDLI content is presented with NDLI attribution under the permission confirmed to R-Alpha. For other repositories, check each item’s licence before reuse. Commercial reuse is limited to public-domain, CC BY and CC BY-SA materials unless the rights holder grants additional permission. NC content is excluded from commercial reuse; ND content must remain unmodified.</p>
    </div>
    <p className="digital-library-disclaimer">NDLI resources are attributed to NDLI under the permission confirmed to R-Alpha. Other third-party resources remain governed by their individual rights and licences. Open-access status alone does not grant redistribution rights. For commercial reuse, use public-domain, CC BY or CC BY-SA items only unless separate permission is obtained. Respect attribution, share-alike and no-derivatives conditions.</p>
  </section>;
}
