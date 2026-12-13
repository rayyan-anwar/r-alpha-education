import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { submitTeacherCourse } from "./actions";

type Props = { searchParams: Promise<{ submitted?: string; error?: string }> };

export const metadata = { title: "Teacher workspace | R-Alpha Education", description: "Submit and track reviewed course listings as an approved teacher." };

export default async function TeacherWorkspace({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((item) => item.role === "teacher")) redirect("/teach/apply");

  const [{ data: profile }, { data: courses }] = await Promise.all([
    supabase.from("teacher_profiles").select("display_name,subjects,bio").eq("user_id", userId).eq("approved", true).maybeSingle(),
    supabase.from("courses").select("id,title,subject,level,access_type,price_inr,status,delivery_mode,created_at")
      .eq("instructor_id", userId).order("created_at", { ascending: false }).limit(50),
  ]);
  if (!profile) redirect("/teach/apply");

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">APPROVED EDUCATOR</span><h1>Your teaching<br /><em>workspace.</em></h1><p className="page-lead">Welcome, {profile.display_name}. Submit a course for editorial review and track its publication status here.</p></section>
    {params.submitted === "1" && <p className="auth-message" role="status">Course draft submitted. An editor will review it before it appears publicly.</p>}
    {params.error && <p className="auth-error" role="alert">The course draft could not be saved. Check the details and try again.</p>}
    <section className="admin-form">
      <h2>Submit a course for review</h2>
      <p className="auth-lead">Provide a clear description and a secure course destination. Paid courses must show their price in INR. R-Alpha does not collect payment in this release.</p>
      <form action={submitTeacherCourse} className="admin-form-grid">
        <label>Course title<input name="title" required maxLength={180} /></label>
        <label>Subject<input name="subject" required maxLength={120} /></label>
        <label>Level<input name="level" required maxLength={80} placeholder="Beginner / Intermediate / Advanced" /></label>
        <label>Delivery mode<select name="deliveryMode" defaultValue="self_paced"><option value="self_paced">Self-paced</option><option value="live">Live classes</option><option value="cohort">Cohort</option></select></label>
        <label>Access type<select name="accessType" defaultValue="free"><option value="free">Free</option><option value="paid">Paid</option></select></label>
        <label>Price in INR<input name="priceInr" type="number" min="0" step="1" defaultValue="0" /></label>
        <label>Course destination URL<input name="enrollmentUrl" type="url" required placeholder="https://..." /></label>
        <label>Course description<textarea name="description" required maxLength={1600} rows={4} /></label>
        <button className="button button-dark" type="submit">Submit for editorial review <span>↗</span></button>
      </form>
    </section>
    <section className="admin-calendar-section">
      <div className="section-intro compact"><div><span className="eyebrow">YOUR SUBMISSIONS</span><h2>Course <em>status.</em></h2></div><p>Only approved editorial listings appear in the public course directory.</p></div>
      {(courses ?? []).length === 0 ? <div className="admin-empty">You have not submitted a course yet.</div> : (courses ?? []).map((course) => <article className="admin-record" key={course.id}>
        <div><span className="eyebrow">{course.status.replace("_"," ")}</span><h3>{course.title}</h3><p>{course.subject} · {course.level} · {course.delivery_mode.replace("_"," ")}</p><p>{course.access_type === "free" ? "Free" : `₹${course.price_inr.toLocaleString("en-IN")}`}</p></div>
      </article>)}
    </section>
    <Link href="/dashboard" className="underlined-link">Return to dashboard</Link>
  </main><SiteFooter /></>;
}
