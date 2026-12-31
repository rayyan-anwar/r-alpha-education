import Link from "next/link";
import { SiteHeader } from "./components/site-header";
import { SiteFooter } from "./components/site-footer";
import { InfinityMark } from "./components/infinity-mark";
import { LiquidGlass } from "@/components/ui/liquid-glass";
import { EducationSearch } from "./components/education-search";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function noticeCategory(title: string) {
  const clean = title.replace(/sarkari\s*result/gi, " ").replace(/sarkariresult/gi, " ");
  if (/admit.?card|hall.?ticket|call.?letter|e-admit/i.test(clean)) return "Admit card";
  if (/answer.?key|response.?sheet|objection|challenge/i.test(clean)) return "Answer key";
  if (/exam.?city|city.?intimation/i.test(clean)) return "Exam city";
  if (/(^|[^a-z])result([^a-z]|$)|score.?card|merit.?list|selection.?list/i.test(clean)) return "Result";
  if (/scholarship|fellowship|stipend/i.test(clean)) return "Scholarship";
  if (/admission|counselling|counseling|seat.?allotment|entrance/i.test(clean)) return "Admission";
  if (/exam.?calendar|exam.?date|timetable|time.?table|schedule|postpon/i.test(clean)) return "Exam schedule";
  if (/recruitment|vacan|apply.?online|application|online.?form|walk.?in|walkin/i.test(clean)) return "Recruitment";
  return "Other notice";
}

function isOfficialIssuer(sourceName: string | null) {
  const source = (sourceName ?? "").trim();
  return /^(?:union public service commission|upsc|staff selection commission|ssc|national testing agency|nta|institute of banking personnel selection|ibps|railway recruitment boards?|rrb|national career service|national scholarship portal|ugc|aicte|ctet|cbse)(?:\s+(?:official|notice|rss|api|feed|calendar|source|board|website|examination))*$/i.test(source);
}

const pathways = [
  { n: "01", title: "Learn", desc: "Find courses, classes and study material in one place.", href: "/learn", action: "Start learning" },
  { n: "02", title: "Practice", desc: "Try questions, revise topics and check your answers.", href: "/practice", action: "Start practicing" },
  { n: "03", title: "Free study tools", desc: "Use a focus timer, unit converter, flashcards and writing helpers.", href: "/tools", action: "Open free tools" },
  { n: "03", title: "Exams", desc: "Find exam notices, admit cards, results and important dates.", href: "/exam-updates", action: "Find exam updates" },
  { n: "04", title: "Opportunities", desc: "Explore jobs, admissions and scholarships with original sources.", href: "/opportunities", action: "Explore opportunities" },
];
const sources = [
  ["UPSC", "https://www.upsc.gov.in/"], ["Staff Selection Commission", "https://ssc.gov.in/"],
  ["Railway Recruitment Boards", "https://www.rrbcdg.gov.in/"], ["IBPS", "https://www.ibps.in/"],
  ["National Career Service", "https://www.ncs.gov.in/"], ["National Scholarship Portal", "https://scholarships.gov.in/"],
];

const dailyNotes = [
  "Choose one difficult concept today. Learn it, explain it in your own words, then solve one question without looking at the answer.",
  "Study from the original source whenever possible. A clear citation is more useful than a copied summary.",
  "After watching a lesson, close the video and write down the three ideas you can recall. Retrieval strengthens learning.",
  "Keep today's target small and measurable. Twenty focused minutes are better than an hour of distracted scrolling.",
  "Compare two explanations of the same topic, then identify the idea both sources agree on.",
  "Before acting on an exam or scholarship notice, verify its deadline and eligibility on the issuing authority's website.",
  "Review yesterday's notes before starting a new chapter. A short revision habit prevents knowledge from fading.",
];

export default async function Home() {
  let notices: Array<{ id: string; title: string; category: string | null; source_name: string | null; original_url: string | null; published_at: string | null }> = [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("collected_notices")
      .select("id,title,category,source_name,original_url,published_at")
      .eq("status", "active").order("published_at", { ascending: false, nullsFirst: false }).limit(3);
    if (!error && data) notices = data;
    if (error) console.error("Homepage notice feed unavailable:", error.message);
  } catch (error) {
    console.error("Homepage notice feed unavailable:", error instanceof Error ? error.message : "unknown error");
  }
  const now = new Date();
  const todayLabel = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", weekday: "long" }).format(now);
  const indiaDay = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", day: "numeric" }).format(now));
  const dailyNote = dailyNotes[(indiaDay - 1) % dailyNotes.length];
  return <><SiteHeader /><main id="main-content">
    <section className="home-hero page-wrap overview-motion is-revealed">
      <div className="hero-kicker"><span className="kicker-rule" /> WELCOME TO R-ALPHA <InfinityMark className="infinity-mark--hero" /></div>
      <div className="hero-grid"><div>
        <h1>What would you like<br /><em>to do today?</em></h1>
        <p className="hero-intro">New to R-Alpha Education? Start with one of the four options below. You can explore public learning resources without creating an account.</p>
        <div className="hero-actions"><a className="button button-dark" href="/learn">Start learning <span>↗</span></a><a className="underlined-link" href="/login?mode=signup">Create a free account ↗</a></div>
      </div><LiquidGlass className="home-hero-glass" radius={22} scale={26} aberration={3} bevelDepth={10} frost={0.62} tint={0.12}><aside className="hero-aside"><span className="aside-label">NEW HERE?</span><p>Pick one goal. You can explore first and create an account only when you need to save your progress.</p><div className="education-motion-visual" aria-hidden="true"><span className="education-open-book"><svg viewBox="0 0 80 54" focusable="false"><path d="M40 13C29 5 17 5 7 9v34c12-4 23-3 33 5 10-8 21-9 33-5V9C63 5 51 5 40 13Z"/><path d="M40 13v35M14 17c8-2 15-1 21 3M66 17c-8-2-15-1-21 3"/></svg></span><span className="education-orbit-node node-a">Aa</span><span className="education-orbit-node node-b">∑</span><span className="education-orbit-node node-c">✦</span></div><div className="aside-bottom"><span>START SIMPLE</span><span>NO ACCOUNT NEEDED TO EXPLORE</span></div></aside></LiquidGlass></div>
      <div className="hero-foot"><span>LEARN. PREPARE. APPLY. GROW.</span><span>INDIA · STUDENT FIRST</span></div><div className="overview-motion-note" aria-hidden="true"><span>LEARN</span><i /><span>PRACTISE</span><i /><span>PROGRESS</span></div>
    </section>
    <section className="content-section page-wrap"><EducationSearch /></section>
    <aside className="daily-learning-note page-wrap" aria-label="Daily learning reminder">
      <div><span className="eyebrow">DAILY LEARNING NOTE</span><strong>{todayLabel}</strong></div>
      <p>{dailyNote}</p>
      <Link href="/practice" className="daily-learning-action">Put it into practice <span>↗</span></Link>
    </aside>
    <section className="home-notification-feed page-wrap" aria-labelledby="home-notification-title">
      <div className="home-notification-heading"><div><span className="eyebrow">LATEST UPDATES</span><h2 id="home-notification-title">Notices that <em>matter.</em></h2></div><Link href="/exam-updates" className="underlined-link">View all updates ↗</Link></div>
      {notices.length > 0 ? <div className="home-notification-list">{notices.map((notice) => <article className="home-notification-item" key={notice.id}>
        <div><span className="home-notification-category">{noticeCategory(notice.title)} · {isOfficialIssuer(notice.source_name) ? "Official issuer" : "Third-party lead"}</span><h3>{notice.title}</h3><p>{notice.source_name || "Source not identified"}{notice.published_at ? " · " + new Date(notice.published_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" }) : ""}{!isOfficialIssuer(notice.source_name) ? " · Discovery only. Verify details with the issuing authority." : ""}</p></div>
        {notice.original_url && <a href={notice.original_url} target="_blank" rel="noopener noreferrer" aria-label={"Open source link: " + notice.title}>{isOfficialIssuer(notice.source_name) ? "Open official notice ↗" : "Open discovery result ↗"}</a>}
      </article>)}</div> : <p className="home-notification-empty">No new notices are available right now. Check the updates page for the latest published information.</p>}
    </section>

    <section className="pathway-section page-wrap"><div className="section-intro"><div><span className="eyebrow">START HERE</span><h2>Choose what you<br /><em>need today.</em></h2></div><p>You do not need to understand every feature. Choose one task and R-Alpha will take you to the right place.</p></div>
      <div className="starter-grid">{pathways.map((item) => <a className="starter-card" href={item.href} key={item.n}><span className="starter-number">{item.n}</span><span className="pathway-title">{item.title}</span><span className="pathway-description">{item.desc}</span><span className="starter-action">{item.action} <b>↗</b></span></a>)}</div>
      <p className="starter-help">Not sure where to begin? <a href="/learn">Start with Learn</a>. You can come back here anytime.</p>
    </section>
    <section className="principle-band"><div className="page-wrap principle-inner"><span className="eyebrow">A PRINCIPLE, NOT A PROMOTION</span><h2>Good education should<br /><em>open doors, not close them.</em></h2><p>Core discovery and essential student information will remain free to access. Optional paid services must add value, never hide the basics.</p></div></section>
    <section className="source-preview page-wrap"><div className="source-copy"><span className="eyebrow">CHECK THE ORIGINAL NOTICE</span><h2>Information you<br /><em>can trace.</em></h2><p>We will not invent vacancies, deadlines or eligibility rules. Opportunity pages must identify their official source and when the information was last checked.</p><a className="underlined-link" href="/opportunities">Our verification standards <span>↗</span></a></div>
      <div className="source-directory"><div className="directory-heading"><span>OFFICIAL DIRECTORIES</span><span>OPEN ↗</span></div>{sources.map(([name, url]) => <a href={url} target="_blank" rel="noreferrer" key={name}><span>{name}</span><b>↗</b></a>)}<p>These are official source directories, not a claim that a particular vacancy or scheme is currently open.</p></div>
    </section>
  </main><SiteFooter /></>;
}
