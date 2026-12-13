import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { PracticeWorkspace } from "../components/practice-workspace";

export const metadata = { title: "Practice and syllabus", description: "Try an original aptitude starter quiz and organise broad study topics." };

export default function PracticePage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / PRACTICE</span><h1>Learn by doing.<br /><em>Improve with review.</em></h1><p className="page-lead">A short practice set with explanations, alongside a simple topic checklist. Use official syllabi to plan exam-specific preparation.</p></section>
    <section className="content-section page-wrap"><PracticeWorkspace /></section>
  </main><SiteFooter /></>;
}
