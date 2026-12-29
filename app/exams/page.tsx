import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { ExamPreparationHub } from "../components/exam-preparation-hub";

export const metadata = {
  title: "Exam preparation | R-Alpha Education",
  description: "Choose an exam pathway, plan your target date, track syllabus coverage, practise questions and review your progress.",
};

export default function ExamsPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">02 / EXAM PREPARATION</span><h1>Prepare with<br /><em>a plan.</em></h1><p className="page-lead">One preparation workspace for school boards, entrance examinations and government recruitment. Choose your target, organise the syllabus, practise and measure your progress.</p></section>
    <section className="content-section page-wrap"><ExamPreparationHub /></section>
  </main><SiteFooter /></>;
}
