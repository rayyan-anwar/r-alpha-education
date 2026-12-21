import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Official exam calendar 2027", description: "Upcoming examination dates sourced from official UPSC and NTA calendars, with tentative status clearly identified." };

const sources = [
  { name: "UPSC examination calendar and notices", url: "https://www.upsc.gov.in/examination-calendar/" },
  { name: "National Testing Agency (JEE, NEET, CUET)", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf" },
  { name: "SSC examination calendar and notices", url: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", url: "https://www.rrbcdg.gov.in/" },
  { name: "IBPS recruitment calendar and notices", url: "https://www.ibps.in/" },
  { name: "CBSE examination notices", url: "https://www.cbse.gov.in/" },
  { name: "CISCE (ICSE / ISC)", url: "https://cisce.org/" },
  { name: "UP Public Service Commission", url: "https://uppsc.up.nic.in/" },
  { name: "UP Subordinate Services Selection Commission", url: "https://upsssc.gov.in/" },
  { name: "CTET", url: "https://ctet.nic.in/" },
  { name: "Indian Air Force AFCAT", url: "https://afcat.cdac.in/" },
  { name: "Sarkari Result (secondary discovery only)", url: "https://www.sarkariresult.com/" },
];

const officialCalendarItems = [
  { date: "2027-01-10", exam: "UPSC Combined Geo-Scientist (Preliminary)", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-01-13", exam: "Civil Services / Indian Forest Service 2027 notification", type: "Notification", status: "Confirmed on UPSC forthcoming examinations page", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-01-31", exam: "UPSC Engineering Services (Preliminary)", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-02-10", exam: "Indian Economic Service / Indian Statistical Service 2027 notification", type: "Notification", status: "Confirmed on UPSC forthcoming examinations page", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-02-27", exam: "CBI (DSP) LDCE", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-04-11", exam: "NDA & NA Examination (I), 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-04-11", exam: "CDS Examination (I), 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-05-23", exam: "Civil Services (Preliminary) Examination, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-05-23", exam: "Indian Forest Service (Preliminary), 2027", type: "Examination", status: "Through Civil Services Preliminary", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-06-18", exam: "Engineering Services (Main) Examination, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-06-18", exam: "Indian Economic Service / Indian Statistical Service, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-06-19", exam: "Combined Geo-Scientist (Main) Examination, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-07-04", exam: "Central Armed Police Forces (ACs) Examination, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-07-18", exam: "Combined Medical Services Examination, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-08-20", exam: "Civil Services (Main) Examination, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-09-19", exam: "NDA & NA Examination (II), 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-09-19", exam: "CDS Examination (II), 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-11-21", exam: "Indian Forest Service (Main) Examination, 2027", type: "Examination", status: "Scheduled in UPSC annual calendar", url: "https://www.upsc.gov.in/examination-calendar/", authority: "UPSC" },
  { date: "2027-01-04", exam: "Army Cadets College", type: "Examination", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-01-10", exam: "SHRESHTA (NETS)", type: "Examination", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-01-10", exam: "NIFT Entrance Examination", type: "Examination", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-01-31", exam: "All India Sainik Schools Entrance Examination", type: "Examination", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-01-22", exam: "JEE (Main) Session 1", type: "Examination window · 22–24 and 28–30 Jan", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-02-07", exam: "Common Management Admission Test (CMAT)", type: "Examination", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-02-26", exam: "NITTT · Part 1", type: "Examination window · 26–27 Feb", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-03-01", exam: "CUET (PG)", type: "Examination window · March 1–5, 8, 12–20 and 24–25", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
  { date: "2027-03-05", exam: "NITTT · Part 2", type: "Examination dates · 5 and 7 Mar", status: "Tentative · NTA proposed calendar", url: "https://www.nta.gov.in/cms/uploads/Notice_20260916195948_08d9787b51.pdf", authority: "NTA" },
].sort((a, b) => a.date.localeCompare(b.date));

const noticeOnlyItems = [
  { exam: "SSC Constable (GD) 2027", window: "January–March 2027", status: "Tentative examination window; exact date not stated in SSC calendar", url: "https://ssc.gov.in/for-candidates/examination-calendar", authority: "SSC" },
  { exam: "SSC 2026–27 recruitment notices", window: "Check the live official calendar", status: "Advertisement and closing dates vary by examination", url: "https://ssc.gov.in/for-candidates/examination-calendar", authority: "SSC" },
  { exam: "IBPS 2026–27 recruitment cycle", window: "Check individual official notices", status: "The published CRP calendar contains 2026 dates; no 2027 date is inferred here", url: "https://www.ibps.in/", authority: "IBPS" },
  { exam: "Railway Recruitment Board examinations", window: "No common 2027 date confirmed", status: "Notice-only until an RRB notification gives dates", url: "https://www.rrbcdg.gov.in/", authority: "RRB" },
  { exam: "UPPSC / UPSSSC recruitment", window: "Check current notices", status: "Individual recruitment calendars and notices govern dates", url: "https://uppsc.up.nic.in/", authority: "UP State" },
];
function displayDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: events } = await supabase.from("exam_events")
    .select("id,title,exam_name,event_type,event_date,date_status,official_notice_url,publication_date,verified_at,sources(name)")
    .eq("status", "published")
    .order("event_date", { ascending: true })
    .limit(100);

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / CALENDAR</span><h1>Dates from<br /><em>the source.</em></h1><p className="page-lead">Upcoming 2027 dates are listed from published UPSC and NTA calendars. UPSC annual programme dates may be altered; NTA dates are explicitly tentative. Always open the issuing authority’s latest notice before applying or travelling.</p></section>
    <section className="content-section page-wrap">
      <div className="calendar-summary"><span className="eyebrow">2027 OFFICIAL CALENDAR SNAPSHOT</span><strong>{officialCalendarItems.length} scheduled entries</strong><small>Sources reviewed: 21 December 2026 · UPSC annual calendar and NTA public notice</small></div>
      <div className="calendar-events">{officialCalendarItems.map((item) => <article className="calendar-event" key={item.authority + item.exam}>
        <div className="calendar-event-date"><span>{new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit" })}</span><small>{new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</small></div>
        <div><span className="eyebrow">{item.authority} · {item.status}</span><h2>{item.exam}</h2><p>{item.type}</p><a className="underlined-link" href={item.url} target="_blank" rel="noreferrer">Check latest official notice ↗</a></div>
      </article>)}</div>
      <section className="admin-calendar-section">
        <div className="section-intro compact"><div><span className="eyebrow">NOTICE-ONLY TRACKER</span><h2>Dates not <em>confirmed yet.</em></h2></div><p>These are important exam authorities and recruitment windows. No exact date is invented where the authority has not published one.</p></div>
        <div className="calendar-events">{noticeOnlyItems.map((item) => <article className="calendar-event" key={item.authority + item.exam}><div className="calendar-event-date"><span>—</span><small>Notice only</small></div><div><span className="eyebrow">{item.authority} · NOT A CONFIRMED DATE</span><h2>{item.exam}</h2><p>{item.window}</p><p>{item.status}</p><a className="underlined-link" href={item.url} target="_blank" rel="noreferrer">Check official updates ↗</a></div></article>)}</div>
      </section>
      {(events ?? []).length > 0 && <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">EDITORIALLY VERIFIED NOTICES</span><h2>Additional <em>updates.</em></h2></div><p>These records have been separately reviewed and published by the platform’s editorial process.</p></div>
        <div className="calendar-events">{(events ?? []).map((event) => {
          const source = Array.isArray(event.sources) ? event.sources[0] : event.sources;
          return <article className="calendar-event" key={event.id}><div className="calendar-event-date"><span>{event.event_date ? new Date(event.event_date + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit" }) : "—"}</span><small>{event.event_date ? new Date(event.event_date + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "Date not stated"}</small></div><div><span className="eyebrow">{source?.name ?? "Official authority"} · {event.date_status.replace("_", " ")}</span><h2>{event.title}</h2><p>{event.exam_name} · {event.event_type}</p><p className="calendar-event-meta">Notice published: {event.publication_date ?? "Not stated"} · Verified: {event.verified_at ? new Date(event.verified_at).toLocaleDateString("en-IN") : "Review pending"}</p><a className="underlined-link" href={event.official_notice_url} target="_blank" rel="noreferrer">Open original notice ↗</a></div></article>;
        })}</div>
      </section>}
      <div className="section-intro compact calendar-source-intro"><div><span className="eyebrow">OFFICIAL AUTHORITIES</span><h2>Check the<br /><em>latest notice.</em></h2></div><p>Only authorities with a published date are shown above. SSC, IBPS, Railway and state commission entries remain linked below until their relevant 2027 dates are confirmed from official notices. Sarkari Result is discovery-only, never final proof.</p></div>
      <div className="opportunity-directory">{sources.map((item, index) => <a href={item.url} target="_blank" rel="noreferrer" key={item.name}><span className="directory-number">0{index + 1}</span><span><strong>{item.name}</strong><small>Official authority website / secondary discovery where labelled</small></span><b>↗</b></a>)}</div>
      <p className="roadmap-footnote">Calendar snapshot reviewed on 21 December 2026. Dates are not an application confirmation. Check the linked authority for corrigenda, revised schedules, eligibility and deadlines. NTA entries are tentative.</p>
    </section>
  </main><SiteFooter /></>;
}
