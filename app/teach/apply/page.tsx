import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { submitTeacherApplication } from "./actions";

type Props = { searchParams: Promise<{ sent?: string; error?: string }> };

export default async function TeacherApplyPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: existing } = await supabase.from("teacher_applications").select("status,submitted_at").eq("user_id", userId).order("submitted_at", { ascending: false }).limit(1).maybeSingle();

  return <><SiteHeader /><main id="main-content" className="page-wrap auth-page">
    <section className="auth-card">
      <span className="eyebrow">TEACH WITH R-ALPHA</span>
      <h1>Share what<br /><em>you know.</em></h1>
      <p className="auth-lead">Teacher profiles are reviewed before publication. Applying does not automatically grant teacher permissions or publish a profile.</p>
      {params.sent === "1" && <div className="auth-message" role="status"><strong>Application submitted.</strong><p>The editorial team will review the details before approving a public teacher profile.</p></div>}
      {existing?.status === "pending" && <div className="auth-message"><strong>Under review.</strong><p>Your latest application was submitted on {new Date(existing.submitted_at).toLocaleDateString("en-IN")}.</p></div>}
      {existing?.status === "approved" && <div className="auth-message"><strong>Application approved.</strong><p>Your teacher profile has been approved.</p></div>}
      {existing?.status !== "pending" && existing?.status !== "approved" && params.sent !== "1" && <form action={submitTeacherApplication} className="auth-form">
        <label htmlFor="displayName">Name shown on your profile</label><input id="displayName" name="displayName" required maxLength={120} />
        <label htmlFor="subject">Subject or area of expertise</label><input id="subject" name="subject" required maxLength={120} />
        <label htmlFor="experience">Teaching experience and qualifications</label><textarea id="experience" name="experience" required maxLength={1600} rows={5} />
        <label htmlFor="credentials">Public credentials URL <span className="optional">(optional, HTTPS)</span></label><input id="credentials" name="credentials" type="url" placeholder="https://" />
        {params.error && <p className="auth-error" role="alert">Please check the application details and try again.</p>}
        <button className="button button-dark" type="submit">Submit for review <span>↗</span></button>
      </form>}
      <p className="auth-footnote">Only submit credentials you have permission to share publicly. Do not upload sensitive identity documents through this form.</p>
      <Link className="underlined-link" href="/dashboard">Back to dashboard</Link>
    </section>
  </main><SiteFooter /></>;
}
