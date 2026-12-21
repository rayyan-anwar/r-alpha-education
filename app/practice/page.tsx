import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { PracticeWorkspace } from "../components/practice-workspace";
import { QuestionBankWorkspace } from "../components/question-bank-workspace";
import { PartnerRevenueWorkspace } from "../components/partner-revenue-workspace";

export const metadata = { title: "Practice and question banks", description: "Practice original questions across school, undergraduate and competitive exam tracks." };

export default function PracticePage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / PRACTICE</span><h1>Learn by doing.<br /><em>Improve with review.</em></h1><p className="page-lead">A short practice set with explanations, alongside a simple topic checklist. Use official syllabi to plan exam-specific preparation.</p></section>
    <section className="content-section page-wrap"><PartnerRevenueWorkspace /><QuestionBankWorkspace /><PracticeWorkspace /></section>
  </main><SiteFooter /></>;
}
