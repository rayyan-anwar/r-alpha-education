import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { submitTeacherCourse, updateTeacherPublicProfile } from "./actions";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createTeacherLesson, createTeacherSection } from "./content-actions";

type Props = { searchParams: Promise<{ submitted?: string; "content-saved"?: string; error?: string; "profile-saved"?: string; "profile-error"?: string }> };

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
    supabase.from("teacher_profiles").select("display_name,subjects,bio,tagline,avatar_url,youtube_url,instagram_url,linkedin_url,website_url,telegram_url").eq("user_id", userId).eq("approved", true).maybeSingle(),
    supabase.from("courses").select("id,title,subject,level,access_type,price_inr,status,delivery_mode,created_at")
      .eq("instructor_id", userId).order("created_at", { ascending: false }).limit(50),
  ]);
  if (!profile) redirect("/teach/apply");
  const db = supabase as unknown as SupabaseClient;
  const courseIds = (courses ?? []).map((course) => course.id);
  const { data: sections } = courseIds.length
    ? await db.from("course_sections").select("id,course_id,title,description,position").in("course_id", courseIds).order("position")
    : { data: [] };
  const sectionIds = (sections ?? []).map((section: { id: string }) => section.id);
  const { data: lessons } = sectionIds.length
    ? await db.from("course_lessons").select("id,section_id,title,lesson_type,body_markdown,content_url,duration_minutes,position,published").in("section_id", sectionIds).order("position")
    : { data: [] };

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">R-ALPHA KNOWLEDGE ARCHITECT <strong className="teacher-role-bracket">[TEACHER]</strong></span><h1>Your teaching<br /><em>workspace.</em></h1><p className="page-lead">Welcome, {profile.display_name}. Submit a course for editorial review and track its publication status here.</p></section>
    <section className="teacher-control-overview">
      <div className="teacher-control-grid">
        <article><span>YOUR COURSES</span><strong>{(courses ?? []).length}</strong><small>Courses you have submitted</small></article>
        <article><span>IN REVIEW</span><strong>{(courses ?? []).filter((course) => course.status === "in_review" || course.status === "pending").length}</strong><small>Waiting for editorial review</small></article>
        <article><span>PUBLISHED</span><strong>{(courses ?? []).filter((course) => course.status === "published").length}</strong><small>Visible in the course directory</small></article>
      </div>
      <div className="teacher-control-actions">
        <Link className="button button-dark" href="/practice#question-banks">Manage question banks and tests ↗</Link>
        <Link className="button button-dark" href="/teach/payroll">My compensation and payslips ↗</Link>
        <Link className="underlined-link" href="/courses">View public course directory ↗</Link>
      </div>
      <p className="roadmap-footnote">Teacher controls are grouped below: submit courses, organise sections, add lessons, and prepare question banks. New material remains a draft until the editorial review process publishes it.</p>
    </section>
    {params["profile-saved"] === "1" && <p className="auth-message" role="status">Your public educator profile has been updated.</p>}
    {params["profile-error"] === "1" && <p className="auth-error" role="alert">Profile update failed. Check the HTTPS links and try again.</p>}
    <section className="teacher-profile-editor admin-form">
      <span className="eyebrow">CREATOR PROFILE</span><h2>Your public educator identity</h2>
      <p className="auth-lead">These details appear beside your lessons and in the approved teacher directory. Only HTTPS links from the matching platform are accepted.</p>
      <form action={updateTeacherPublicProfile} className="admin-form-grid">
        <label>Display name<input name="displayName" required maxLength={120} defaultValue={profile.display_name}/></label>
        <label>Short tagline<input name="tagline" maxLength={160} defaultValue={profile.tagline ?? ""} placeholder="e.g. Making mathematics clear and practical"/></label>
        <label>Profile image URL<input name="avatarUrl" type="url" defaultValue={profile.avatar_url ?? ""} placeholder="https://..."/></label>
        <label>About you<textarea name="bio" required maxLength={1600} rows={4} defaultValue={profile.bio}/></label>
        <label>YouTube channel<input name="youtubeUrl" type="url" defaultValue={profile.youtube_url ?? ""} placeholder="https://youtube.com/@yourchannel"/></label>
        <label>Instagram profile<input name="instagramUrl" type="url" defaultValue={profile.instagram_url ?? ""} placeholder="https://instagram.com/yourprofile"/></label>
        <label>LinkedIn profile<input name="linkedinUrl" type="url" defaultValue={profile.linkedin_url ?? ""} placeholder="https://linkedin.com/in/yourprofile"/></label>
        <label>Personal website<input name="websiteUrl" type="url" defaultValue={profile.website_url ?? ""} placeholder="https://yourwebsite.com"/></label>
        <label>Telegram channel or profile<input name="telegramUrl" type="url" defaultValue={profile.telegram_url ?? ""} placeholder="https://t.me/yourchannel"/></label>
        <button className="button button-dark" type="submit">Save public profile ↗</button>
      </form>
      <p className="roadmap-footnote">Your public profile is visible only while your teacher approval remains active. Never add private phone numbers or sensitive identity documents here.</p>
    </section>
    {params.submitted === "1" && <p className="auth-message" role="status">Course draft submitted. An editor will review it before it appears publicly.</p>}
    {params["content-saved"] === "1" && <p className="auth-message" role="status">Curriculum draft saved. An editor must review and publish lessons before students can access them.</p>}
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
      {(courses ?? []).length === 0 ? <div className="admin-empty">You have not submitted a course yet.</div> : (courses ?? []).map((course) => {
        const courseSections = (sections ?? []).filter((section: { course_id: string }) => section.course_id === course.id);
        return <article className="admin-record" key={course.id}>
          <div><span className="eyebrow">{course.status.replace("_"," ")}</span><h3>{course.title}</h3><p>{course.subject} · {course.level} · {course.delivery_mode.replace("_"," ")}</p><p>{course.access_type === "free" ? "Free" : `₹${course.price_inr.toLocaleString("en-IN")}`}</p></div>
          <section className="teacher-curriculum">
            <h3>Course curriculum</h3>
            <p className="auth-lead">Create sections and add recorded videos, external learning links or written lessons. New content stays private until an editor reviews and publishes it.</p>
            <form action={createTeacherSection} className="admin-form-grid">
              <input type="hidden" name="courseId" value={course.id}/>
              <label>Section title<input name="sectionTitle" required maxLength={180} placeholder="Module 1: Foundations"/></label>
              <label>Section description<textarea name="sectionDescription" rows={2} maxLength={800}/></label>
              <label>Position<input name="sectionPosition" type="number" min="0" max="500" defaultValue={courseSections.length}/></label>
              <button className="button button-dark" type="submit">Add section ↗</button>
            </form>
            {courseSections.map((section: { id: string; title: string; description: string }) => {
              const sectionLessons = (lessons ?? []).filter((lesson: { section_id: string }) => lesson.section_id === section.id);
              return <div className="teacher-section" key={section.id}>
                <div><span className="eyebrow">SECTION</span><h4>{section.title}</h4>{section.description && <p>{section.description}</p>}</div>
                {sectionLessons.map((lesson: { id: string; title: string; lesson_type: string; content_url: string | null; duration_minutes: number; published: boolean }) => <p className="teacher-lesson" key={lesson.id}>{lesson.title} · {lesson.lesson_type} · {lesson.duration_minutes} min · {lesson.published ? "Published" : "Draft awaiting review"}</p>)}
                <form action={createTeacherLesson} className="admin-form-grid">
                  <input type="hidden" name="courseId" value={course.id}/>
                  <input type="hidden" name="sectionId" value={section.id}/>
                  <label>Lesson title<input name="lessonTitle" required maxLength={180}/></label>
                  <label>Lesson type<select name="lessonType" defaultValue="video"><option value="video">Recorded video</option><option value="text">Written lesson</option><option value="external">External resource</option></select></label>
                  <label>Video / resource URL<input name="lessonUrl" type="url" placeholder="https://..."/></label>
                  <label>Lesson notes<textarea name="lessonBody" rows={3} maxLength={12000}/></label>
                  <label>Duration in minutes<input name="lessonDuration" type="number" min="0" max="600" defaultValue="0"/></label>
                  <label>Position<input name="lessonPosition" type="number" min="0" max="1000" defaultValue={sectionLessons.length}/></label>
                  <button className="button button-dark" type="submit">Save lesson draft ↗</button>
                </form>
              </div>;
            })}
          </section>
        </article>;
      })}
    </section>
    <Link href="/dashboard" className="underlined-link">Return to dashboard</Link>
  </main><SiteFooter /></>;
}
