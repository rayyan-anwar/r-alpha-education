import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

export const metadata = { title: "Exam preparation | R-Alpha Education", description: "Plan exam preparation across major Indian competitive examinations." };
const exams = ["UPSC Civil Services", "SSC examinations", "Banking examinations", "Railway recruitment", "Defence examinations", "State Public Service Commissions", "Teaching eligibility and recruitment"];

export default function ExamsPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">02 / EXAM PREPARATION</span><h1>Prepare with<br /><em>a plan.</em></h1><p className="page-lead">Turn a large syllabus into manageable study, practice and revision milestones.</p></section>
    <section className="content-section page-wrap"><div className="section-intro compact"><div><span className="eyebrow">EXAM PATHWAYS</span><h2>Choose your<br /><em>direction.</em></h2></div><p>Start with the exam family that matches your goal. Official notifications and syllabus documents remain the authority for every exam.</p></div>
      <div className="exam-directory">{exams.map((exam, i) => <div key={exam}><span>0{i+1}</span><strong>{exam}</strong><span className="directory-arrow">↗</span></div>)}</div>
      <div className="status-note"><strong>Practice tools are still in development</strong><p>Daily quizzes, topic-wise questions, timed mock tests and exam-specific progress tracking are not live yet. Start with the weekly study roadmap while checking the official syllabus.</p><p><Link className="underlined-link" href="/roadmap">Open study roadmap ↗</Link></p></div>
      <div className="status-note"><strong>Official dates and notices</strong><p>We do not publish unverified exam dates. Check the issuing authority until a notice has been reviewed and dated in our calendar.</p><p><Link className="underlined-link" href="/calendar">Open official exam calendar ↗</Link></p></div>
    </section>
  </main><SiteFooter /></>;
}
