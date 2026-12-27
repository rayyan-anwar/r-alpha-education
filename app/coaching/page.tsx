/* eslint-disable @next/next/no-img-element -- Centre logos are partner-hosted URLs and are not in the Next image allowlist. */
import Link from "next/link";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { submitCoachingEnquiry } from "./actions";

export const metadata = { title: "Coaching centres", description: "Discover reviewed coaching centres, courses and exam preparation programmes across India." };

type CoachingCourseItem = { id: string; title: string; exam_category: string; subject: string; level: string; delivery_mode: string; fee_inr: number; duration: string };
type CoachingCentreItem = { id: string; featured_until: string | null; name: string; slug: string; description: string; logo_url: string | null; phone: string; contact_email: string; website_url: string | null; address: string; city: string; state: string; delivery_modes: string[]; exam_categories: string[]; coaching_courses: CoachingCourseItem[] };
type Search = { q?: string; city?: string; exam?: string; mode?: string; maxFee?: string; error?: string; enquiry?: string };
export default async function CoachingPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("coaching_centres").select("id,name,slug,description,logo_url,phone,contact_email,website_url,featured_until,address,city,state,delivery_modes,exam_categories,coaching_courses(id,title,exam_category,subject,level,delivery_mode,fee_inr,duration)").eq("verification_status", "verified").eq("publication_status", "published").or("featured_until.is.null,featured_until.gt." + new Date().toISOString()).order("featured_until", { ascending: false, nullsFirst: false }).order("name").limit(60);
  if (params.city) query = query.ilike("city", "%" + params.city.slice(0, 80) + "%");
  if (params.exam) query = query.contains("exam_categories", [params.exam.slice(0, 60)]);
  if (params.mode && ["online", "offline", "hybrid"].includes(params.mode)) query = query.contains("delivery_modes", [params.mode]);
  const { data: rawCentres } = await query;
  const term = (params.q ?? "").trim().toLowerCase().slice(0, 80);
  const maxFee = params.maxFee && Number.isFinite(Number(params.maxFee)) ? Number(params.maxFee) : null;
  const centres = (rawCentres ?? []).filter((centre: CoachingCentreItem) => {
    const matchesTerm = !term || centre.name.toLowerCase().includes(term) || (centre.description ?? "").toLowerCase().includes(term) || (centre.coaching_courses ?? []).some((course: CoachingCourseItem) => course.title.toLowerCase().includes(term) || course.exam_category.toLowerCase().includes(term));
    const matchesFee = maxFee === null || (centre.coaching_courses ?? []).some((course: CoachingCourseItem) => course.fee_inr > 0 && course.fee_inr <= maxFee);
    return matchesTerm && matchesFee;
  });
  const { data: claims } = await supabase.auth.getClaims();
  const signedIn = Boolean(claims?.claims?.sub);
  return <><SiteHeader /><main id="main-content"><section className="page-hero page-wrap coaching-hero">
    <span className="eyebrow">R-ALPHA / COACHING PARTNERS</span><h1>Find the right place<br/><em>to move forward.</em></h1>
    <p className="page-lead">Explore reviewed coaching centres, compare learning modes and send a direct enquiry. Listings are published only after R-Alpha review.</p>
    <div className="hero-actions"><Link className="button button-dark" href="/coaching/register">List your coaching centre ↗</Link><Link className="underlined-link" href="/coaching/dashboard">Partner workspace ↗</Link></div>
  </section>
  <section className="content-section page-wrap coaching-content">
    <form className="coaching-filter" method="get"><label>Centre or course<input name="q" defaultValue={params.q ?? ""} placeholder="Search centre name or focus"/></label><label>City<input name="city" defaultValue={params.city ?? ""} placeholder="e.g. Saharanpur"/></label><label>Exam focus<select name="exam" defaultValue={params.exam ?? ""}><option value="">All exams</option>{["UPSC","SSC","Banking","Railways","NEET","JEE","CUET","NDA","School boards","State exams","Other"].map(v=><option key={v}>{v}</option>)}</select></label><label>Learning mode<select name="mode" defaultValue={params.mode ?? ""}><option value="">All modes</option><option value="online">Online</option><option value="offline">Offline</option><option value="hybrid">Hybrid</option></select></label><label>Maximum course fee<input name="maxFee" type="number" min="0" max="10000000" defaultValue={params.maxFee ?? ""} placeholder="₹ budget"/></label><button className="button button-dark" type="submit">Find centres</button></form>
    {params.error && <p className="coaching-alert" role="status">{params.error}</p>}{params.enquiry==="sent" && <p className="coaching-success" role="status">Your enquiry has been sent to the centre.</p>}
    <div className="coaching-list-heading"><div><span className="eyebrow">REVIEWED DIRECTORY</span><h2>{centres?.length ?? 0} {centres?.length === 1 ? "centre" : "centres"} <em>available</em></h2></div><span>Verified listings only</span></div>
    {(centres ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">COACHING DIRECTORY</span><h2>Build the network<br/><em>one centre at a time.</em></h2><p>No matching reviewed centres are listed yet. Coaching owners can submit a profile for verification.</p><Link className="underlined-link" href="/coaching/register">Register a coaching centre ↗</Link></div> :
      <div className="coaching-centre-grid">{(centres ?? []).map((centre: CoachingCentreItem) => <article className="coaching-centre-card" key={centre.id}>
        <div className="coaching-card-top">{centre.logo_url ? <img src={centre.logo_url} alt="" loading="lazy"/> : <span className="coaching-monogram">{centre.name.slice(0,1)}</span>}<span className="coaching-verified">{centre.featured_until && new Date(centre.featured_until) > new Date() ? "FEATURED · REVIEWED" : "REVIEWED CENTRE"}</span></div>
        <h3>{centre.name}</h3><p>{centre.city}, {centre.state}</p><p className="coaching-card-description">{centre.description || "Exam preparation and learning programmes."}</p>
        <div className="coaching-tags">{(centre.exam_categories ?? []).slice(0,5).map((v: string)=><span key={v}>{v}</span>)}{centre.delivery_modes.map((v: string)=><span key={v}>{v}</span>)}</div>
        <div className="coaching-courses-mini"><strong>{centre.coaching_courses?.length ?? 0} published courses</strong>{(centre.coaching_courses ?? []).slice(0,3).map((course: CoachingCourseItem)=><div key={course.id}><span>{course.title}</span><small>{course.exam_category} · {course.delivery_mode} · {course.fee_inr === 0 ? "Contact for fee" : "₹" + course.fee_inr}</small></div>)}</div>
        <p className="coaching-student-link"><Link href={"/coaching/student?centre=" + centre.id}>Student access ↗</Link></p><details className="coaching-enquiry-details"><summary>Enquire about this centre</summary>
          {!signedIn ? <p><Link href="/login?next=%2Fcoaching">Log in</Link> to send a student enquiry.</p> : <form action={submitCoachingEnquiry}><input type="hidden" name="centre_id" value={centre.id}/><label>Course of interest<select name="course_id"><option value="">General centre enquiry</option>{(centre.coaching_courses ?? []).map((course: CoachingCourseItem)=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label><label>Your name<input name="student_name" required minLength={2} maxLength={120}/></label><label>Email<input type="email" name="email" required maxLength={254}/></label><label>Phone<input name="phone" required minLength={7} maxLength={24}/></label><label>Message<textarea name="message" rows={3} maxLength={1500} placeholder="Tell the centre what you want to learn."/></label><button className="button button-dark" type="submit">Send enquiry</button></form>}
        </details>
      </article>)}</div>}
    <p className="roadmap-footnote">R-Alpha reviews submitted centre information before publication. Review status is not government accreditation, an endorsement of teaching outcomes or a guarantee of admission. Confirm fees, faculty and terms directly before paying.</p>
  </section></main><SiteFooter/></>;
}
