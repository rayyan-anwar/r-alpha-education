import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { toggleCourseSave } from "./actions";

export const metadata = { title: "Courses | R-Alpha Education", description: "Explore reviewed free and paid learning programmes from approved educators and providers." };

type Props = { searchParams: Promise<{ q?: string; subject?: string; access?: string }> };

export default async function CoursesPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const subject = (params.subject ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const access = params.access === "free" || params.access === "paid" ? params.access : null;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims ? String(claims.claims.sub) : null;
  const { data: saves } = userId
    ? await supabase.from("course_saves").select("course_id").eq("user_id", userId)
    : { data: [] };
  const savedIds = new Set((saves ?? []).map((item) => item.course_id));
  let courseQuery = supabase.from("courses")
    .select("id,title,description,subject,level,delivery_mode,access_type,price_inr,enrollment_url,teacher_profiles(display_name,subjects)")
    .eq("status", "published");
  if (query) courseQuery = courseQuery.ilike("title", `%${query}%`);
  if (subject) courseQuery = courseQuery.ilike("subject", `%${subject}%`);
  if (access) courseQuery = courseQuery.eq("access_type", access);
  const { data: courses } = await courseQuery.order("created_at", { ascending: false }).limit(100);

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">LEARNING / COURSE DIRECTORY</span><h1>Make room<br /><em>to grow.</em></h1><p className="page-lead">Explore reviewed learning programmes. Check the syllabus, instructor and delivery details before enrolling.</p></section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">REVIEWED COURSES</span><h2>Learning with<br /><em>a clear path.</em></h2></div><p>Courses are published after editorial review. Free and paid access are labelled clearly; payment and course delivery may take place on the provider’s own platform. {userId && <Link className="underlined-link" href="/saved-courses">View saved courses ↗</Link>}</p></div>
      <form className="opportunity-filters" method="get">
        <label>Course title<input name="q" maxLength={60} defaultValue={query} placeholder="Search courses" /></label>
        <label>Subject<input name="subject" maxLength={60} defaultValue={subject} placeholder="e.g. Mathematics" /></label>
        <label>Access<select name="access" defaultValue={access ?? "all"}><option value="all">All courses</option><option value="free">Free</option><option value="paid">Paid</option></select></label>
        <button type="submit">Apply filters</button>
        {(query || subject || access) && <Link href="/courses">Clear</Link>}
      </form>
      {(courses ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">COURSE DIRECTORY</span><h2>Good teaching<br /><em>starts with trust.</em></h2><p>No reviewed courses are listed yet. An editor can add a programme and assign an approved teacher after reviewing its details.</p><Link className="underlined-link" href="/teachers">Meet reviewed teachers ↗</Link></div> :
        <div className="course-directory">{(courses ?? []).map((course) => {
          const teacher = Array.isArray(course.teacher_profiles) ? course.teacher_profiles[0] : course.teacher_profiles;
          return <article className="course-card" key={course.id}>
            <div className="course-card-top"><span>{course.subject} · {course.level}</span><strong>{course.access_type === "free" ? "Free" : `₹${course.price_inr.toLocaleString("en-IN")}`}</strong></div>
            <h2><Link href={"/courses/" + course.id}>{course.title}</Link></h2><p>{course.description}</p>
            <div className="course-card-meta"><span>{course.delivery_mode.replace("_"," ")}</span><span>{teacher?.display_name ?? "Provider course"}</span></div>
            <div className="course-card-actions">
              <a className="underlined-link" href={course.enrollment_url} target="_blank" rel="noreferrer">View course and enrol ↗</a>
              <form action={toggleCourseSave}>
                <input type="hidden" name="courseId" value={course.id} />
                <button type="submit">{savedIds.has(course.id) ? "Remove saved course" : "Save course"}</button>
              </form>
            </div>
          </article>;
        })}</div>
      }
      <div className="status-note"><strong>Clear terms, no hidden paywall</strong><p>R-Alpha Education does not process course payments in this release. If a course is paid, its provider handles enrolment and payment on the linked destination. Always review the provider’s terms before paying.</p></div>
    </section>
  </main><SiteFooter /></>;
}
