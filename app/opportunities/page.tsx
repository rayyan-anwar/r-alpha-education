import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

export const metadata = { title: "Jobs and opportunities | R-Alpha Education", description: "Find official sources for jobs, internships and apprenticeships." };
const directories = [
  { name: "Union Public Service Commission", type: "Central government recruitment", url: "https://www.upsc.gov.in/" },
  { name: "Staff Selection Commission", type: "Central government recruitment", url: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", type: "Railway recruitment", url: "https://www.rrbcdg.gov.in/" },
  { name: "Institute of Banking Personnel Selection", type: "Banking recruitment", url: "https://www.ibps.in/" },
  { name: "National Career Service", type: "Employment and career services", url: "https://www.ncs.gov.in/" },
  { name: "Employment News", type: "Official employment publication", url: "https://employmentnews.gov.in/" },
  { name: "Apprenticeship India", type: "Apprenticeship opportunities", url: "https://www.apprenticeshipindia.gov.in/" },
];

export default function OpportunitiesPage() {
  return <><SiteHeader /><main>
    <section className="page-hero page-wrap"><span className="eyebrow">03 / JOBS & CAREERS</span><h1>Find the opening.<br /><em>Check the facts.</em></h1><p className="page-lead">Explore official recruitment and career sources. Always read the original notification before applying.</p></section>
    <section className="content-section page-wrap"><div className="section-intro compact"><div><span className="eyebrow">OFFICIAL SOURCE DIRECTORY</span><h2>Start where the<br /><em>information begins.</em></h2></div><p>This directory helps you reach the responsible authority. It is not a live vacancy feed and does not imply that applications are currently open.</p></div>
      <div className="opportunity-directory">{directories.map((item, i) => <a href={item.url} target="_blank" rel="noreferrer" key={item.name}><span className="directory-number">0{i+1}</span><span><strong>{item.name}</strong><small>{item.type}</small></span><b>↗</b></a>)}</div>
      <div className="verification-panel"><span className="eyebrow">OUR PUBLISHING STANDARD</span><h3>No source. No listing.</h3><p>Before an opportunity can be published as active, it must have an official notice, eligibility details, application dates, current status and a recorded verification date. Missing details stay marked as unavailable, never guessed.</p></div>
    </section>
  </main><SiteFooter /></>;
}
