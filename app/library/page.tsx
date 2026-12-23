import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

export const metadata = {
  title: "Student Digital Library | R-Alpha Education",
  description: "Discover books, lecture notes, research papers, videos and question papers through the National Digital Library of India.",
};

const resourceTypes = [
  ["01", "Books & e-books", "Find textbooks, reference books and reading material across subjects."],
  ["02", "Lecture notes & courses", "Explore study notes, learning modules and course materials."],
  ["03", "Question papers & solutions", "Discover examination papers and available solution resources."],
  ["04", "Research papers & journals", "Explore scholarly publications and research resources."],
  ["05", "Theses & dissertations", "Find academic research and postgraduate work."],
  ["06", "Audio & video learning", "Explore recorded lectures and multimedia learning resources."],
];

export default function LibraryPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap">
      <span className="eyebrow">STUDENT RESOURCES / DIGITAL LIBRARY</span>
      <h1>Knowledge within<br /><em>your reach.</em></h1>
      <p className="page-lead">Use the National Digital Library of India to discover learning material from educational institutions and other content providers. Return to R-Alpha for your courses, practice, study planning and progress.</p>
      <div className="hero-actions">
        <a className="button button-dark" href="https://ndl.iitkgp.ac.in/" target="_blank" rel="noopener noreferrer">Open official NDLI <span>↗</span></a>
        <a className="underlined-link" href="https://ndl.iitkgp.ac.in/faq" target="_blank" rel="noopener noreferrer">How NDLI works ↗</a>
      </div>
    </section>
    <section className="content-section page-wrap">
      <div className="verification-panel">
        <span className="eyebrow">NATIONAL DIGITAL LIBRARY OF INDIA</span>
        <h3>A national discovery platform for learning.</h3>
        <p>NDLI is sponsored by the Ministry of Education and developed by IIT Kharagpur. It helps learners discover educational and research resources across subjects, academic levels and languages.</p>
        <p><a className="underlined-link" href="https://ndl.iitkgp.ac.in/" target="_blank" rel="noopener noreferrer">Visit NDLI ↗</a></p>
      </div>
      <div className="section-intro compact">
        <div><span className="eyebrow">EXPLORE RESOURCE TYPES</span><h2>Find material for<br /><em>the next lesson.</em></h2></div>
        <p>Availability and download permissions depend on the original content provider and the access terms shown by NDLI.</p>
      </div>
      <div className="question-source-grid">
        {resourceTypes.map(([number, title, detail]) => <article className="question-source-card" key={number}><div><span className="question-source-index">{number}</span><span className="question-source-tag">NDLI discovery</span></div><h4>{title}</h4><p>{detail}</p><a href="https://ndl.iitkgp.ac.in/" target="_blank" rel="noopener noreferrer">Explore on NDLI ↗</a></article>)}
      </div>
      <div className="section-intro compact source-section-heading">
        <div><span className="eyebrow">CONTINUE LEARNING ON R-ALPHA</span><h2>Your study tools<br /><em>stay connected.</em></h2></div>
        <p>Use the R-Alpha tools alongside your reading and research.</p>
      </div>
      <div className="opportunity-directory">
        <a href="/courses"><span className="directory-number">01</span><span><strong>Courses & recorded learning</strong><small>Browse academic and skill-based courses.</small></span><b>↗</b></a>
        <a href="/practice"><span className="directory-number">02</span><span><strong>Practice tests</strong><small>Attempt questions and review explanations.</small></span><b>↗</b></a>
        <a href="/roadmap"><span className="directory-number">03</span><span><strong>Study roadmap</strong><small>Organise your weekly learning routine.</small></span><b>↗</b></a>
        <a href="/analytics"><span className="directory-number">04</span><span><strong>Learning analytics</strong><small>Review your practice and progress.</small></span><b>↗</b></a>
      </div>
      <p className="roadmap-footnote">NDLI is an external service. R-Alpha Education does not host, copy, sublicense or claim ownership of NDLI resources, and does not share your NDLI credentials. Some resources may require an NDLI account or may have provider-specific access conditions. Follow NDLI and the original provider's terms.</p>
    </section>
  </main><SiteFooter /></>;
}
