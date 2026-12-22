import Link from "next/link";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createCourseAssignment, gradeCourseSubmission, submitCourseAssignment } from "./actions";

type Props = { searchParams: Promise<{ created?: string; submitted?: string; graded?: string; error?: string }> };

export const metadata = {
  title: "Assignments | R-Alpha Education",
  description: "Coursework, student submissions and teacher feedback.",
};

function dateLabel(value: string | null) {
  if (!value) return "No deadline";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default async function AssignmentsPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login?next=/assignments");
  const userId = String(claims.claims.sub);
  const [{ data: roles }, { data: profile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("teacher_profiles").select("approved").eq("user_id", userId).maybeSingle(),
  ]);
  const isTeacher = (roles ?? []).some((role) => role.role === "teacher") && profile?.approved === true;
  const db = supabase as unknown as SupabaseClient;
  const { data: assignments } = await db.from("course_assignments")
    .select("id,course_id,title,instructions,due_at,max_score,status,created_at")
    .order("due_at", { ascending: true, nullsFirst: false }).limit(100);
  const courseIds = [...new Set((assignments ?? []).map((item: { course_id: string }) => item.course_id))];
  const [{ data: courses }, { data: ownSubmissions }] = await Promise.all([
    courseIds.length ? supabase.from("courses").select("id,title").in("id", courseIds) : Promise.resolve({ data: [] }),
    db.from("assignment_submissions").select("id,assignment_id,status,score,feedback,submitted_at,student_id")
      .eq("student_id", userId).limit(100),
  ]);
  const courseNames = new Map((courses ?? []).map((course) => [course.id, course.title]));
  const submittedIds = new Set((ownSubmissions ?? []).map((item: { assignment_id: string }) => item.assignment_id));
  const assignmentIds = (assignments ?? []).map((item: { id: string }) => item.id);
  const { data: teacherSubmissions } = isTeacher && assignmentIds.length
    ? await db.from("assignment_submissions").select("id,assignment_id,student_id,answer_text,attachment_url,status,score,feedback,submitted_at")
      .in("assignment_id", assignmentIds).order("submitted_at", { ascending: false }).limit(200)
    : { data: [] };

  const { data: teacherCourses } = isTeacher
    ? await supabase.from("courses").select("id,title").eq("instructor_id", userId).order("title").limit(100)
    : { data: [] };

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero">
      <span className="eyebrow">COURSEWORK / CLASSROOM</span>
      <h1>Assignments<br /><em>and feedback.</em></h1>
      <p className="page-lead">A shared coursework space for teacher instructions, student submissions and scored feedback.</p>
    </section>
    {params.created === "1" && <p className="auth-message" role="status">Assignment published to enrolled students.</p>}
    {params.submitted === "1" && <p className="auth-message" role="status">Your submission has been recorded.</p>}
    {params.graded === "1" && <p className="auth-message" role="status">Feedback and score saved.</p>}
    {params.error && <p className="auth-error" role="alert">The action could not be completed. Check permissions, deadline and entered values.</p>}

    {isTeacher && <section className="admin-form">
      <h2>Create coursework</h2>
      <p className="auth-lead">Only approved teachers can publish assignments for courses assigned to them.</p>
      {(teacherCourses ?? []).length === 0 ? <p className="admin-empty">No courses are assigned to your teacher account yet.</p> : <form action={createCourseAssignment} className="admin-form-grid">
        <label>Course<select name="courseId" required defaultValue=""><option value="" disabled>Select your course</option>{(teacherCourses ?? []).map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
        <label>Assignment title<input name="title" required minLength={3} maxLength={160}/></label>
        <label>Instructions<textarea name="instructions" rows={4} maxLength={12000}/></label>
        <label>Deadline<input name="dueAt" type="datetime-local"/></label>
        <label>Maximum score<input name="maxScore" type="number" min="1" max="100000" step="0.5" defaultValue="100" required/></label>
        <button className="button button-dark" type="submit">Publish assignment ↗</button>
      </form>}
    </section>}

    <section className="admin-calendar-section">
      <div className="section-intro compact"><div><span className="eyebrow">ACTIVE COURSEWORK</span><h2>What needs<br/><em>your attention.</em></h2></div><p>Assignments are visible to students enrolled in the relevant course. Submission and grading permissions are enforced in the database.</p></div>
      {(assignments ?? []).length === 0 ? <div className="calendar-empty"><h2>No assignments yet.</h2><p>Published coursework will appear here when a teacher creates it for an enrolled course.</p></div> : (assignments ?? []).map((assignment: { id: string; course_id: string; title: string; instructions: string; due_at: string | null; max_score: number; status: string }) => {
        const own = (ownSubmissions ?? []).find((item: { assignment_id: string }) => item.assignment_id === assignment.id);
        const submissions = (teacherSubmissions ?? []).filter((item: { assignment_id: string }) => item.assignment_id === assignment.id);
        return <article className="admin-record" key={assignment.id}>
          <div>
            <span className="eyebrow">{courseNames.get(assignment.course_id) ?? "Course"} · {dateLabel(assignment.due_at)}</span>
            <h3>{assignment.title}</h3>
            {assignment.instructions && <p>{assignment.instructions}</p>}
            <p>Maximum score: {Number(assignment.max_score).toLocaleString("en-IN")}</p>
            {own && <p className="auth-message">Your submission: {own.status}{own.score !== null ? " · Score: " + own.score : ""}{own.feedback ? " · Feedback: " + own.feedback : ""}</p>}
          </div>
          {!isTeacher && !own && <form action={submitCourseAssignment} className="admin-form-grid">
            <input type="hidden" name="assignmentId" value={assignment.id}/>
            <label>Your answer<textarea name="answerText" rows={4} maxLength={30000} placeholder="Write your answer or submission summary."/></label>
            <label>HTTPS attachment link<input name="attachmentUrl" type="url" placeholder="https://..."/></label>
            <button className="button button-dark" type="submit">Submit coursework ↗</button>
          </form>}
          {isTeacher && <div className="admin-calendar-section">
            <p className="eyebrow">{submissions.length} SUBMISSION{submissions.length === 1 ? "" : "S"}</p>
            {submissions.map((submission: { id: string; student_id: string; answer_text: string; attachment_url: string | null; score: number | null; feedback: string | null; status: string }) => <form key={submission.id} action={gradeCourseSubmission} className="admin-record admin-form-grid">
              <input type="hidden" name="submissionId" value={submission.id}/>
              <p>Student reference: {submission.student_id.slice(0, 8)} · {submission.status}</p>
              {submission.answer_text && <p>{submission.answer_text}</p>}
              {submission.attachment_url && <a className="underlined-link" href={submission.attachment_url} target="_blank" rel="noreferrer">Open attachment ↗</a>}
              <label>Score<input name="score" type="number" min="0" max={assignment.max_score} step="0.5" defaultValue={submission.score ?? ""} required/></label>
              <label>Feedback<textarea name="feedback" rows={3} maxLength={12000} defaultValue={submission.feedback ?? ""}/></label>
              <button className="button button-dark" type="submit">Save grade and feedback ↗</button>
            </form>)}
          </div>}
        </article>;
      })}
    </section>
    <Link href="/learn" className="underlined-link">← Return to learning hub</Link>
  </main><SiteFooter/></>;
}
