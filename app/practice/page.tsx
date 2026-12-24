import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { PracticeWorkspace } from "../components/practice-workspace";
import { QuestionBankWorkspace } from "../components/question-bank-workspace";
import { OnlinePracticeFinder } from "../components/online-practice-finder";
import { PartnerRevenueWorkspace } from "../components/partner-revenue-workspace";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Practice and question banks", description: "Find class-wise, board-wise and subject-wise practice material, alongside original and reviewed question banks." };

export default async function PracticePage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub ? String(claims.claims.sub) : null;
  const { data: roles } = userId ? await supabase.from("user_roles").select("role").eq("user_id", userId) : { data: [] };
  const roleNames = (roles ?? []).map((row) => row.role);
  const canManageQuestions = roleNames.some((role) => ["teacher", "editor", "admin"].includes(role));
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM PREPARATION / PRACTICE</span><h1>Learn by doing.<br /><em>Improve with review.</em></h1><p className="page-lead">Practise original questions, explore reviewed exam-specific question banks, or find class-wise and subject-wise material from trusted education publishers. External resources open at their original source.</p></section>
    <section className="content-section page-wrap"><PracticeWorkspace /><OnlinePracticeFinder /><QuestionBankWorkspace isSignedIn={!!userId} canManage={canManageQuestions} /><PartnerRevenueWorkspace /></section>
  </main><SiteFooter /></>;
}
