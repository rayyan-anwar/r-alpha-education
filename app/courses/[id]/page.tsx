/* eslint-disable @next/next/no-img-element -- These images use user/provider-controlled remote URLs; keep native loading and avoid remote image-host allowlisting. */
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { YouTubeCourseDiscovery } from "@/app/components/youtube-course-discovery";
import { LessonViewTracker } from "@/app/components/lesson-view-tracker";
import { enrollFreeCourse, markLessonComplete } from "../actions";
import { toggleTeacherFollow } from "@/app/teachers/actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ enrolled?: string; lesson?: string; error?: string }> };

function getYouTubeEmbedUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be" || url.hostname.endsWith(".youtu.be")) {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? "https://www.youtube-nocookie.com/embed/" + id : null;
    }
    if (!["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    const marker = parts.findIndex((part) => part === "embed" || part === "shorts");
    const pathId = marker >= 0 ? parts[marker + 1] : null;
    const id = url.searchParams.get("v") || pathId;
    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? "https://www.youtube-nocookie.com/embed/" + id : null;
  } catch { return null; }
}

function resourceLabel(value: string) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (host.includes("youtube") || host === "youtu.be") return "Watch class on YouTube";
    if (host.includes("meet.google")) return "Join Google Meet class";
    if (host.includes("zoom.us")) return "Join Zoom class";
    if (host.includes("drive.google")) return "Open class material in Google Drive";
  } catch { /* Keep a neutral label for legacy links. */ }
  return "Open external class resource";
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: course } = await supabase.from("courses").select("title,description")
    .eq("id", id).eq("status", "published").maybeSingle();
  return { title: course ? course.title + " | R-Alpha Education" : "Course | R-Alpha Education", description: course?.description ?? "Reviewed learning course." };
}

export default async function CourseDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const notice = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const [{ data: course }, { data: claims }] = await Promise.all([
    supabase.from("courses").select("id,title,description,subject,level,delivery_mode,access_type,price_inr,enrollment_url,instructor_id")
      .eq("id", id).eq("status", "published").maybeSingle(),
    supabase.auth.getClaims(),
  ]);
  if (!course) notFound();

  const userId = claims?.claims ? String(claims.claims.sub) : null;
  const [{ data: sections }, { data: enrollment }, { data: teacher }] = await Promise.all([
    supabase.from("course_sections").select("id,title,description,position").eq("course_id", id).order("position"),
    userId ? supabase.from("course_enrollments").select("id,status").eq("user_id", userId).eq("course_id", id).maybeSingle() : Promise.resolve({ data: null }),
    course.instructor_id ? supabase.from("teacher_profiles").select("user_id,display_name,subjects,bio,tagline,avatar_url,youtube_url,instagram_url,linkedin_url,website_url,telegram_url").eq("user_id", course.instructor_id).eq("approved", true).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const { data: teacherFollow } = userId && course.instructor_id && userId !== course.instructor_id
    ? await supabase.from("teacher_follows").select("teacher_id").eq("follower_id", userId).eq("teacher_id", course.instructor_id).maybeSingle()
    : { data: null };
  const sectionIds = (sections ?? []).map((section) => section.id);
  const [{ data: lessons }, { data: progress }] = await Promise.all([
    sectionIds.length ? supabase.from("course_lessons").select("id,section_id,title,lesson_type,body_markdown,content_url,duration_minutes,position,is_preview")
      .in("section_id", sectionIds).eq("published", true).order("position") : Promise.resolve({ data: [] }),
    userId ? supabase.from("lesson_progress").select("lesson_id").eq("user_id", userId) : Promise.resolve({ data: [] }),
  ]);
  const enrolled = enrollment?.status === "active" || enrollment?.status === "completed";
  const completed = new Set((progress ?? []).map((item) => item.lesson_id));
  const visibleLessons = (lessons ?? []).filter((lesson) => enrolled || lesson.is_preview);
  const totalLessons = (lessons ?? []).length;
  const completedCount = (lessons ?? []).filter((lesson) => completed.has(lesson.id)).length;

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero">
      <span className="eyebrow">COURSE / {course.subject.toUpperCase()}</span>
      <h1>{course.title}</h1>
      <p className="page-lead">{course.description}</p>
      <div className="course-card-meta"><span>{course.level}</span><span>{course.delivery_mode.replace("_", " ")}</span><span>{teacher?.display_name ?? "Reviewed provider"}</span><strong>{course.access_type === "free" ? "Free" : "₹" + course.price_inr.toLocaleString("en-IN")}</strong></div>
    </section>
    {teacher && <section className="teacher-creator-panel">
      {teacher.avatar_url && <img className="teacher-avatar" src={teacher.avatar_url} alt={teacher.display_name + " profile"} loading="lazy"/>}
      <div className="teacher-creator-copy"><span className="eyebrow">YOUR EDUCATOR · VERIFIED PROFILE</span><h2>{teacher.display_name}</h2>
        {teacher.tagline && <p className="teacher-tagline">{teacher.tagline}</p>}<p>{teacher.bio}</p>
        <div className="teacher-social-links">{[["YouTube",teacher.youtube_url],["Instagram",teacher.instagram_url],["LinkedIn",teacher.linkedin_url],["Website",teacher.website_url],["Telegram",teacher.telegram_url]].filter((item): item is [string,string] => Boolean(item[1])).map(([label,href])=><a key={label} href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</div>
        <div className="teacher-card-actions"><Link className="underlined-link" href={"/teachers/" + teacher.user_id}>Full teacher profile ↗</Link>
          {userId !== teacher.user_id && <form action={toggleTeacherFollow}><input type="hidden" name="teacherId" value={teacher.user_id}/><input type="hidden" name="returnTo" value={"/courses/" + id}/><button className="teacher-follow-button" type="submit">{teacherFollow ? "Following · Unfollow" : "Follow teacher"}</button></form>}
        </div>
      </div>
    </section>}
    {notice.enrolled === "1" && <p className="auth-message" role="status">You are enrolled. Your learning progress will be saved to your account.</p>}
    {notice.lesson === "done" && <p className="auth-message" role="status">Lesson marked complete.</p>}
    {notice.error && <p className="auth-error" role="alert">That action could not be completed. Please sign in and try again.</p>}
    <section className="content-section">
      <YouTubeCourseDiscovery initialQuery={course.title + " " + course.subject} />
      <div className="section-intro compact"><div><span className="eyebrow">COURSE CONTENT</span><h2>Learn at<br /><em>your pace.</em></h2></div><p>{enrolled ? completedCount + " of " + totalLessons + " lessons completed." : "Preview available lessons. Enrol to access the complete course and save progress."}</p></div>
      {!enrolled && course.access_type === "free" && (userId ? <form action={enrollFreeCourse}><input type="hidden" name="courseId" value={id}/><button className="button button-dark" type="submit">Enrol for free ↗</button></form> : <Link className="button button-dark" href="/login">Sign in to enrol ↗</Link>)}
      {!enrolled && course.access_type === "paid" && <div className="status-note"><strong>Paid course</strong><p>R-Alpha does not process payments yet. The provider handles enrolment and payment on its official destination.</p><a className="underlined-link" href={course.enrollment_url} target="_blank" rel="noreferrer">Continue to provider ↗</a></div>}
      {enrolled && <><p><Link className="button button-dark" href="/assignments">View course assignments ↗</Link> <Link className="button button-dark" href="/messages">Message your teacher ↗</Link></p><p className="roadmap-footnote">Lesson views are recorded when content enters your screen and are visible to your course teacher for learning support.</p></>}
      {(sections ?? []).length === 0 ? <div className="calendar-empty"><h2>Course content is being prepared.</h2><p>The provider has not published lesson material yet. Check back later.</p></div> : (sections ?? []).map((section) => {
        const sectionLessons = visibleLessons.filter((lesson) => lesson.section_id === section.id);
        return <section className="admin-calendar-section course-module" key={section.id}>
          <h2>{section.title}</h2>{section.description && <p>{section.description}</p>}
          {sectionLessons.length === 0 ? <p className="roadmap-footnote">Lessons in this section are available after enrolment.</p> : sectionLessons.map((lesson) => <article className="admin-record course-lesson" key={lesson.id}>
            <div><span className="eyebrow">{lesson.lesson_type} · {lesson.duration_minutes ? lesson.duration_minutes + " min" : "Lesson"}</span><h3>{lesson.title}</h3>
              {enrolled && userId && <LessonViewTracker lessonId={lesson.id}/>}
              {lesson.body_markdown && <p>{lesson.body_markdown}</p>}
              {getYouTubeEmbedUrl(lesson.content_url) && <div className="lesson-video"><iframe src={getYouTubeEmbedUrl(lesson.content_url)!} title={"YouTube class: " + lesson.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>}
              {teacher && getYouTubeEmbedUrl(lesson.content_url) && <div className="lesson-creator-promo"><strong>Learn more with {teacher.display_name}</strong><Link href={"/teachers/" + teacher.user_id}>View teacher profile ↗</Link>{teacher.youtube_url && <a href={teacher.youtube_url} target="_blank" rel="noopener noreferrer">YouTube ↗</a>}{teacher.instagram_url && <a href={teacher.instagram_url} target="_blank" rel="noopener noreferrer">Instagram ↗</a>}</div>}
              {lesson.content_url && <a className="underlined-link" href={lesson.content_url} target="_blank" rel="noreferrer">{resourceLabel(lesson.content_url)} ↗</a>}
              {enrolled && completed.has(lesson.id) && <small>Completed</small>}
            </div>
            {enrolled && !completed.has(lesson.id) && <form action={markLessonComplete}><input type="hidden" name="lessonId" value={lesson.id}/><input type="hidden" name="courseId" value={id}/><button type="submit">Mark complete</button></form>}
          </article>)}
        </section>;
      })}
    </section>
    <Link className="underlined-link" href="/courses">← Back to courses</Link>
  </main><SiteFooter /></>;
}
