"use client";

import Image from "next/image";
import { EmptyState, SkeletonCards } from "./ui-states";
import { FormEvent, useEffect, useMemo, useState, useSyncExternalStore } from "react";

type Paper = { id: string; title: string; authors: string; year?: number; url: string; pdf?: string; openAccess: boolean };
type Book = { key: string; title: string; authors: string; year?: number; url: string; cover?: string };
type Video = { id: string; title: string; description: string; channel: string; publishedAt: string; thumbnail: string };
type SearchPayload = { papers?: Paper[]; books?: Book[]; page?: number; hasMore?: boolean; availability?: { papers?: boolean; books?: boolean }; note?: string };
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
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [provider, setProvider] = useState("all");
  const [submitted, setSubmitted] = useState("");
  const [searchRun, setSearchRun] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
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
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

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
    const needsWeb = provider === "all";
    const needsCollections = provider === "all" || provider === "collections";
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      type GoogleCSEWindow = Window & { google?: { search?: { cse?: { element?: {
        getElement?: (name: string) => { execute: (query: string) => void } | null;
        render?: (config: { div: string; tag: string; gname: string; attributes?: { as_sitesearch?: string } }) => void;
      } } } } };
      const cse = (window as GoogleCSEWindow).google?.search?.cse?.element;
      if (cse) {
        let webReady = !needsWeb;
        let collectionsReady = !needsCollections;
        if (needsWeb) {
          let webElement = cse.getElement?.("webResults");
          if (!webElement) {
            cse.render?.({ div: "web-results", tag: "searchresults-only", gname: "webResults" });
            webElement = cse.getElement?.("webResults");
          }
          if (webElement) webElement.execute(submitted);
          webReady = Boolean(webElement);
        }
        if (needsCollections) {
          let collectionElement = cse.getElement?.("learningCollections");
          if (!collectionElement) {
            cse.render?.({ div: "learning-collections-results", tag: "searchresults-only", gname: "learningCollections" });
            collectionElement = cse.getElement?.("learningCollections");
          }
          if (collectionElement) {
            collectionElement.execute(submitted + " site:ndl.iitkgp.ac.in");
            collectionsReady = true;
          }
        }
        if (webReady && collectionsReady) window.clearInterval(timer);
      }
      if (attempts >= 32) window.clearInterval(timer);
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

  async function search(event?: FormEvent<HTMLFormElement>, requestedPage = 1) {
    event?.preventDefault();
    const baseQuery = (requestedPage > 1 ? submitted : debouncedQuery).trim().slice(0, 120);
    if (baseQuery.length < 2) return;
    const refinements = [selectedClass, selectedSubject, selectedLanguage].filter(Boolean);
    const q = (requestedPage > 1 ? baseQuery : [baseQuery, ...refinements].join(" ")).slice(0, 180);
    setSearchRun((current) => current + 1);
    setPage(requestedPage);
    setSubmitted(q); setBusy(true); setMessage(""); setActivePdf(null);
    setPapers([]); setBooks([]); setVideos([]);
    try {
      const needsCatalogue = provider === "all" || provider === "openlibrary" || provider === "openalex";
      const needsVideos = provider === "all" || provider === "youtube";
      const [catalogueResult, videoResult] = await Promise.allSettled([
        needsCatalogue
          ? fetch("/api/library-search?q=" + encodeURIComponent(q) + "&page=" + requestedPage, { cache: "force-cache", signal: AbortSignal.timeout(18000) }).then(async (response) => {
              if (!response.ok) throw new Error("Book and research search is temporarily unavailable.");
              return await response.json() as SearchPayload;
            })
          : Promise.resolve({ papers: [], books: [] } as SearchPayload),
        needsVideos
          ? fetch("/api/youtube-search?q=" + encodeURIComponent(q), { cache: "no-store", signal: AbortSignal.timeout(18000) }).then(async (response) => {
              if (!response.ok) throw new Error("YouTube search is temporarily unavailable.");
              return await response.json() as VideoPayload;
            })
          : Promise.resolve({ videos: [] } as VideoPayload),
      ]);
      const catalogue = catalogueResult.status === "fulfilled" ? catalogueResult.value : { papers: [], books: [] };
      const videoData = videoResult.status === "fulfilled" ? videoResult.value : { videos: [], error: "YouTube search is temporarily unavailable." };
      setPapers(catalogue.papers ?? []);
      setBooks(catalogue.books ?? []);
      setHasMore(Boolean(catalogue.hasMore));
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

  useEffect(() => {
    if (!submitted) return;
    const timer = window.setTimeout(() => {
      document.getElementById("digital-library-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [submitted]);

  const filtered = useMemo(() => ({
    videos: videos,
    books: books,
    papers: papers,
    pdfs: papers.filter((paper) => paper.pdf),
  }), [videos, books, papers]);

  const show = (kind: Tab) => tab === "all" || tab === kind;
  const providerIs = (name: string) => provider === "all" || provider === name;

  return <section id="smart-library-search" className="digital-library-search" aria-labelledby="digital-library-search-title">
    <div className="digital-library-heading">
      <span className="eyebrow">R-ALPHA SMART LEARNING SEARCH</span>
      <h2 id="digital-library-search-title">One topic. <em>Many ways to learn.</em></h2>
      <p>Search videos, books and open-access research together. Results link to their original publishers and repositories.</p>
    </div>
    <form className={`digital-library-form${busy ? " is-loading" : ""}`} onSubmit={search} aria-busy={busy}>
      <div className="digital-library-query-row">
        <input className="digital-library-native-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try: Class 10 Physics, photosynthesis, machine learning…" aria-label="Search books, videos and research resources" autoComplete="off" minLength={2} />
        <button className="digital-library-submit" type="submit" disabled={busy || query.trim().length < 2 || debouncedQuery !== query.trim()}>{busy ? "Searching…" : "Search library"}</button>
      </div>
      <div className="digital-library-filter-grid" aria-label="Refine learning search">
        <label>Class / level<select value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)}><option value="">All classes / levels</option>{["Class 6","Class 7","Class 8","Class 9","Class 10","Class 11","Class 12","Undergraduate","Postgraduate","Competitive exams"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Subject<select value={selectedSubject} onChange={(event) => setSelectedSubject(event.target.value)}><option value="">All subjects</option>{["Mathematics","Physics","Chemistry","Biology","Computer Science","English","History","Geography","Economics","General Knowledge"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Language<select value={selectedLanguage} onChange={(event) => setSelectedLanguage(event.target.value)}><option value="">Any language</option>{["English","Hindi","Urdu","Bengali","Tamil","Telugu","Marathi","Malayalam","Gujarati","Punjabi"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Resource type<select value={provider} onChange={(event) => setProvider(event.target.value)}><option value="all">All resources</option><option value="collections">NDLI resources</option><option value="youtube">Video lessons</option><option value="openlibrary">Books</option><option value="openalex">Research papers</option></select></label>
      </div>
    </form>

    {submitted && <div id="digital-library-results" className="digital-library-results" aria-live="polite" aria-busy={busy}>
      <div className="digital-library-result-head"><span className="eyebrow">RESULTS FOR</span><strong>{submitted}</strong>{busy && <span className="ra-refreshing-label">Updating results…</span>}</div>
      {busy && <SkeletonCards count={3} className="ra-search-skeleton" /> }
      {(provider === "all" || provider === "collections") && <div className="digital-library-list digital-library-ndli-results" aria-label="NDLI search results">
        <div id="learning-collections-results" className="gcse-searchresults-only" data-gname="learningCollections" />
      </div>}
      {provider === "all" && <section className="digital-library-group digital-library-web-results" aria-label="Additional learning resources">
        <div id="web-results" className="gcse-searchresults-only" data-gname="webResults" />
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
          {book.cover ? <Image src={book.cover} alt="" width={84} height={112} sizes="84px" loading="lazy" /> : <div className="digital-library-book-placeholder">BOOK</div>}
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
      {hasMore && (provider === "all" || provider === "openlibrary" || provider === "openalex") && <div className="digital-library-pagination"><span>Page {page}</span><button type="button" disabled={busy} onClick={() => void search(undefined, page + 1)}>Load more resources</button></div>}
      {(provider === "all" ? !filtered.videos.length && !filtered.books.length && !filtered.papers.length : provider === "openlibrary" ? !filtered.books.length : provider === "openalex" ? !filtered.papers.length : false) && !busy && <EmptyState title="No matching resources found."><p>Try a broader topic, change the resource type, or search the original provider directly.</p></EmptyState>}
    </div>}
    {readingList.length > 0 && <aside className="library-sticky-bar" aria-live="polite"><div><span className="eyebrow">YOUR READING LIST</span><strong>{readingList.length} {readingList.length === 1 ? "book" : "books"} saved</strong></div><details><summary>View list</summary><ul>{readingList.map((book) => <li key={book.key}><a href={book.url} target="_blank" rel="noopener noreferrer">{book.title}</a><button type="button" onClick={() => removeFromReadingList(book.key)} aria-label={`Remove ${book.title}`}>Remove</button></li>)}</ul></details><button className="library-bar-clear" type="button" onClick={() => { setReadingList([]); try { window.localStorage.removeItem("r-alpha-library-list"); } catch { /* Storage is optional. */ } }}>Clear</button></aside>}
    <div className="digital-library-official">
      <span className="eyebrow">MORE AUTHORISED DISCOVERY</span>
      <div>{[["DIKSHA","https://diksha.gov.in/"],["OER Commons","https://oercommons.org/"],["Wikibooks","https://en.wikibooks.org/"],["Open Textbook Library","https://open.umn.edu/opentextbooks"],["Wikimedia Commons","https://commons.wikimedia.org/"],["OpenStax","https://openstax.org/"],["MIT OpenCourseWare","https://ocw.mit.edu/"],["SWAYAM","https://swayam.gov.in/"],["NCERT","https://ncert.nic.in/"],["NROER","https://nroer.gov.in/"]].map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</div>
      <p>Original publisher attribution and access conditions are preserved for every resource. Check each item’s licence before reuse. Commercial reuse is limited to public-domain, CC BY and CC BY-SA materials unless the rights holder grants additional permission. NC content is excluded from commercial reuse; ND content must remain unmodified.</p>
    </div>
    <p className="digital-library-disclaimer">Resources remain governed by their original rights and licences. Open-access status alone does not grant redistribution rights. For commercial reuse, use public-domain, CC BY or CC BY-SA items only unless separate permission is obtained. Respect attribution, share-alike and no-derivatives conditions.</p>
  </section>;
}
