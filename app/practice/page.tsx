import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { PracticeWorkspace } from "../components/practice-workspace";
import { QuestionBankWorkspace } from "../components/question-bank-workspace";
import { PartnerRevenueWorkspace } from "../components/partner-revenue-workspace";

export const metadata = { title: "Practice and question banks", description: "Practice original questions across school, undergraduate and competitive exam tracks." };

export default function PracticePage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / PRACTICE</span><h1>Learn by doing.<br /><em>Improve with review.</em></h1><p className="page-lead">Start with the sample test to understand how questions, answers and explanations work. For exam-specific practice, open a published question bank below. The sample test is general aptitude practice, not an official UPSC, NDA or board paper.</p></section>
    <section className="content-section page-wrap"><PracticeWorkspace /><QuestionBankWorkspace /><PartnerRevenueWorkspace /></section>
  </main><SiteFooter /></>;
}
