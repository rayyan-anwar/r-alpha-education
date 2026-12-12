import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

export const metadata = { title: "Official exam calendar", description: "Check official examination calendars and notices from their issuing authorities." };
const sources = [
  { name: "UPSC examination calendar and notices", url: "https://www.upsc.gov.in/" },
  { name: "SSC examination calendar and notices", url: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", url: "https://www.rrbcdg.gov.in/" },
  { name: "IBPS recruitment calendar and notices", url: "https://www.ibps.in/" },
];

export default function CalendarPage() {
  return <><SiteHeader /><main>
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / CALENDAR</span><h1>Dates from<br /><em>the source.</em></h1><p className="page-lead">Use the issuing authority’s own calendar and notices for confirmed dates. Tentative schedules must never be mistaken for final dates.</p></section>
    <section className="content-section page-wrap"><div className="calendar-empty"><span className="eyebrow">VERIFICATION FIRST</span><h2>No dates published<br /><em>without a notice.</em></h2><p>There are no independently verified exam dates in this calendar yet. We will publish a date only after checking the official notice, its publication date and whether the schedule is confirmed or tentative.</p></div>
      <div className="section-intro compact calendar-source-intro"><div><span className="eyebrow">OFFICIAL AUTHORITIES</span><h2>Check the<br /><em>latest notice.</em></h2></div><p>These are source directories, not a claim that an exam date or application window is currently open.</p></div>
      <div className="opportunity-directory">{sources.map((item, index) => <a href={item.url} target="_blank" rel="noreferrer" key={item.name}><span className="directory-number">0{index + 1}</span><span><strong>{item.name}</strong><small>Official authority website</small></span><b>↗</b></a>)}</div>
    </section>
  </main><SiteFooter /></>;
}
