import { redirect } from "next/navigation";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { linkCoachingStudent } from "../actions";

export const metadata = { title: "My coaching workspace" };
type StudentLink = { id: string; full_name: string; email: string; status: string; centre_id: string; batch_id: string | null; coaching_centres: { name: string; city: string }[]; coaching_batches: { title: string }[] };
type AttendanceItem = { id: string; session_date: string; status: string; student_id: string };
type FeeItem = { id: string; student_id: string; amount_inr: number; due_date: string | null; status: string };
type AnnouncementItem = { id: string; title: string; body: string; published_at: string };
type SessionItem = { id: string; title: string; starts_at: string; ends_at: string; meeting_url: string; status: string };
type ResourceItem = { id: string; title: string; description: string; resource_type: string; resource_url: string; published_at: string };

export default async function CoachingStudentPage({ searchParams }: { searchParams: Promise<{ centre?: string; error?: string; linked?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub ? String(claims.claims.sub) : null;
  if (!userId) redirect("/login?next=%2Fcoaching%2Fstudent" + (params.centre ? "%3Fcentre%3D" + encodeURIComponent(params.centre) : ""));
  const { data: linkedRows } = await supabase.from("coaching_students").select("id,full_name,email,status,centre_id,batch_id,coaching_centres(name,city),coaching_batches(title)").eq("student_user_id", userId);
  const students = (linkedRows ?? []) as StudentLink[];
  const studentIds = students.map((item) => item.id);
  const centreIds = [...new Set(students.map((item) => item.centre_id))];
  const queryStudentIds = studentIds.length ? studentIds : ["00000000-0000-0000-0000-000000000000"];
  const queryCentreIds = centreIds.length ? centreIds : ["00000000-0000-0000-0000-000000000000"];
  const [{ data: attendance }, { data: fees }, { data: announcements }, { data: sessions }, { data: resources }] = await Promise.all([
    supabase.from("coaching_attendance").select("id,session_date,status,student_id").in("student_id", queryStudentIds).order("session_date", { ascending: false }).limit(100),
    supabase.from("coaching_fee_records").select("id,student_id,amount_inr,due_date,status").in("student_id", studentIds).order("created_at", { ascending: false }).limit(100),
    supabase.from("coaching_announcements").select("id,title,body,published_at").in("centre_id", queryCentreIds).not("published_at", "is", null).order("published_at", { ascending: false }).limit(30),
    supabase.from("coaching_live_sessions").select("id,title,starts_at,ends_at,meeting_url,status").order("starts_at", { ascending: false }).limit(50),
    supabase.from("coaching_learning_resources").select("id,title,description,resource_type,resource_url,published_at").in("centre_id", centreIds).order("published_at", { ascending: false }).limit(100),
  ]);
  const attendanceRows = (attendance ?? []) as AttendanceItem[];
  const feeRows = (fees ?? []) as FeeItem[];
  const announcementRows = (announcements ?? []) as AnnouncementItem[];
  const sessionRows = (sessions ?? []) as SessionItem[];
  const resourceRows = (resources ?? []) as ResourceItem[];
  return <><SiteHeader/><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">STUDENT / COACHING WORKSPACE</span><h1>Your coaching<br/><em>progress, together.</em></h1><p className="page-lead">Link the student record created by your coaching centre using the same email address as your signed-in R-Alpha account.</p></section>
    {params.error && <p className="coaching-alert" role="alert">{params.error}</p>}{params.linked && <p className="coaching-success" role="status">Your coaching record is linked to this account.</p>}
    {params.centre && <form className="coaching-form compact-form" action={linkCoachingStudent}><input type="hidden" name="centre_id" value={params.centre}/><strong>Link this coaching centre to your account</strong><p>The email on your R-Alpha account must match the email the centre recorded during admission.</p><button className="button button-dark" type="submit">Link my student record</button></form>}
    {students.length === 0 ? <div className="calendar-empty"><h2>No linked coaching record yet.</h2><p>Ask your coaching centre to add your admission using the email on your R-Alpha account. Then return here and use the student access link on the centre listing.</p><a className="underlined-link" href="/coaching">Find coaching centres ↗</a></div> : <>
      <div className="coaching-student-centres">{students.map((student)=><article className="coaching-centre-card" key={student.id}><span className="eyebrow">STUDENT RECORD</span><h2>{student.coaching_centres?.[0]?.name ?? "Coaching centre"}</h2><p>{student.coaching_centres?.[0]?.city ?? ""} · {student.coaching_batches?.[0]?.title ?? "No batch assigned"}</p><strong>{student.full_name}</strong><p>{student.email} · {student.status}</p><div className="coaching-student-stats"><span>{attendanceRows.filter((item)=>item.student_id===student.id).length} attendance records</span><span>{feeRows.filter((item)=>item.student_id===student.id && item.status==="due").length} fee items due</span></div></article>)}</div>
      <section className="coaching-workspace-grid"><article className="coaching-workspace-panel"><span className="eyebrow">ATTENDANCE</span><h2>Class record</h2>{attendanceRows.map((item)=><div className="coaching-workspace-row" key={item.id}><strong>{item.session_date}</strong><span>{item.status}</span></div>)}</article><article className="coaching-workspace-panel"><span className="eyebrow">FEES</span><h2>Fee status</h2>{feeRows.map((item)=><div className="coaching-workspace-row" key={item.id}><strong>₹{item.amount_inr}</strong><span>{item.due_date ?? "No due date"} · {item.status}</span></div>)}</article></section>
      <section className="coaching-workspace-panel"><span className="eyebrow">LEARNING RESOURCES</span><h2>Lessons, notes & practice</h2>{resourceRows.map((item)=><div className="coaching-workspace-row" key={item.id}><strong>{item.title}</strong><span>{item.resource_type.replaceAll("_"," ")} · {new Date(item.published_at).toLocaleDateString("en-IN")}</span><p>{item.description}</p><a href={item.resource_url} target="_blank" rel="noopener noreferrer">Open learning material ↗</a></div>)}</section><section className="coaching-workspace-grid"><article className="coaching-workspace-panel"><span className="eyebrow">ANNOUNCEMENTS</span><h2>From your centre</h2>{announcementRows.map((item)=><div className="coaching-workspace-row" key={item.id}><strong>{item.title}</strong><p>{item.body}</p><small>{new Date(item.published_at).toLocaleString("en-IN")}</small></div>)}</article><article className="coaching-workspace-panel"><span className="eyebrow">LIVE CLASSES</span><h2>Upcoming sessions</h2>{sessionRows.filter((item)=>item.status!=="cancelled").map((item)=><div className="coaching-workspace-row" key={item.id}><strong>{item.title}</strong><span>{new Date(item.starts_at).toLocaleString("en-IN")} · {item.status}</span><a href={item.meeting_url} target="_blank" rel="noopener noreferrer">Join / open meeting ↗</a></div>)}</article></section>
    </>}
  </main><SiteFooter/></>;
}
