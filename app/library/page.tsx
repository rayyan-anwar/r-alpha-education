import Link from "next/link";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { DigitalLibrarySearch } from "@/app/components/digital-library-search";

export const metadata = {
  title: "Student Digital Library",
  description: "Search learning videos, books, e-books and open-access research from authorised public catalogues.",
};

const resourceTypes = [
  ["01", "Books & e-books", "Discover catalogue records and access options from public book repositories."],
  ["02", "Video lessons", "Find relevant lessons and watch permitted YouTube embeds without leaving your study flow."],
  ["03", "Open research", "Explore scholarly works and identify publisher-provided open-access copies."],
  ["04", "PDF reading", "Preview PDFs when a repository explicitly identifies an open-access file."],
  ["05", "Official learning portals", "Search DIKSHA, SWAYAM, NCERT, NROER and other original providers."],
  ["06", "NDLI learning collection", "Use NDLI resources on R-Alpha with NDLI attribution under the permission confirmed to our platform."],
  ["07", "Open-licensed learning", "Discover reusable textbooks, open courses and media from DIKSHA, OER Commons, Wikibooks and other repositories, subject to each item’s licence."],
];

export default function LibraryPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap">
      <span className="eyebrow">STUDENT RESOURCES / DIGITAL LIBRARY</span>
      <h1>Knowledge within<br /><em>your reach.</em></h1>
      <p className="page-lead">Search multiple learning catalogues from one place. Discover videos, books and open research, then follow each resource to its original publisher or repository.</p>
      <div className="hero-actions">
        <a className="button button-dark" href="#smart-library-search">Search learning resources <span>↓</span></a>
        <a className="underlined-link" href="https://ndl.iitkgp.ac.in/" target="_blank" rel="noopener noreferrer">Open official NDLI ↗</a>
      </div>
      <div className="library-search-hero-anchor"><DigitalLibrarySearch /></div>
    </section>
    <section className="content-section page-wrap" id="smart-library-search">
      <div className="section-intro compact library-resource-intro">
        <div><span className="eyebrow">WHAT YOU CAN DISCOVER</span><h2>One search.<br /><em>Different formats.</em></h2></div>
        <p>NDLI resources are presented with NDLI attribution under the permission confirmed to R-Alpha. Other repositories are subject to their item-level licences and original publisher conditions.</p>
      </div>
      <div className="question-source-grid">
        {resourceTypes.map(([number, title, detail]) => <article className="question-source-card" key={number}><div><span className="question-source-index">{number}</span><span className="question-source-tag">LEARNING RESOURCE</span></div><h4>{title}</h4><p>{detail}</p></article>)}
      </div>
      <div className="verification-panel library-ndli-panel">
        <span className="eyebrow">NATIONAL DIGITAL LIBRARY OF INDIA</span>
        <h3>NDLI access permission received.</h3>
        <p>NDLI has confirmed by email that R-Alpha may access its website and use its content. NDLI resources are attributed to NDLI. Students can explore the official collection and use its learning material through R-Alpha while respecting any access or registration requirements that apply to individual resources.</p>
        <p><a className="underlined-link" href="https://ndl.iitkgp.ac.in/ch_search" target="_blank" rel="noopener noreferrer">Search the official NDLI collection ↗</a></p>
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
      <p className="roadmap-footnote">Search metadata comes from OpenAlex and Open Library; video discovery uses the existing YouTube API route when configured. Additional open-education sources are surfaced with item-level licence checks. R-Alpha credits original creators and does not imply ownership of third-party works.</p>
    </section>
  </main><SiteFooter /></>;
}
