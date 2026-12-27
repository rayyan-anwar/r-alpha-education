import { redirect } from "next/navigation";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { reviewCoachingCentre, reviewCoachingCourse, reviewCoachingPromotion } from "@/app/coaching/actions";

type CentreReview = { id: string; created_at: string; name: string; address: string; city: string; state: string; pincode: string; contact_email: string; phone: string; description: string; delivery_modes: string[]; exam_categories: string[]; website_url: string | null };
type CourseReview = { id: string; title: string; description: string; exam_category: string; subject: string; level: string; delivery_mode: string; fee_inr: number; coaching_centres: { name: string; city: string; state: string }[] };

export const metadata = { title: "Aegis · Coaching partner review" };

export default async function AdminCoachingPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub ? String(claims.claims.sub) : null;
  if (!userId) redirect("/login?next=%2Fadmin%2Fcoaching");
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (!role) redirect("/admin");
  const [{ data: centres }, { data: courses }, { data: promotions }] = await Promise.all([
    supabase.from("coaching_centres").select("*").eq("verification_status", "pending_review").order("created_at"),
    supabase.from("coaching_courses").select("id,title,description,exam_category,subject,level,delivery_mode,fee_inr,duration,created_at,coaching_centres(name,city,state)").eq("status", "pending_review").order("created_at"),
    supabase.from("coaching_promotion_requests").select("id,centre_id,package,owner_note,requested_at,coaching_centres(name,city,state)").eq("status","pending").order("requested_at"),
  ]);
  return <><SiteHeader/><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">R-ALPHA AEGIS / PARTNER QUALITY</span><h1>Partner integrity<br/><em>review queue.</em></h1><p className="page-lead">Review centre identity, contact details and course claims before publication. R-Alpha review is not government accreditation.</p></section>
    <section className="coaching-admin-section"><div className="coaching-list-heading"><div><span className="eyebrow">CENTRE APPLICATIONS</span><h2>{centres?.length ?? 0} waiting</h2></div></div>
      {(centres ?? []).length === 0 ? <p>No centre applications are waiting for review.</p> : <div className="coaching-admin-list">{(centres ?? []).map((centre: CentreReview) => <article className="coaching-admin-card" key={centre.id}>
        <span className="eyebrow">APPLICATION · {new Date(centre.created_at).toLocaleDateString("en-IN")}</span><h2>{centre.name}</h2><p>{centre.address}, {centre.city}, {centre.state} {centre.pincode}</p><p>{centre.contact_email} · {centre.phone}</p><p>{centre.description}</p><p>Modes: {centre.delivery_modes.join(", ")} · Focus: {centre.exam_categories.join(", ") || "Not specified"}</p>{centre.website_url && <a href={centre.website_url} target="_blank" rel="noopener noreferrer">Centre website ↗</a>}
        <form action={reviewCoachingCentre} className="coaching-review-form"><input type="hidden" name="centre_id" value={centre.id}/><label>Review note<textarea name="reviewer_note" rows={2} maxLength={1000}/></label><div className="coaching-review-actions"><button className="button button-dark" name="decision" value="verified">Verify & publish</button><button className="button button-outline" name="decision" value="rejected">Reject</button></div></form>
      </article>)}</div>}
    </section>
    <section className="coaching-admin-section"><div className="coaching-list-heading"><div><span className="eyebrow">COURSE SUBMISSIONS</span><h2>{courses?.length ?? 0} waiting</h2></div></div>
      {(courses ?? []).length === 0 ? <p>No courses are waiting for review.</p> : <div className="coaching-admin-list">{(courses ?? []).map((course: CourseReview) => <article className="coaching-admin-card" key={course.id}>
        <span className="eyebrow">{course.coaching_centres?.[0]?.name ?? "Coaching centre"} · {course.coaching_centres?.[0]?.city ?? ""}</span><h2>{course.title}</h2><p>{course.exam_category} · {course.subject} · {course.level} · {course.delivery_mode} · {course.fee_inr === 0 ? "Fee not stated" : "₹" + course.fee_inr}</p><p>{course.description}</p>
        <form action={reviewCoachingCourse} className="coaching-review-actions"><input type="hidden" name="course_id" value={course.id}/><button className="button button-dark" name="decision" value="published">Approve & publish</button><button className="button button-outline" name="decision" value="rejected">Reject</button></form>
      </article>)}</div>}
    </section>
    <section className="coaching-admin-section"><div className="coaching-list-heading"><div><span className="eyebrow">FEATURED PLACEMENT REQUESTS</span><h2>{promotions?.length ?? 0} waiting</h2></div></div>{(promotions ?? []).length === 0 ? <p>No featured placement requests are waiting.</p> : <div className="coaching-admin-list">{(promotions ?? []).map((item: {id:string;package:string;owner_note:string;requested_at:string;coaching_centres:{name:string;city:string;state:string}[]})=><article className="coaching-admin-card" key={item.id}><span className="eyebrow">{item.coaching_centres?.[0]?.name ?? "Centre"} · {item.coaching_centres?.[0]?.city ?? ""}</span><h2>{item.package.replaceAll("_"," ")}</h2><p>{item.owner_note}</p><form action={reviewCoachingPromotion} className="coaching-review-form"><input type="hidden" name="request_id" value={item.id}/><label>Admin note<textarea name="admin_note" rows={2} maxLength={800}/></label><div className="coaching-review-actions"><button className="button button-dark" name="decision" value="approved">Approve featured slot</button><button className="button button-outline" name="decision" value="rejected">Reject</button></div></form></article>)}</div>}</section>
  </main><SiteFooter/></>;
}
