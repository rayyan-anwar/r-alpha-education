import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { toggleCourseSave } from "@/app/courses/actions";

export const metadata = { title: "Saved courses | R-Alpha Education", description: "Your private list of courses saved for later." };

export default async function SavedCoursesPage() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");

  const userId = String(claims.claims.sub);
  const { data: saves } = await supabase.from("course_saves")
    .select("course_id,created_at").eq("user_id", userId)
    .order("created_at", { ascending: false }).limit(100);
  const ids = (saves ?? []).map((item) => item.course_id);
  const { data: courses } = ids.length
    ? await supabase.from("courses")
      .select("id,title,description,subject,level,access_type,price_inr,enrollment_url")
      .in("id", ids).eq("status", "published")
    : { data: [] };
  const byId = new Map((courses ?? []).map((course) => [course.id, course]));
  const ordered = ids.map((id) => byId.get(id)).filter((course) => course !== undefined);

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">YOUR LEARNING LIST</span><h1>Keep good courses<br /><em>within reach.</em></h1><p className="page-lead">This list is private to your account. Course providers handle enrolment and payment on their own platforms.</p></section>
    {ordered.length === 0
      ? <div className="calendar-empty"><span className="eyebrow">SAVED COURSES</span><h2>A place for<br /><em>what is next.</em></h2><p>You have not saved a course yet. Browse the reviewed course directory and save programmes to revisit.</p><Link className="underlined-link" href="/courses">Explore courses ↗</Link></div>
      : <div className="course-directory">{ordered.map((course) => <article className="course-card" key={course.id}>
        <div className="course-card-top"><span>{course.subject} · {course.level}</span><strong>{course.access_type === "free" ? "Free" : `₹${course.price_inr.toLocaleString("en-IN")}`}</strong></div>
        <h2>{course.title}</h2><p>{course.description}</p>
        <div className="course-card-actions"><a className="underlined-link" href={course.enrollment_url} target="_blank" rel="noreferrer">View course and enrol ↗</a><form action={toggleCourseSave}><input type="hidden" name="courseId" value={course.id} /><button type="submit">Remove from saved courses</button></form></div>
      </article>)}</div>}
    <Link className="underlined-link" href="/dashboard">Back to dashboard</Link>
  </main><SiteFooter /></>;
}
