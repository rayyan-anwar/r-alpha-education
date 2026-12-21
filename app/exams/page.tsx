import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

export const metadata = { title: "Exam preparation | R-Alpha Education", description: "Plan exam preparation across major Indian competitive examinations." };
const exams = [
  { name: "UPSC Civil Services & IFS", group: "National civil services", href: "https://upsc.gov.in/" },
  { name: "NDA & CDS", group: "Defence officer entry", href: "https://upsc.gov.in/" },
  { name: "AFCAT & Agniveer", group: "Air Force and armed forces", href: "https://afcat.cdac.in/" },
  { name: "SSC CGL, CHSL, MTS, GD, CPO", group: "Central government recruitment", href: "https://ssc.gov.in/" },
  { name: "Railway RRB NTPC, ALP, Group D", group: "Railway recruitment", href: "https://www.rrbcdg.gov.in/" },
  { name: "IBPS, SBI & RBI", group: "Banking and finance", href: "https://www.ibps.in/" },
  { name: "UPPSC, UPSSSC & State PSC", group: "State services and recruitment", href: "https://uppsc.up.nic.in/" },
  { name: "CTET, UPTET & Teaching exams", group: "Teaching eligibility and recruitment", href: "https://ctet.nic.in/" },
  { name: "Police, CAPF & Paramilitary", group: "Uniformed services", href: "https://ssc.gov.in/" },
  { name: "CBSE, ICSE & State Boards", group: "Class 10 and 12 · all streams", href: "https://www.cbse.gov.in/" },
  { name: "JEE, NEET & CUET", group: "Entrance examinations", href: "https://nta.ac.in/" },
  { name: "GATE, CUET-PG & University exams", group: "Higher education and postgraduate", href: "https://nta.ac.in/" },
];

export default function ExamsPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">02 / EXAM PREPARATION</span><h1>Prepare with<br /><em>a plan.</em></h1><p className="page-lead">Turn a large syllabus into manageable study, practice and revision milestones.</p></section>
    <section className="content-section page-wrap"><div className="section-intro compact"><div><span className="eyebrow">EXAM PATHWAYS</span><h2>Choose your<br /><em>direction.</em></h2></div><p>Start with the exam family that matches your goal. Official notifications and syllabus documents remain the authority for every exam.</p></div>
      <div className="exam-directory">{exams.map((exam, i) => <a href={exam.href} target="_blank" rel="noreferrer" key={exam.name}><span>0{i+1}</span><span><strong>{exam.name}</strong><small>{exam.group}</small></span><span className="directory-arrow">↗</span></a>)}</div>
      <div className="status-note"><strong>Use the planner before you practise</strong><p>Set your target date and available hours in the study roadmap. Exam-specific mock papers will be labelled only when a reviewed question bank and marking scheme are available. The existing starter mock is general aptitude practice, not an official UPSC, NDA, board or recruitment paper.</p><p><Link className="underlined-link" href="/roadmap">Open study roadmap ↗</Link></p></div>
      <div className="status-note"><strong>Official dates and notices</strong><p>We do not publish unverified exam dates. Check the issuing authority until a notice has been reviewed and dated in our calendar.</p><p><Link className="underlined-link" href="/calendar">Open official exam calendar ↗</Link></p></div>
    </section>
  </main><SiteFooter /></>;
}
