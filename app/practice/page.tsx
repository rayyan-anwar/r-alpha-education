import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { PracticeWorkspace } from "../components/practice-workspace";
import { QuestionBankWorkspace } from "../components/question-bank-workspace";
import { OnlinePracticeFinder } from "../components/online-practice-finder";
import { PartnerRevenueWorkspace } from "../components/partner-revenue-workspace";

export const metadata = { title: "Practice and question banks", description: "Find class-wise, board-wise and subject-wise practice material, alongside original and reviewed question banks." };

export default function PracticePage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / PRACTICE</span><h1>Learn by doing.<br /><em>Improve with review.</em></h1><p className="page-lead">Practise original questions, explore reviewed exam-specific question banks, or find class-wise and subject-wise material from trusted education publishers. External resources open at their original source.</p></section>
    <section className="content-section page-wrap"><PracticeWorkspace /><OnlinePracticeFinder /><QuestionBankWorkspace /><PartnerRevenueWorkspace /></section>
  </main><SiteFooter /></>;
}
