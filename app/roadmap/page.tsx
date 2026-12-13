import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { StudyRoadmap } from "../components/study-roadmap";

export const metadata = { title: "Study roadmap", description: "A practical weekly study and revision checklist." };

export default function RoadmapPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">STUDENT WORKSPACE / 02</span><h1>Small steps.<br /><em>Steady progress.</em></h1><p className="page-lead">A practical seven-day framework for study, practice and revision. Adapt it to your official syllabus and available time.</p></section>
    <section className="content-section page-wrap"><div className="section-intro compact"><div><span className="eyebrow">A REPEATABLE ROUTINE</span><h2>Make the week<br /><em>count.</em></h2></div><p>Consistency matters more than an unrealistic timetable. Complete the steps in order, or adapt them around your classes and work.</p></div><StudyRoadmap /></section>
  </main><SiteFooter /></>;
}
