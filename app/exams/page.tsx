import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

export const metadata = { title: "Exam preparation | R-Alpha Education", description: "Plan exam preparation across major Indian competitive examinations." };
const exams = ["UPSC Civil Services", "SSC examinations", "Banking examinations", "Railway recruitment", "Defence examinations", "State Public Service Commissions", "Teaching eligibility and recruitment"];

export default function ExamsPage() {
  return <><SiteHeader /><main>
    <section className="page-hero page-wrap"><span className="eyebrow">02 / EXAM PREPARATION</span><h1>Prepare with<br /><em>a plan.</em></h1><p className="page-lead">Turn a large syllabus into manageable study, practice and revision milestones.</p></section>
    <section className="content-section page-wrap"><div className="section-intro compact"><div><span className="eyebrow">EXAM PATHWAYS</span><h2>Choose your<br /><em>direction.</em></h2></div><p>Start with the exam family that matches your goal. Official notifications and syllabus documents remain the authority for every exam.</p></div>
      <div className="exam-directory">{exams.map((exam, i) => <div key={exam}><span>0{i+1}</span><strong>{exam}</strong><span className="directory-arrow">↗</span></div>)}</div>
      <div className="status-note"><strong>Practice tools are in development</strong><p>Daily quizzes, topic-wise questions, timed mock tests and progress tracking are planned. No paid test series or exam result claims are being presented as live features yet.</p></div>
    </section>
  </main><SiteFooter /></>;
}
