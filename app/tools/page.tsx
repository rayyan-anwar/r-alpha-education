import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { StudyTools } from "@/app/components/study-tools";


const freeResources = [
  { name: "DIKSHA", category: "India · School learning", detail: "Curriculum-aligned digital content and teacher resources.", url: "https://diksha.gov.in/" },
  { name: "ePathshala", category: "India · NCERT books", detail: "NCERT textbooks and learning media for school education.", url: "https://epathshala.nic.in/" },
  { name: "SWAYAM", category: "India · Online courses", detail: "Government-supported courses from school level to postgraduate study.", url: "https://swayam.gov.in/" },
  { name: "NPTEL", category: "India · Engineering & science", detail: "Open online courses and lectures from IITs and IISc.", url: "https://nptel.ac.in/" },
  { name: "NCERT e-Resources", category: "India · Official resources", detail: "Directory of national school-learning resources and platforms.", url: "https://www.ncert.nic.in/eresources.php?ln=en" },
  { name: "National Digital Library of India", category: "India · Digital library", detail: "Search educational resources and discover collections across subjects.", url: "https://ndl.iitkgp.ac.in/" },
  { name: "PhET Simulations", category: "Science · Interactive labs", detail: "Free interactive simulations for physics, chemistry, biology and maths.", url: "https://phet.colorado.edu/" },
  { name: "GeoGebra", category: "Mathematics · Graphing", detail: "Free non-commercial maths tools for algebra, geometry, graphing and 3D.", url: "https://www.geogebra.org/" },
  { name: "OpenStax", category: "Books · Open textbooks", detail: "Free peer-reviewed textbooks for many school and college subjects.", url: "https://openstax.org/" },
  { name: "MIT OpenCourseWare", category: "University · Course material", detail: "Free lecture notes, assignments and course materials from MIT.", url: "https://ocw.mit.edu/" },
  { name: "Khan Academy", category: "Practice · Lessons", detail: "Free lessons and practice across maths, science and other subjects.", url: "https://www.khanacademy.org/" },
  { name: "ZoteroBib", category: "Research · Referencing", detail: "Create bibliographies from books, articles and websites.", url: "https://zbib.org/" },
  { name: "Google Scholar", category: "Research · Papers", detail: "Discover scholarly articles, theses, books and citations.", url: "https://scholar.google.com/" },
];

export const metadata = {
  title: "Free Study Tools",
  description: "Free browser-based study utilities from R-Alpha Education: focus timer, calculator, unit converter, word counter, flashcards, APA citation helper and read-aloud.",
};

export default function ToolsPage() {
  return <><SiteHeader /><main id="main-content"><section className="page-hero page-wrap"><span className="eyebrow">R-ALPHA EDUCATION / FREE UTILITIES</span><h1>Useful tools.<br /><em>Open to everyone.</em></h1><p className="page-lead">A practical collection of browser-based tools for studying, writing, revision and accessibility. No paid subscription or API key required.</p></section><section className="content-section page-wrap"><StudyTools /></section><section className="free-resource-directory page-wrap"><div className="section-intro compact"><div><span className="eyebrow">OPEN EDUCATION DIRECTORY</span><h2>More free tools<br /><em>from trusted providers.</em></h2></div><p>These services open on their own websites. Free access, account requirements and reuse permissions are set by each provider.</p></div><div className="free-resource-grid">{freeResources.map((resource) => <a className="free-resource-card" href={resource.url} key={resource.name} target="_blank" rel="noopener noreferrer"><span>{resource.category}</span><strong>{resource.name}</strong><p>{resource.detail}</p><b>Visit provider ↗</b></a>)}</div></section>
    <section className="page-wrap tools-disclaimer"><p>These utilities are learning aids, not substitutes for a teacher&apos;s guidance or formal scientific, mathematical or referencing review. Flashcards stay in the current browser.</p></section></main><SiteFooter /></>;
}
