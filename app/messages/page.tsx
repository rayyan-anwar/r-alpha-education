import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { MessagesLiveRefresh } from "@/app/components/messages-live-refresh";
import { sendCourseMessage } from "./actions";
import type { SupabaseClient } from "@supabase/supabase-js";

type Props = { searchParams: Promise<{ sent?: string; error?: string }> };
type MessageRow = { id: string; course_id: string; teacher_id: string; student_id: string; sender_id: string; body: string; created_at: string; read_at: string | null };
const dateLabel = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value));

export const metadata = { title: "Teacher messages | R-Alpha Education", description: "Private course conversations between enrolled students and approved teachers." };

export default async function MessagesPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login?next=/messages");
  const userId = String(claims.claims.sub);
  const [{ data: roles }, { data: teacherProfile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("teacher_profiles").select("approved").eq("user_id", userId).maybeSingle(),
  ]);
  const isTeacher = (roles ?? []).some((row) => row.role === "teacher") && teacherProfile?.approved === true;
  const db = supabase as unknown as SupabaseClient;

  let threads: { key: string; courseId: string; courseTitle: string; teacherId: string; studentId: string; counterpart: string; messages: MessageRow[] }[] = [];

  if (isTeacher) {
    const { data: courses } = await db.from("courses").select("id,title").eq("instructor_id", userId).order("title").limit(100);
    const courseRows = courses ?? [];
    const courseIds = courseRows.map((row: { id: string }) => row.id);
    const [{ data: enrollments }, { data: messageRows }] = await Promise.all([
      courseIds.length ? db.from("course_enrollments").select("course_id,user_id").in("course_id", courseIds).in("status", ["active", "completed"]).limit(500) : Promise.resolve({ data: [] }),
      db.from("course_messages").select("id,course_id,teacher_id,student_id,sender_id,body,created_at,read_at").eq("teacher_id", userId).order("created_at", { ascending: true }).limit(1000),
    ]);
    const unreadIds = ((messageRows ?? []) as MessageRow[]).filter((message) => message.sender_id !== userId && !message.read_at).map((message) => message.id);
    if (unreadIds.length) await db.from("course_messages").update({ read_at: new Date().toISOString() }).in("id", unreadIds);
    const studentIds = [...new Set((enrollments ?? []).map((row: { user_id: string }) => row.user_id))];
    const { data: profiles } = studentIds.length ? await db.from("profiles").select("id,display_name").in("id", studentIds) : { data: [] };
    const profileMap = new Map((profiles ?? []).map((row: { id: string; display_name: string | null }) => [row.id, row.display_name || "Student"]));
    const courseMap = new Map(courseRows.map((row: { id: string; title: string }) => [row.id, row.title]));
    const grouped = new Map<string, MessageRow[]>();
    for (const message of (messageRows ?? []) as MessageRow[]) {
      const key = message.course_id + ":" + message.student_id;
      grouped.set(key, [...(grouped.get(key) ?? []), message]);
    }
    const keys = new Set<string>();
    for (const row of enrollments ?? []) keys.add(row.course_id + ":" + row.user_id);
    for (const key of grouped.keys()) keys.add(key);
    threads = [...keys].map((key) => {
      const [courseId, studentId] = key.split(":");
      return { key, courseId, courseTitle: courseMap.get(courseId) ?? "Course", teacherId: userId, studentId, counterpart: profileMap.get(studentId) ?? "Student", messages: grouped.get(key) ?? [] };
    }).sort((a, b) => (b.messages[b.messages.length - 1]?.created_at ?? "").localeCompare(a.messages[a.messages.length - 1]?.created_at ?? ""));
  } else {
    const { data: enrollments } = await db.from("course_enrollments").select("course_id").eq("user_id", userId).in("status", ["active", "completed"]).order("enrolled_at", { ascending: false }).limit(100);
    const courseIds = [...new Set((enrollments ?? []).map((row: { course_id: string }) => row.course_id))];
    const [{ data: courses }, { data: messageRows }] = await Promise.all([
      courseIds.length ? db.from("courses").select("id,title,instructor_id").in("id", courseIds) : Promise.resolve({ data: [] }),
      db.from("course_messages").select("id,course_id,teacher_id,student_id,sender_id,body,created_at,read_at").eq("student_id", userId).order("created_at", { ascending: true }).limit(1000),
    ]);
    const unreadIds = ((messageRows ?? []) as MessageRow[]).filter((message) => message.sender_id !== userId && !message.read_at).map((message) => message.id);
    if (unreadIds.length) await db.from("course_messages").update({ read_at: new Date().toISOString() }).in("id", unreadIds);
    const teacherIds = [...new Set((courses ?? []).map((row: { instructor_id: string }) => row.instructor_id))];
    const { data: teacherProfiles } = teacherIds.length ? await db.from("teacher_profiles").select("user_id,display_name").in("user_id", teacherIds) : { data: [] };
    const profileMap = new Map((teacherProfiles ?? []).map((row: { user_id: string; display_name: string }) => [row.user_id, row.display_name]));
    const grouped = new Map<string, MessageRow[]>();
    for (const message of (messageRows ?? []) as MessageRow[]) grouped.set(message.course_id, [...(grouped.get(message.course_id) ?? []), message]);
    threads = (courses ?? []).map((course: { id: string; title: string; instructor_id: string }) => ({
      key: course.id, courseId: course.id, courseTitle: course.title, teacherId: course.instructor_id,
      studentId: userId, counterpart: profileMap.get(course.instructor_id) ?? "Course teacher", messages: grouped.get(course.id) ?? [],
    }));
  }

  return <><SiteHeader /><MessagesLiveRefresh role={isTeacher ? "teacher" : "student"} userId={userId}/><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">R-ALPHA / PRIVATE MESSAGES</span><h1>Talk to your<br/><em>{isTeacher ? "learners." : "teacher."}</em></h1><p className="page-lead">{isTeacher ? "Private conversations with students enrolled in your courses." : "Ask your course teacher questions and continue the conversation in one place."}</p></section>
    {params.sent === "1" && <p className="auth-message" role="status">Message sent.</p>}
    {params.error && <p className="auth-error" role="alert">{params.error === "rate-limit" ? "You have sent several messages in a short time. Please wait a minute and try again." : "Message could not be sent. Check course enrolment and access."}</p>}
    {threads.length === 0 ? <div className="calendar-empty"><h2>No conversations yet.</h2><p>{isTeacher ? "Student conversations will appear when learners enrol in your courses." : "Enrol in a course to message its approved teacher."}</p><Link className="underlined-link" href={isTeacher ? "/teach" : "/courses"}>Continue ↗</Link></div> : threads.map((thread) => <section className="admin-calendar-section" key={thread.key}>
      <div className="section-intro compact"><div><span className="eyebrow">{thread.courseTitle}</span><h2>{thread.counterpart}</h2></div><small>Private course conversation</small></div>
      <div className="message-thread">
        {thread.messages.length ? thread.messages.map((message) => <article className={"message-bubble " + (message.sender_id === userId ? "message-mine" : "message-theirs")} key={message.id}><strong>{message.sender_id === userId ? "You" : thread.counterpart}</strong><p>{message.body}</p><small>{dateLabel(message.created_at)}{message.sender_id === userId && message.read_at ? " · Seen" : ""}</small></article>) : <p className="roadmap-footnote">No messages yet. Start the conversation below.</p>}
      </div>
      <form action={sendCourseMessage} className="admin-form-grid message-compose">
        <input type="hidden" name="courseId" value={thread.courseId}/>
        <input type="hidden" name="teacherId" value={thread.teacherId}/>
        <input type="hidden" name="studentId" value={thread.studentId}/>
        <label>Message<textarea name="body" required minLength={1} maxLength={5000} rows={3} placeholder="Write a message to your course teacher or student."/></label>
        <button className="button button-dark" type="submit">Send message ↗</button>
      </form>
    </section>)}
    <Link href="/dashboard" className="underlined-link">← Return to dashboard</Link>
  </main><SiteFooter/></>;
}
