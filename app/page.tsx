import Link from "next/link";
import { SiteHeader } from "./components/site-header";
import { SiteFooter } from "./components/site-footer";
import { InfinityMark } from "./components/infinity-mark";
import { LiquidGlass } from "@/components/ui/liquid-glass";

const pathways = [
  { n: "01", title: "Learn", desc: "Find structured learning, subject guidance and teachers who make difficult ideas easier to understand.", href: "/learn", action: "Explore learning" },
  { n: "02", title: "Prepare", desc: "Build an exam routine with syllabus-led practice, revision and mock assessments.", href: "/exams", action: "Explore exams" },
  { n: "03", title: "Apply", desc: "Understand opportunities, eligibility and application steps from the original source.", href: "/opportunities", action: "Find opportunities" },
  { n: "04", title: "Grow", desc: "Explore scholarships, admissions and the next step in your education or career.", href: "/scholarships", action: "Explore support" },
  { n: "05", title: "Explore", desc: "Search learning videos, books and open research together, with links to their original sources.", href: "/library", action: "Open student library" },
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

export default function Home() {
  const now = new Date();
  const todayLabel = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", weekday: "long" }).format(now);
  const indiaDay = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", day: "numeric" }).format(now));
  const dailyNote = dailyNotes[(indiaDay - 1) % dailyNotes.length];
  return <><SiteHeader /><main id="main-content">
    <section className="home-hero page-wrap overview-motion is-revealed">
      <div className="hero-kicker"><span className="kicker-rule" /> A clearer way forward <InfinityMark className="infinity-mark--hero" /></div>
      <div className="hero-grid"><div>
        <h1>Make your next<br /><em>move count.</em></h1>
        <p className="hero-intro">A student-first place to explore learning resources, prepare for exams and follow education and career opportunities back to their original sources.</p>
        <div className="hero-actions"><a className="button button-dark" href="/learn">Start exploring <span>↗</span></a><a className="underlined-link" href="/library">Explore the student library ↗</a></div>
      </div><LiquidGlass className="home-hero-glass" radius={22} scale={26} aberration={3} bevelDepth={10} frost={0.62} tint={0.12}><aside className="hero-aside"><span className="aside-label">OUR PROMISE</span><p>Useful information should be easy to find. The original source should always be one click away.</p><div className="education-motion-visual" aria-hidden="true"><span className="education-open-book"><svg viewBox="0 0 80 54" focusable="false"><path d="M40 13C29 5 17 5 7 9v34c12-4 23-3 33 5 10-8 21-9 33-5V9C63 5 51 5 40 13Z"/><path d="M40 13v35M14 17c8-2 15-1 21 3M66 17c-8-2-15-1-21 3"/></svg></span><span className="education-orbit-node node-a">Aa</span><span className="education-orbit-node node-b">∑</span><span className="education-orbit-node node-c">✦</span></div><div className="aside-bottom"><span>01</span><span>LEARN WITH PURPOSE</span></div></aside></LiquidGlass></div>
      <div className="hero-foot"><span>LEARN. PREPARE. APPLY. GROW.</span><span>INDIA · STUDENT FIRST</span></div><div className="overview-motion-note" aria-hidden="true"><span>LEARN</span><i /><span>PRACTISE</span><i /><span>PROGRESS</span></div>
    </section>
    <aside className="daily-learning-note page-wrap" aria-label="Daily learning reminder">
      <div><span className="eyebrow">DAILY LEARNING NOTE</span><strong>{todayLabel}</strong></div>
      <p>{dailyNote}</p>
      <Link href="/practice" className="daily-learning-action">Put it into practice <span>↗</span></Link>
    </aside>

    <section className="pathway-section page-wrap"><div className="section-intro"><div><span className="eyebrow">THE STUDENT JOURNEY</span><h2>One step at a time.<br /><em>All the way forward.</em></h2></div><p>From choosing what to study to finding where it can take you, bring the important steps together.</p></div>
      <div className="pathway-list">{pathways.map((item) => <a className="pathway-row" href={item.href} key={item.n}><span className="pathway-number">{item.n}</span><span className="pathway-title">{item.title}</span><span className="pathway-description">{item.desc}</span><span className="pathway-arrow" aria-label={item.action}>↗</span></a>)}</div>
    </section>
    <section className="principle-band"><div className="page-wrap principle-inner"><span className="eyebrow">A PRINCIPLE, NOT A PROMOTION</span><h2>Good education should<br /><em>open doors, not close them.</em></h2><p>Core discovery and essential student information will remain free to access. Optional paid services must add value, never hide the basics.</p></div></section>
    <section className="source-preview page-wrap"><div className="source-copy"><span className="eyebrow">CHECK THE ORIGINAL NOTICE</span><h2>Information you<br /><em>can trace.</em></h2><p>We will not invent vacancies, deadlines or eligibility rules. Opportunity pages must identify their official source and when the information was last checked.</p><a className="underlined-link" href="/opportunities">Our verification standards <span>↗</span></a></div>
      <div className="source-directory"><div className="directory-heading"><span>OFFICIAL DIRECTORIES</span><span>OPEN ↗</span></div>{sources.map(([name, url]) => <a href={url} target="_blank" rel="noreferrer" key={name}><span>{name}</span><b>↗</b></a>)}<p>These are official source directories, not a claim that a particular vacancy or scheme is currently open.</p></div>
    </section>
  </main><SiteFooter /></>;
}
