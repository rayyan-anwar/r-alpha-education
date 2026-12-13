import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { PassportWorkspace, type PassportEntry, type PassportStage } from "../components/passport-workspace";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Opportunity Passport", description: "Save opportunities and keep track of your application stages." };

export default async function PassportPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  let initialEntries: PassportEntry[] | undefined;
  if (claims?.claims) {
    const userId = String(claims.claims.sub);
    const { data } = await supabase.from("opportunity_applications")
      .select("id,manual_title,manual_organisation,manual_source_url,manual_deadline,stage,created_at")
      .eq("user_id", userId).order("created_at", { ascending: false });
    const stages: Record<string, string> = { interested: "Saved", preparing: "Preparing", applied: "Applied", assessment: "Exam", interview: "Interview", selected: "Result", not_selected: "Closed" };
    initialEntries = (data ?? []).map((row) => ({
      id: row.id,
      title: row.manual_title ?? "Saved opportunity",
      organisation: row.manual_organisation ?? "Official opportunity",
      source: row.manual_source_url ?? "",
      deadline: row.manual_deadline ?? "",
      stage: (stages[row.stage] ?? "Saved") as PassportStage,
      createdAt: new Date(row.created_at).getTime(),
    }));
  }

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">STUDENT WORKSPACE / 01</span><h1>One place for<br /><em>the next step.</em></h1><p className="page-lead">Keep a simple record of opportunities you want to pursue, the source notice and the stage you have reached.</p></section>
    <section className="content-section page-wrap"><PassportWorkspace initialEntries={initialEntries} /></section>
  </main><SiteFooter /></>;
}
