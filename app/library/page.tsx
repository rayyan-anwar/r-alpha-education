import Link from "next/link";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { DigitalLibrarySearch } from "@/app/components/digital-library-search";

export const metadata = {
  title: "Student Digital Library",
  description: "Search learning videos, books, e-books and open-access research from authorised public catalogues.",
};

const resourceTypes = [
  ["01", "Books & e-books", "Find books, reading lists and catalogue records across public collections."],
  ["02", "Video lessons", "Discover lessons and watch available videos alongside your study."],
  ["03", "Research papers", "Explore scholarly work and follow links to the original publisher or repository."],
  ["04", "Open PDFs", "Preview files explicitly identified by a repository as open access."],
  ["05", "School learning", "Discover curriculum resources for school classes, subjects and languages."],
  ["06", "Open learning", "Explore textbooks, courses and media, subject to each item's access and reuse terms."],
];

export default function LibraryPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap">
      <span className="eyebrow">STUDENT RESOURCES / DIGITAL LIBRARY</span>
      <h1>Knowledge within<br /><em>your reach.</em></h1>
      <p className="page-lead">Search learning videos, books and research together. Refine by class, subject and language, then open resources from their original providers.</p>
      <div className="hero-actions">
        <a className="button button-dark" href="#smart-library-search">Search learning resources <span>↓</span></a>
        <a className="underlined-link" href="https://www.ndl.iitkgp.ac.in/ch_search" target="_blank" rel="noopener noreferrer">Explore additional resources ↗</a>
      </div>
      <div className="library-search-hero-anchor"><DigitalLibrarySearch /></div>
    </section>
    <section className="content-section page-wrap">
      <div className="section-intro compact library-resource-intro">
        <div><span className="eyebrow">WHAT YOU CAN DISCOVER</span><h2>One search.<br /><em>Different formats.</em></h2></div>
        <p>Use one familiar search experience for different learning formats. Each resource keeps its original access conditions, publisher details and required attribution.</p>
      </div>
      <div className="question-source-grid">
        {resourceTypes.map(([number, title, detail]) => <article className="question-source-card" key={number}><div><span className="question-source-index">{number}</span><span className="question-source-tag">LEARNING RESOURCE</span></div><h4>{title}</h4><p>{detail}</p></article>)}
      </div>
      <div className="verification-panel library-ndli-panel">
        <span className="eyebrow">LEARNING COLLECTIONS</span>
        <h3>More knowledge. One place to begin.</h3>
        <p>Some learning collections are made available to R-Alpha under partner permission. Their required original attribution and access conditions are retained with the relevant resource. Where a provider requires its own sign-in or reader, students can continue securely on that provider&apos;s website.</p>
        <p><a className="underlined-link" href="https://www.ndl.iitkgp.ac.in/ch_search" target="_blank" rel="noopener noreferrer">Continue to the extended learning collection ↗</a></p>
      </div>
      <div className="section-intro compact source-section-heading">
        <div><span className="eyebrow">CONTINUE LEARNING ON R-ALPHA</span><h2>Your study tools<br /><em>stay connected.</em></h2></div>
        <p>Use the R-Alpha tools alongside your reading and research.</p>
      </div>
      <div className="opportunity-directory">
        <Link href="/courses"><span className="directory-number">01</span><span><strong>Courses & recorded learning</strong><small>Browse academic and skill-based courses.</small></span><b>↗</b></Link>
        <Link href="/practice"><span className="directory-number">02</span><span><strong>Practice tests</strong><small>Attempt questions and review explanations.</small></span><b>↗</b></Link>
        <Link href="/roadmap"><span className="directory-number">03</span><span><strong>Study roadmap</strong><small>Organise your weekly learning routine.</small></span><b>↗</b></Link>
        <Link href="/analytics"><span className="directory-number">04</span><span><strong>Learning analytics</strong><small>Review your practice and progress.</small></span><b>↗</b></Link>
      </div>
      <p className="roadmap-footnote">Book and research metadata is supplied by public catalogues; video discovery uses the configured video search service. R-Alpha does not imply ownership of third-party works. Required source attribution and licence conditions remain attached to partner-provided material.</p>
    </section>
  </main><SiteFooter /></>;
}
