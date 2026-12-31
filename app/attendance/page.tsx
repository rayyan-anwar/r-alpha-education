import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

export const metadata = {
  title: "Attendance | R-Alpha Education",
  description: "Review attendance records shared with your R-Alpha account.",
};

type AttendanceRecord = {
  external_record_id: string;
  class_name: string;
  section: string | null;
  subject: string;
  teacher_name: string | null;
  status: "present" | "absent" | "late" | "excused";
  session_started_at: string;
  checked_in_at: string | null;
};

const dateLabel = (value: string) => new Date(value).toLocaleString("en-IN", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
});

export default async function AttendancePage() {
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) redirect("/login?next=%2Fattendance");

  const userId = String(claims.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((item) => ["student", "admin"].includes(item.role))) redirect("/dashboard");

  const { data, error } = await supabase
    .from("campuspulse_attendance_records")
    .select("external_record_id,class_name,section,subject,teacher_name,status,session_started_at,checked_in_at")
    .eq("student_user_id", userId)
    .order("session_started_at", { ascending: false })
    .limit(100);

  const records = (data ?? []) as AttendanceRecord[];
  const present = records.filter((item) => item.status === "present" || item.status === "late").length;
  const rate = records.length ? Math.round((present / records.length) * 100) : 0;

  return <>
    <SiteHeader />
    <main id="main-content" className="page-wrap content-section">
      <section className="page-hero">
        <span className="eyebrow">STUDENT WORKSPACE / ATTENDANCE</span>
        <h1>Your attendance,<br /><em>clearly recorded.</em></h1>
        <p className="page-lead">Review attendance entries linked to your verified R-Alpha account. The originating institution remains responsible for correcting its records.</p>
      </section>
      {error ? (
        <div className="calendar-empty" role="status">
          <h2>Attendance sync is not available yet.</h2>
          <p>Your account is secure. The attendance mirror may not have been enabled for this deployment or your institution may not have linked your record.</p>
          <Link className="underlined-link" href="/coaching/student">Open coaching workspace ↗</Link>
        </div>
      ) : records.length ? <>
        <section className="account-grid" aria-label="Attendance summary">
          <article><span>RECORDED SESSIONS</span><strong>{records.length}</strong><small>Latest 100 synced records</small></article>
          <article><span>PRESENT / LATE</span><strong>{present}</strong><small>Sessions attended</small></article>
          <article><span>ATTENDANCE RATE</span><strong>{rate}%</strong><small>Based on synced records</small></article>
          <article><span>ABSENT / EXCUSED</span><strong>{records.filter((item) => item.status === "absent" || item.status === "excused").length}</strong><small>Other recorded outcomes</small></article>
        </section>
        <section className="admin-calendar-section">
          <div className="section-intro compact"><div><span className="eyebrow">LATEST RECORDS</span><h2>Class history.</h2></div><p>Times are shown in India Standard Time. Only records linked to your account are displayed.</p></div>
          <div className="command-table-wrap"><table className="command-table">
            <thead><tr><th>SESSION</th><th>CLASS / SECTION</th><th>SUBJECT</th><th>TEACHER</th><th>STATUS</th></tr></thead>
            <tbody>{records.map((item) => <tr key={item.external_record_id}>
              <td>{dateLabel(item.session_started_at)}</td>
              <td>{item.class_name}{item.section ? " / " + item.section : ""}</td>
              <td>{item.subject}</td>
              <td>{item.teacher_name ?? "Not supplied"}</td>
              <td><span className={"record-status " + (item.status === "present" || item.status === "late" ? "status-active" : "status-pending")}>{item.status.toUpperCase()}</span></td>
            </tr>)}</tbody>
          </table></div>
        </section>
      </> : <div className="calendar-empty">
        <h2>No linked attendance records yet.</h2>
        <p>When your institution links your verified email and syncs attendance, your records will appear here automatically. R-Alpha does not invent or estimate attendance.</p>
        <Link className="underlined-link" href="/coaching/student">Open coaching workspace ↗</Link>
      </div>}
    </main>
    <SiteFooter />
  </>;
}
