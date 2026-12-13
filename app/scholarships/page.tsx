import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

export const metadata = { title: "Scholarships and admissions | R-Alpha Education", description: "Reach official scholarship and admissions information." };

export default function ScholarshipsPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">04 / STUDENT SUPPORT</span><h1>Find support<br /><em>for what’s next.</em></h1><p className="page-lead">Scholarships, fellowships, entrance examinations and admissions information, with the official application source kept in view.</p></section>
    <section className="content-section page-wrap"><div className="section-intro compact"><div><span className="eyebrow">START WITH OFFICIAL PORTALS</span><h2>Support worth<br /><em>knowing about.</em></h2></div><p>Eligibility and application windows can change. Confirm the current rules on the relevant government or institution portal before applying.</p></div>
      <div className="opportunity-directory"><a href="https://scholarships.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">01</span><span><strong>National Scholarship Portal</strong><small>Central and participating scholarship schemes</small></span><b>↗</b></a><a href="https://www.education.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">02</span><span><strong>Ministry of Education</strong><small>Education policy, institutions and official announcements</small></span><b>↗</b></a></div>
      <div className="status-note"><strong>Important</strong><p>This page currently links to official information sources. It does not yet provide a searchable scheme catalogue or personalised eligibility assessment.</p></div>
    </section>
  </main><SiteFooter /></>;
}
