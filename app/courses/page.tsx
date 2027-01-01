import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { toggleCourseSave } from "./actions";
import { YouTubeCourseDiscovery } from "../components/youtube-course-discovery";
import { CourseSaveButton } from "../components/course-save-button";
import { EmptyState } from "../components/ui-states";

export const metadata = { title: "Courses", description: "Explore academic classes and other reviewed learning programmes." };

type Props = { searchParams: Promise<{ q?: string; subject?: string; access?: string; category?: string; kind?: string }> };
type CourseRow = {
  id: string; title: string; description: string; subject: string; level: string;
  delivery_mode: string; access_type: string; price_inr: number; enrollment_url: string;
  teacher_profiles: { display_name?: string | null } | { display_name?: string | null }[] | null;
};

const externalLearningSources = [
  { name: "SWAYAM", detail: "Free online courses from Indian institutions", url: "https://swayam.gov.in/" },
  { name: "NPTEL", detail: "Engineering, science and technology courses", url: "https://nptel.ac.in/" },
  { name: "DIKSHA", detail: "School curriculum and teacher learning resources", url: "https://diksha.gov.in/" },
  { name: "Khan Academy", detail: "Free lessons and practice across core subjects", url: "https://www.khanacademy.org/" },
  { name: "OpenLearn", detail: "Free short courses and open learning", url: "https://www.open.edu/openlearn/" },
];

const isAcademicClass = (course: CourseRow) =>
  /class\s*\d|grade\s*\d|school|academic|undergraduate|postgraduate|college|university|b\.?tech|b\.?sc|m\.?tech|m\.?sc|degree/i.test(course.level + " " + course.subject);

function CourseCard({ course, saved, canSave }: { course: CourseRow; saved: boolean; canSave: boolean }) {
  const teacher = Array.isArray(course.teacher_profiles) ? course.teacher_profiles[0] : course.teacher_profiles;
  return <article className="course-card" key={course.id}>
    <div className="course-card-top"><span>{course.subject} · {course.level}</span><strong>{course.access_type === "free" ? "Free" : "₹" + course.price_inr.toLocaleString("en-IN")}</strong></div>
    <h2><Link href={"/courses/" + course.id}>{course.title}</Link></h2><p>{course.description}</p>
    <div className="course-card-meta"><span>{course.delivery_mode.replace("_", " ")}</span><span>{teacher?.display_name ?? "Provider course"}</span></div>
    <div className="course-card-actions">
      <a className="underlined-link" href={course.enrollment_url} target="_blank" rel="noreferrer">View course and enrol ↗</a>
      {canSave && <CourseSaveButton courseId={course.id} saved={saved} />}
    </div>
  </article>;
}

export default async function CoursesPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const subject = (params.subject ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const access = params.access === "free" || params.access === "paid" ? params.access : null;
  const category = params.category === "academic" || params.category === "other" ? params.category : "all";
  const kind = params.kind === "classes" || params.kind === "courses" ? params.kind : "all";
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims ? String(claims.claims.sub) : null;
  const { data: saves } = userId ? await supabase.from("course_saves").select("course_id").eq("user_id", userId) : { data: [] };
  const savedIds = new Set((saves ?? []).map((item) => item.course_id));
  let courseQuery = supabase.from("courses").select("id,title,description,subject,level,delivery_mode,access_type,price_inr,enrollment_url,teacher_profiles(display_name,subjects)").eq("status", "published");
  if (query) courseQuery = courseQuery.ilike("title", "%" + query + "%");
  if (subject) courseQuery = courseQuery.ilike("subject", "%" + subject + "%");
  if (access) courseQuery = courseQuery.eq("access_type", access);
  const { data } = await courseQuery.order("created_at", { ascending: false }).limit(100);
  const courses = (data ?? []) as unknown as CourseRow[];
  const academic = courses.filter(isAcademicClass);
  const other = courses.filter((course) => !isAcademicClass(course));
  const scopedCourses = kind === "classes" ? academic : kind === "courses" ? other : courses;
  const visible = category === "academic" ? scopedCourses.filter(isAcademicClass) : category === "other" ? scopedCourses.filter((course) => !isAcademicClass(course)) : scopedCourses;

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">LEARNING / COURSE DIRECTORY</span><h1>Make room<br /><em>to grow.</em></h1><p className="page-lead">Choose school and college classes or explore practical skills, technology and other learning programmes.</p></section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">REVIEWED COURSES</span><h2>Learning with<br /><em>a clear path.</em></h2></div><p>Browse academic classes separately from other learning. Free and paid access are labelled clearly. {userId && <Link className="underlined-link" href="/saved-courses">View saved courses ↗</Link>}</p></div>
      <nav className="course-category-nav" aria-label="Course categories">
        <Link className={category === "all" ? "is-selected" : ""} href="/courses">All courses <span>{courses.length}</span></Link>
        <Link className={category === "academic" ? "is-selected" : ""} href="/courses?category=academic">Academic classes <span>{academic.length}</span></Link>
        <Link className={category === "other" ? "is-selected" : ""} href="/courses?category=other">Other learning <span>{other.length}</span></Link>
      </nav>
      <form className="opportunity-filters course-filters" method="get">
        <input type="hidden" name="category" value={category} />
        <label>Search in<select name="kind" defaultValue={kind}><option value="all">Classes & courses</option><option value="classes">School & college classes</option><option value="courses">Other courses & skills</option></select></label>
        <label>Class or course name<input name="q" maxLength={60} defaultValue={query} placeholder="e.g. Class 10, BCA, Physics, Python" /></label>
        <label>Subject<input name="subject" maxLength={60} defaultValue={subject} placeholder="e.g. Mathematics" /></label>
        <label>Access<select name="access" defaultValue={access ?? "all"}><option value="all">All courses</option><option value="free">Free</option><option value="paid">Paid</option></select></label>
        <button type="submit">Apply filters</button>
        {(query || subject || access || kind !== "all") && <Link href={category === "all" ? "/courses" : "/courses?category=" + category}>Clear</Link>}
      </form>
      {(query || subject) && <YouTubeCourseDiscovery initialQuery={[query, subject].filter(Boolean).join(" ")} />}
      {visible.length === 0 ? <div className="calendar-empty"><span className="eyebrow">{category === "academic" ? "ACADEMIC CLASSES" : category === "other" ? "OTHER LEARNING" : "COURSE DIRECTORY"}</span><EmptyState title="No reviewed courses here yet."><p>No reviewed courses match this selection. An editor can add a programme and assign an approved teacher after reviewing its details.</p><Link className="underlined-link" href="/teachers">Meet reviewed teachers ↗</Link></EmptyState><div className="section-intro compact source-section-heading"><div><span className="eyebrow">EXPLORE EXTERNAL CATALOGUES</span><h2>Keep learning<br /><em>while our catalogue grows.</em></h2></div><p>These established learning providers open in their original websites. Their courses are not hosted, reviewed or sold by R-Alpha unless separately listed in our reviewed catalogue.</p></div><div className="opportunity-directory">{externalLearningSources.map((source,index) => <a href={source.url} target="_blank" rel="noopener noreferrer" key={source.name}><span className="directory-number">{String(index+1).padStart(2,"0")}</span><span><strong>{source.name}</strong><small>{source.detail}</small></span><b>↗</b></a>)}</div></div> :
        category === "all" ? <div className="course-category-sections">
          {academic.length > 0 && <section><div className="course-category-heading"><div><span className="eyebrow">SCHOOL & COLLEGE</span><h2>Academic classes</h2></div><Link href="/courses?category=academic">View all ↗</Link></div><div className="course-directory">{academic.map((course) => <CourseCard key={course.id} course={course} saved={savedIds.has(course.id)} canSave={!!userId} />)}</div></section>}
          {other.length > 0 && <section><div className="course-category-heading"><div><span className="eyebrow">SKILLS & SPECIALISATIONS</span><h2>Other learning</h2></div><Link href="/courses?category=other">View all ↗</Link></div><div className="course-directory">{other.map((course) => <CourseCard key={course.id} course={course} saved={savedIds.has(course.id)} canSave={!!userId} />)}</div></section>}
        </div> : <div className="course-directory">{visible.map((course) => <CourseCard key={course.id} course={course} saved={savedIds.has(course.id)} canSave={!!userId} />)}</div>
      }
      <div className="status-note"><strong>Clear terms, no hidden paywall</strong><p>R-Alpha Education does not process course payments in this release. If a course is paid, its provider handles enrolment and payment on the linked destination. Always review the provider’s terms before paying.</p></div>
    </section>
  </main><SiteFooter /></>;
}
