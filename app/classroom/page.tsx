import Link from "next/link";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { askCourseDoubt, replyToCourseDoubt, scheduleLiveSession, updateCourseDoubtStatus, updateLiveSessionStatus } from "./actions";

type Props = { searchParams: Promise<Record<string, string | undefined>> };
const dateLabel = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value));

export const metadata = {
  title: "Live classroom and doubts | R-Alpha Education",
  description: "Join scheduled course sessions, ask questions and receive teacher support.",
};

export default async function ClassroomPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login?next=/classroom");
  const userId = String(claims.claims.sub);
  const db = supabase as unknown as SupabaseClient;
  const [{ data: roles }, { data: profile }, { data: enrollments }, { data: teacherCourses }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("teacher_profiles").select("approved").eq("user_id", userId).maybeSingle(),
    supabase.from("course_enrollments").select("course_id").eq("user_id", userId).eq("status", "active"),
    supabase.from("courses").select("id,title").eq("instructor_id", userId).order("title").limit(100),
  ]);
  const isTeacher = (roles ?? []).some((role) => role.role === "teacher") && profile?.approved === true;
  const studentCourseIds = (enrollments ?? []).map((row) => row.course_id);
  const [{ data: sessions }, { data: doubts }] = await Promise.all([
    db.from("course_live_sessions").select("id,course_id,title,description,starts_at,ends_at,meeting_url,status,teacher_id")
      .order("starts_at", { ascending: true }).limit(100),
    db.from("course_doubts").select("id,course_id,student_id,title,question,status,created_at")
      .order("created_at", { ascending: false }).limit(100),
  ]);
  const visibleCourseIds = [...new Set([...(teacherCourses ?? []).map((c) => c.id), ...studentCourseIds])];
  const { data: courses } = visibleCourseIds.length
    ? await supabase.from("courses").select("id,title").in("id", visibleCourseIds)
    : { data: [] };
  const courseNames = new Map((courses ?? []).map((course) => [course.id, course.title]));
  const doubtIds = (doubts ?? []).map((d) => d.id);
  const { data: replies } = doubtIds.length
    ? await db.from("course_doubt_replies").select("id,doubt_id,author_id,body,created_at")
      .in("doubt_id", doubtIds).order("created_at", { ascending: true }).limit(300)
    : { data: [] };
  const enrolledCourses = (courses ?? []).filter((course) => studentCourseIds.includes(course.id));
  // This page is a dynamically rendered server component; the timestamp is intentionally read at request time.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const upcoming = (sessions ?? []).filter((session) => (session.status === "scheduled" || session.status === "live") && new Date(session.ends_at).getTime() >= now);
  const past = (sessions ?? []).filter((session) => session.status === "completed" || session.status === "cancelled" || new Date(session.ends_at).getTime() < now);

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero">
      <span className="eyebrow">CLASSROOM / LIVE LEARNING</span>
      <h1>Learn together.<br/><em>Ask without hesitation.</em></h1>
      <p className="page-lead">A single space for live class links, course questions and teacher replies. Sessions open a trusted external meeting provider in a new tab; video, audio and screen sharing are provided by that service.</p>
    </section>
    {params.scheduled === "1" && <p className="auth-message" role="status">Live session scheduled.</p>}
    {params.doubt === "1" && <p className="auth-message" role="status">Your question has been posted to the course.</p>}
    {params.replied === "1" && <p className="auth-message" role="status">Reply posted.</p>}
    {params.status === "1" && <p className="auth-message" role="status">Question status updated.</p>}
    {params["session-status"] === "1" && <p className="auth-message" role="status">Session status updated.</p>}
    {params.error && <p className="auth-error" role="alert">The action could not be completed. Check your course access, teacher approval and entered details.</p>}

    {isTeacher && <section className="admin-form">
      <h2>Schedule a live class</h2>
      <p className="auth-lead">Approved teachers can schedule sessions for courses they own. Use a Zoom, Google Meet, Microsoft Teams, Webex, Jitsi Meet or Whereby link. Other domains are blocked to protect students from unsafe meeting links.</p>
      {(teacherCourses ?? []).length === 0 ? <p className="admin-empty">No courses are assigned to this teacher account yet.</p> : <form action={scheduleLiveSession} className="admin-form-grid">
        <label>Course<select name="courseId" defaultValue="" required><option value="" disabled>Select your course</option>{(teacherCourses ?? []).map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
        <label>Session title<input name="title" minLength={3} maxLength={180} required placeholder="e.g. Data Structures: Trees"/></label>
        <label>Session notes<textarea name="description" rows={3} maxLength={5000} placeholder="Topics, preparation and materials."/></label>
        <label>Starts at<input type="datetime-local" name="startsAt" required/></label>
        <label>Ends at<input type="datetime-local" name="endsAt" required/></label>
        <label>Time zone<select name="timeZone" defaultValue="Asia/Kolkata"><option value="Asia/Kolkata">India Standard Time (IST)</option><option value="UTC">UTC</option></select></label>
        <label>Meeting URL<input type="url" name="meetingUrl" required placeholder="https://meet.google.com/..."/></label>
        <button className="button button-dark" type="submit">Schedule session ↗</button>
      </form>}
    </section>}

    {!isTeacher && <section className="admin-form">
      <h2>Ask your teacher</h2>
      {enrolledCourses.length === 0 ? <p className="admin-empty">Enroll in a course to post questions and access its classroom.</p> : <form action={askCourseDoubt} className="admin-form-grid">
        <label>Course<select name="courseId" required defaultValue=""><option value="" disabled>Select an enrolled course</option>{enrolledCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
        <label>Question title<input name="title" required minLength={3} maxLength={180} placeholder="What do you need help with?"/></label>
        <label>Explain your doubt<textarea name="question" required minLength={5} maxLength={12000} rows={5} placeholder="Include the topic, what you tried and where you got stuck."/></label>
        <button className="button button-dark" type="submit">Post question ↗</button>
      </form>}
    </section>}

    <section className="admin-calendar-section">
      <div className="section-intro compact"><div><span className="eyebrow">UPCOMING SESSIONS</span><h2>Next in your<br/><em>classroom.</em></h2></div><p>Session dates are displayed in India Standard Time. Meeting providers open in a new tab.</p></div>
      {upcoming.length === 0 ? <div className="calendar-empty"><h2>No live sessions scheduled.</h2><p>When a teacher schedules a class for an enrolled course, it appears here.</p></div> : upcoming.map((session) => <article className="admin-record" key={session.id}>
        <div><span className="eyebrow">{courseNames.get(session.course_id) ?? "Course"} · {session.status.toUpperCase()}</span><h3>{session.title}</h3><p>{dateLabel(session.starts_at)} – {dateLabel(session.ends_at)}</p>{session.description && <p>{session.description}</p>}</div>
        <div className="admin-form-grid"><a className="button button-dark" href={session.meeting_url} target="_blank" rel="noopener noreferrer">Open meeting ↗</a>{isTeacher && <form action={updateLiveSessionStatus}><input type="hidden" name="sessionId" value={session.id}/><label>Session status<select name="status" defaultValue={session.status}><option value="scheduled">Scheduled</option><option value="live">Live now</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label><button className="button button-dark" type="submit">Update session</button></form>}</div>
      </article>)}
    </section>

    <section className="admin-calendar-section">
      <div className="section-intro compact"><div><span className="eyebrow">COURSE QUESTIONS</span><h2>Questions and<br/><em>teacher replies.</em></h2></div><p>Students see their own questions. Approved teachers see questions for their courses and can reply or close a thread.</p></div>
      {(doubts ?? []).length === 0 ? <div className="calendar-empty"><h2>No questions yet.</h2><p>Course questions will appear here after a student posts one.</p></div> : (doubts ?? []).map((doubt) => <article className="admin-record" key={doubt.id}>
        <div><span className="eyebrow">{courseNames.get(doubt.course_id) ?? "Course"} · {doubt.status.toUpperCase()}</span><h3>{doubt.title}</h3><p>{doubt.question}</p><p className="auth-lead">Student reference: {doubt.student_id.slice(0,8)} · {dateLabel(doubt.created_at)}</p>
          {(replies ?? []).filter((reply) => reply.doubt_id === doubt.id).map((reply) => <div className="admin-record" key={reply.id}><p className="eyebrow">{reply.author_id === userId ? "YOU" : "REPLY"} · {dateLabel(reply.created_at)}</p><p>{reply.body}</p></div>)}
        </div>
        <div className="admin-form-grid">
          <form action={replyToCourseDoubt}><input type="hidden" name="doubtId" value={doubt.id}/><label>Reply<textarea name="body" rows={3} required maxLength={12000}/></label><button className="button button-dark" type="submit">Send reply ↗</button></form>
          {isTeacher && <form action={updateCourseDoubtStatus}><input type="hidden" name="doubtId" value={doubt.id}/><label>Question status<select name="status" defaultValue={doubt.status}><option value="open">Open</option><option value="answered">Answered</option><option value="closed">Closed</option></select></label><button className="button button-dark" type="submit">Update status</button></form>}
        </div>
      </article>)}
    </section>
    <section className="admin-calendar-section"><span className="eyebrow">PAST SESSIONS</span>{past.length === 0 ? <p>No completed sessions yet.</p> : past.map((session) => <article className="admin-record" key={session.id}><div><h3>{session.title}</h3><p>{courseNames.get(session.course_id) ?? "Course"} · {dateLabel(session.starts_at)}</p></div><span>{session.status}</span></article>)}</section>
    <Link href="/learn" className="underlined-link">← Return to learning hub</Link>
  </main><SiteFooter/></>;
}
