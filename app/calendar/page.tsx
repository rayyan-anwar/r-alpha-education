import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Official exam calendar", description: "Check official examination calendars and notices from their issuing authorities." };
const sources = [
  { name: "UPSC examination calendar and notices", url: "https://www.upsc.gov.in/" },
  { name: "SSC examination calendar and notices", url: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", url: "https://www.rrbcdg.gov.in/" },
  { name: "IBPS recruitment calendar and notices", url: "https://www.ibps.in/" },
  { name: "National Testing Agency (JEE, NEET, CUET)", url: "https://nta.ac.in/" },
  { name: "CBSE examination notices", url: "https://www.cbse.gov.in/" },
  { name: "CISCE (ICSE / ISC)", url: "https://cisce.org/" },
  { name: "UP Public Service Commission", url: "https://uppsc.up.nic.in/" },
  { name: "UP Subordinate Services Selection Commission", url: "https://upsssc.gov.in/" },
  { name: "CTET", url: "https://ctet.nic.in/" },
  { name: "Indian Air Force AFCAT", url: "https://afcat.cdac.in/" },
  { name: "Sarkari Result (secondary discovery only)", url: "https://www.sarkariresult.com/" },
];

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: events } = await supabase.from("exam_events")
    .select("id,title,exam_name,event_type,event_date,date_status,official_notice_url,publication_date,verified_at,sources(name)")
    .eq("status", "published")
    .order("event_date", { ascending: true })
    .limit(100);

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / CALENDAR</span><h1>Dates from<br /><em>the source.</em></h1><p className="page-lead">Use the issuing authority’s own calendar and notices for confirmed dates. The directory covers national recruitment, defence, banking, railways, boards, entrance tests and Uttar Pradesh state recruitment. Aggregator websites can help discover a notice, but the official authority remains the source of truth.</p></section>
    <section className="content-section page-wrap">
      {(events ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">VERIFICATION FIRST</span><h2>No dates published<br /><em>without a notice.</em></h2><p>There are no independently verified exam dates in this calendar yet. We will publish a date only after checking the official notice, its publication date and whether the schedule is confirmed or tentative.</p></div> :
        <div className="calendar-events">{(events ?? []).map((event) => {
          const source = Array.isArray(event.sources) ? event.sources[0] : event.sources;
          return <article className="calendar-event" key={event.id}>
            <div className="calendar-event-date"><span>{event.event_date ? new Date(event.event_date + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit" }) : "—"}</span><small>{event.event_date ? new Date(event.event_date + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "Date not stated"}</small></div>
            <div><span className="eyebrow">{source?.name ?? "Official authority"} · {event.date_status.replace("_"," ")}</span><h2>{event.title}</h2><p>{event.exam_name} · {event.event_type}</p><p className="calendar-event-meta">Notice published: {event.publication_date ?? "Not stated"} · Verified: {event.verified_at ? new Date(event.verified_at).toLocaleDateString("en-IN") : "Review pending"}</p><a className="underlined-link" href={event.official_notice_url} target="_blank" rel="noreferrer">Open original notice ↗</a></div>
          </article>;
        })}</div>
      }
      <div className="section-intro compact calendar-source-intro"><div><span className="eyebrow">OFFICIAL AUTHORITIES</span><h2>Check the<br /><em>latest notice.</em></h2></div><p>Dates are added to the calendar only after editorial verification of the original notice. Sarkari Result is included only as a secondary discovery directory, never as final proof of a deadline or exam date.</p></div>
      <div className="opportunity-directory">{sources.map((item, index) => <a href={item.url} target="_blank" rel="noreferrer" key={item.name}><span className="directory-number">0{index + 1}</span><span><strong>{item.name}</strong><small>Official authority website</small></span><b>↗</b></a>)}</div>
    </section>
  </main><SiteFooter /></>;
}
