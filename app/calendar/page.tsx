import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { OfficialSourceStatus } from "../components/official-source-status";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Official exam calendar 2027", description: "Upcoming examination dates sourced from official UPSC and NTA calendars, with tentative status clearly identified." };

const sources = [
  { name: "UPSC examination calendar and notices", url: "https://www.upsc.gov.in/examination-calendar/" },
  { name: "National Testing Agency (JEE, NEET, CUET)", url: "https://nta.ac.in/" },
  { name: "SSC examination calendar and notices", url: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", url: "https://www.rrbcdg.gov.in/" },
  { name: "IBPS recruitment calendar and notices", url: "https://www.ibps.in/" },
  { name: "CBSE examination notices", url: "https://www.cbse.gov.in/" },
  { name: "CISCE (ICSE / ISC)", url: "https://cisce.org/" },
  { name: "UP Public Service Commission", url: "https://uppsc.up.nic.in/" },
  { name: "UP Subordinate Services Selection Commission", url: "https://upsssc.gov.in/" },
  { name: "CTET", url: "https://ctet.nic.in/" },
  { name: "Indian Air Force AFCAT", url: "https://afcat.cdac.in/" },
  { name: "Sarkari Result (private secondary discovery only)", url: "https://www.sarkariresult.com/" },
  { name: "FreeJobAlert (private secondary discovery only)", url: "https://www.freejobalert.com/" },
];

const officialCalendarItems = [
  { date: "2027-01-10", exam: "Combined Geo-Scientist (Preliminary) Examination, 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-01-31", exam: "Engineering Services (Preliminary) Examination, 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-02-27", exam: "CBI (DSP) LDCE", type: "Examination · 2 days", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-03-14", exam: "CISF AC (EXE) LDCE-2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-04-11", exam: "NDA & NA Examination (I), 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-04-11", exam: "CDS Examination (I), 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-05-23", exam: "Civil Services (Preliminary) Examination, 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-05-23", exam: "Indian Forest Service (Preliminary) Examination, 2027", type: "Examination · 1 day · through CSE Preliminary", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-06-18", exam: "Engineering Services (Main) Examination, 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-06-18", exam: "Indian Economic Service / Indian Statistical Service Examination, 2027", type: "Examination · 3 days", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-06-19", exam: "Combined Geo-Scientist (Main) Examination, 2027", type: "Examination · 2 days", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-07-04", exam: "Central Armed Police Forces (ACs) Examination, 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-07-18", exam: "Combined Medical Services Examination, 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-08-20", exam: "Civil Services (Main) Examination, 2027", type: "Examination · 5 days", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-09-19", exam: "NDA & NA Examination (II), 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-09-19", exam: "CDS Examination (II), 2027", type: "Examination · 1 day", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-11-21", exam: "Indian Forest Service (Main) Examination, 2027", type: "Examination · 7 days", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-12-18", exam: "S.O. / Steno (GD-B/GD-I) LDCE", type: "Examination · 2 days", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2026-12-23", exam: "CMAT 2027 · Revised application closing date", type: "Last date to submit online application", status: "NTA Public Notice · 20 December 2026", url: "https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf", authority: "NTA" },
  { date: "2026-12-24", exam: "CMAT 2027 · Fee transaction deadline", type: "Last date for successful fee transaction", status: "NTA Public Notice · 20 December 2026", url: "https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf", authority: "NTA" },
  { date: "2026-12-28", exam: "CMAT 2027 · Late application window closes", type: "Last date for late application with fee", status: "NTA Public Notice · 20 December 2026", url: "https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf", authority: "NTA" },
  { date: "2027-01-04", exam: "Common Entrance Examination for Army Cadet College (ACC) · January 2027", type: "Examination · 3 hours", status: "Confirmed in NTA public notice", url: "https://nta.ac.in/Download/Notice/Notice_20261106205348.pdf", authority: "NTA" },
  { date: "2027-01-10", exam: "SHRESHTA (NETS) 2027", type: "Examination · 2:00 PM to 5:00 PM", status: "Confirmed in NTA public notice", url: "https://nta.ac.in/Download/Notice/Notice_20261114192445.pdf", authority: "NTA" },
  { date: "2027-01-20", exam: "JEE (Main) 2027 · Session 1", type: "Examination window · 20–24 and 28 January", status: "Confirmed in NTA public notice", url: "https://nta.ac.in/Download/Notice/Notice_20261127124848.pdf", authority: "NTA" },
  { date: "2027-02-11", exam: "Common Management Admission Test (CMAT) 2027", type: "Examination · 3 hours", status: "Confirmed in NTA public notice", url: "https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf", authority: "NTA" },
  { date: "2027-03-02", exam: "CUET (PG) 2027", type: "Examination window begins · dates and shifts on admit card", status: "Tentative date(s) in NTA public notice", url: "https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf", authority: "NTA" },
  { date: "2027-01-11", exam: "CUET (PG) 2027 · Application closing date", type: "Last date to submit online application and fee", status: "NTA Public Notice · 21 December 2026", url: "https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf", authority: "NTA" },
  { date: "2027-01-15", exam: "CUET (PG) 2027 · Late application window closes", type: "Last date for late application with fee", status: "NTA Public Notice · 21 December 2026", url: "https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf", authority: "NTA" },
  { date: "2027-01-05", exam: "CBI (DSP) LDCE, 2027 · Application closing date", type: "Last date to submit online application · 6:00 PM", status: "UPSC Active Examination Notice", url: "https://www.upsc.gov.in/active-examinations/", authority: "UPSC" },
  { date: "2027-02-02", exam: "Civil Services / Indian Forest Service 2027 · Application closing date", type: "Last date to receive applications", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-03-02", exam: "Indian Economic Service / Indian Statistical Service 2027 · Application closing date", type: "Last date to receive applications", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-03-09", exam: "Central Armed Police Forces (ACs) 2027 · Application closing date", type: "Last date to receive applications", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-03-23", exam: "Combined Medical Services 2027 · Application closing date", type: "Last date to receive applications", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-06-01", exam: "NDA & NA / CDS Examination (II), 2027 · Application closing date", type: "Last date to receive applications", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
  { date: "2027-10-05", exam: "S.O. / Steno (GD-B/GD-I) LDCE · Application closing date", type: "Last date to receive applications", status: "UPSC Annual Calendar 2027", url: "https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf", authority: "UPSC" },
].sort((a, b) => a.date.localeCompare(b.date));

const noticeOnlyItems = [
  { exam: "SSC Constable (GD) 2027", window: "January–March 2027", status: "Tentative examination window; exact date not stated in SSC calendar", url: "https://ssc.gov.in/for-candidates/examination-calendar", authority: "SSC" },
  { exam: "SSC 2026–27 recruitment notices", window: "Check the live official calendar", status: "Advertisement and closing dates vary by examination", url: "https://ssc.gov.in/for-candidates/examination-calendar", authority: "SSC" },
  { exam: "IBPS 2026–27 recruitment cycle", window: "Check individual official notices", status: "The published CRP calendar contains 2026 dates; no 2027 date is inferred here", url: "https://www.ibps.in/", authority: "IBPS" },
  { exam: "Railway Recruitment Board examinations", window: "No common 2027 date confirmed", status: "Notice-only until an RRB notification gives dates", url: "https://www.rrbcdg.gov.in/", authority: "RRB" },
  { exam: "UPPSC / UPSSSC recruitment", window: "Check current notices", status: "Individual recruitment calendars and notices govern dates", url: "https://uppsc.up.nic.in/", authority: "UP State" },
];
export default async function CalendarPage() {
  const todayIST = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const upcomingCalendarItems = officialCalendarItems.filter((item) => item.date >= todayIST);
  const recentCalendarItems = officialCalendarItems.filter((item) => item.date < todayIST);
  // The public calendar must remain useful even if the optional editorial
  // feed is temporarily unavailable. Static, source-linked dates render first.
  type PublishedExamEvent = {
    id: string; title: string; exam_name: string; event_type: string;
    event_date: string | null; date_status: string | null;
    official_notice_url: string | null; publication_date: string | null;
    verified_at: string | null; sources: { name: string } | { name: string }[] | null;
  };
  let events: PublishedExamEvent[] = [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("exam_events")
      .select("id,title,exam_name,event_type,event_date,date_status,official_notice_url,publication_date,verified_at,sources(name)")
      .eq("status", "published")
      .order("event_date", { ascending: true })
      .limit(100);
    if (!error && data) events = data as PublishedExamEvent[];
  } catch {
    // Do not let an unavailable database blank the public exam calendar.
  }

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / CALENDAR</span><h1>Dates from<br /><em>the source.</em></h1><p className="page-lead">Verified UPSC 2027 annual-calendar dates and individual NTA 2027 public-notice dates, plus current UPSC application deadlines, are shown below. Other authorities remain in the notice-only tracker until a specific official schedule is verified. Tentative dates are labelled; always check the latest notice.</p><div className="calendar-summary calendar-summary-hero"><span className="eyebrow">2027 OFFICIAL EXAMINATION CALENDAR</span><strong>{upcomingCalendarItems.length} upcoming dates and application deadlines</strong><small>Last source review: 23 December 2026 · Sources: UPSC Annual Calendar 2027, UPSC examination notifications and NTA public notices</small></div></section>
    <section className="content-section page-wrap">
      <div className="exam-calendar-list">{upcomingCalendarItems.map((item) => <article className="exam-calendar-card" key={item.authority + item.exam}>
        <div className="exam-calendar-date"><span>{new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit" })}</span><small>{new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</small></div>
        <div><span className="exam-calendar-source">{item.authority} · {item.status}</span><h2 className="exam-calendar-title">{item.exam}</h2><p className="exam-calendar-detail">{item.type}</p><a className="exam-calendar-link" href={item.url} target="_blank" rel="noreferrer">Check latest official notice ↗</a></div>
      </article>)}</div>
      {recentCalendarItems.length > 0 && <section className="admin-calendar-section">
        <div className="section-intro compact"><div><span className="eyebrow">RECENTLY PASSED DATES</span><h2>Deadlines already<br /><em>passed.</em></h2></div><p>These historical dates remain visible for reference. Check the authority for extensions, revised notices or any reopened application window.</p></div>
        <div className="exam-calendar-list">{recentCalendarItems.map((item) => <article className="exam-calendar-card" key={item.authority + item.exam}>
          <div className="exam-calendar-date"><span>{new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit" })}</span><small>{new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</small></div>
          <div><span className="exam-calendar-source">{item.authority} · DEADLINE PASSED</span><h2 className="exam-calendar-title">{item.exam}</h2><p className="exam-calendar-detail">{item.type}</p><a className="exam-calendar-link" href={item.url} target="_blank" rel="noreferrer">Check official notice for revisions ↗</a></div>
        </article>)}</div>
      </section>}
      <section className="admin-calendar-section">
        <div className="section-intro compact"><div><span className="eyebrow">NOTICE-ONLY TRACKER</span><h2>Dates not <em>confirmed yet.</em></h2></div><p>These are important exam authorities and recruitment windows. No exact date is invented where the authority has not published one.</p></div>
        <div className="exam-calendar-list">{noticeOnlyItems.map((item) => <article className="exam-calendar-card" key={item.authority + item.exam}><div className="exam-calendar-date"><span>—</span><small>Notice only</small></div><div><span className="exam-calendar-source">{item.authority} · NOT A CONFIRMED DATE</span><h2 className="exam-calendar-title">{item.exam}</h2><p>{item.window}</p><p>{item.status}</p><a className="exam-calendar-link" href={item.url} target="_blank" rel="noreferrer">Check official updates ↗</a></div></article>)}</div>
      </section>
      <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">EDITORIALLY VERIFIED NOTICES</span><h2>Additional <em>updates.</em></h2></div><p>These records have been separately reviewed and published by the platform’s editorial process.</p></div>
        {(events ?? []).length > 0 ? <div className="exam-calendar-list">{(events ?? []).map((event) => {
          const source = Array.isArray(event.sources) ? event.sources[0] : event.sources;
          return <article className="exam-calendar-card" key={event.id}><div className="exam-calendar-date"><span>{event.event_date ? new Date(event.event_date + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit" }) : "—"}</span><small>{event.event_date ? new Date(event.event_date + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "Date not stated"}</small></div><div><span className="exam-calendar-source">{source?.name ?? "Official authority"} · {(event.date_status ?? "date_status_unavailable").replaceAll("_", " ")}</span><h2 className="exam-calendar-title">{event.title}</h2><p className="exam-calendar-detail">{event.exam_name} · {event.event_type}</p><p className="exam-calendar-detail">Notice published: {event.publication_date ?? "Not stated"} · Verified: {event.verified_at ? new Date(event.verified_at).toLocaleDateString("en-IN") : "Review pending"}</p><a className="exam-calendar-link" href={event.official_notice_url ?? "#"} target="_blank" rel="noreferrer">Open original notice ↗</a></div></article>;
        })}</div> : <p className="empty-state">No additional editorially verified exam notices have been published yet. Official dates and application deadlines remain listed above.</p>}
      </section>
      <div className="section-intro compact calendar-source-intro"><div><span className="eyebrow">OFFICIAL AUTHORITIES</span><h2>Check the<br /><em>latest notice.</em></h2></div><p>Only dates supported by the UPSC Annual Calendar or an individual NTA public notice are shown above. Other authorities remain notice-only until an official schedule is verified. Secondary sites are discovery-only, never final proof.</p></div>
      <div className="opportunity-directory">{sources.map((item, index) => <a href={item.url} target="_blank" rel="noreferrer" key={item.name}><span className="directory-number">0{index + 1}</span><span><strong>{item.name}</strong><small>Official authority website / secondary discovery where labelled</small></span><b>↗</b></a>)}</div>
      <OfficialSourceStatus />
      <section className="question-source-directory"><div className="question-source-heading"><span className="eyebrow">BEYOND THE EXAM DATE</span><h3>Admit cards. <em>Answer keys. Results.</em></h3><p>Use these discovery portals to find exam-stage updates, then open the issuing authority’s website for the final notice, candidate login, PDF or result.</p></div><div className="question-source-grid"><article className="question-source-card"><div><span className="question-source-index">01</span><span className="question-source-tag">Private discovery</span></div><h4>Sarkari Result</h4><strong>Jobs · admit cards · results · answer keys · syllabus</strong><p>Independent information portal. Not a government website.</p><a href="https://www.sarkariresult.com/" target="_blank" rel="noreferrer">Browse Sarkari Result ↗</a></article><article className="question-source-card"><div><span className="question-source-index">02</span><span className="question-source-tag">Private discovery</span></div><h4>FreeJobAlert</h4><strong>Recruitment · hall tickets · answer keys · results</strong><p>Secondary discovery and cross-checking of exam updates.</p><a href="https://www.freejobalert.com/" target="_blank" rel="noreferrer">Browse FreeJobAlert ↗</a></article><article className="question-source-card"><div><span className="question-source-index">03</span><span className="question-source-tag is-official">Official authority</span></div><h4>UPSC</h4><strong>e-Admit cards · results · answer keys · notices</strong><p>Use the commission’s own examination and recruitment pages.</p><a href="https://upsc.gov.in/" target="_blank" rel="noreferrer">Open UPSC ↗</a></article><article className="question-source-card"><div><span className="question-source-index">04</span><span className="question-source-tag is-official">Official authority</span></div><h4>SSC</h4><strong>Admit cards · answer keys · response sheets · results</strong><p>Regional admit-card portals and official notices are authoritative.</p><a href="https://ssc.gov.in/" target="_blank" rel="noreferrer">Open SSC ↗</a></article></div><p className="question-source-note">Security: never enter your registration number, date of birth, password, OTP or payment details on R-Alpha Education or a third-party listing page. Open the official examination authority’s candidate portal for downloads and applications. R-Alpha Education does not host or modify admit cards.</p></section>
      <p className="roadmap-footnote">UPSC&apos;s annual programme and NTA&apos;s tentative dates may be revised. This page is a discovery aid, not an application confirmation. Check each linked notice and subsequent corrigenda.</p>
    </section>
  </main><SiteFooter /></>;
}
