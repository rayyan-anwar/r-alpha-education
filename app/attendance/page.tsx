import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

type AttendanceRow = {
  external_record_id: string;
  student_name: string;
  student_roll_number: string | null;
  teacher_name: string | null;
  class_name: string;
  section: string | null;
  subject: string;
  status: "present" | "absent" | "late" | "excused";
  session_started_at: string;
  checked_in_at: string | null;
};

function attendancePercent(rows: AttendanceRow[]) {
  const countable = rows.filter((row) => row.status !== "excused");
  if (!countable.length) return 0;
  const attended = countable.filter((row) => row.status === "present" || row.status === "late").length;
  return Math.round((attended / countable.length) * 100);
}

function statusLabel(status: AttendanceRow["status"]) {
  return status === "late" ? "Late" : status === "excused" ? "Excused" : status === "present" ? "Present" : "Absent";
}

export const metadata = {
  title: "Attendance & lecture history | R-Alpha Education",
  description: "Review CampusPulse attendance, subject-wise participation and lecture history.",
};

export default async function AttendancePage() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");

  const userId = String(claims.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  const roleNames = (roles ?? []).map((row) => row.role);
  const isTeacher = roleNames.includes("teacher");
  const isAdmin = roleNames.includes("admin");
  const { data } = await supabase.from("campuspulse_attendance_records")
    .select("external_record_id,student_name,student_roll_number,teacher_name,class_name,section,subject,status,session_started_at,checked_in_at")
    .order("session_started_at", { ascending: false })
    .limit(500);

  const records = (data ?? []) as AttendanceRow[];
  const present = records.filter((row) => row.status === "present").length;
  const late = records.filter((row) => row.status === "late").length;
  const absent = records.filter((row) => row.status === "absent").length;
  const percent = attendancePercent(records);
  const subjectStats = new Map<string, AttendanceRow[]>();
  for (const record of records) {
    subjectStats.set(record.subject, [...(subjectStats.get(record.subject) ?? []), record]);
  }
  const subjects = [...subjectStats.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const monthStats = new Map<string, AttendanceRow[]>();
  for (const record of records) {
    const date = new Date(record.session_started_at);
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).format(date);
    monthStats.set(key, [...(monthStats.get(key) ?? []), record]);
  }
  const months = [...monthStats.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  const studentStats = new Map<string, AttendanceRow[]>();
  for (const record of records) {
    const key = record.student_roll_number || record.student_name;
    studentStats.set(key, [...(studentStats.get(key) ?? []), record]);
  }
  const students = [...studentStats.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return <>
    <SiteHeader />
    <main id="main-content" className="page-wrap content-section attendance-page">
      <section className="page-hero">
        <span className="eyebrow">CAMPUSPULSE / ATTENDANCE INTELLIGENCE</span>
        <h1>Every class.<br /><em>Accounted for.</em></h1>
        <p className="page-lead">{isAdmin ? "College-wide attendance records synchronized from CampusPulse." : isTeacher ? "Review the attendance of students in your assigned classes." : "Your lecture-by-lecture attendance history, with a clear view of your participation."}</p>
      </section>

      <div className="attendance-topline">
        <div><span className="eyebrow">ATTENDANCE SUMMARY</span><p>Based on synchronized CampusPulse records. Excused sessions are excluded from the percentage.</p></div>
        <Link className="attendance-source-link" href="https://campuspulse-3l7y9h60g-rayyan-c818.vercel.app/" target="_blank" rel="noreferrer">Open CampusPulse ↗</Link>
      </div>

      {records.length ? <>
        <section className="attendance-metrics" aria-label="Attendance summary">
          <article><span>ATTENDANCE RATE</span><strong>{percent}%</strong><small>{records.length} lecture records</small></article>
          <article><span>PRESENT</span><strong>{present}</strong><small>Attended on time</small></article>
          <article><span>LATE</span><strong>{late}</strong><small>Checked in late / corrected</small></article>
          <article><span>ABSENT</span><strong>{absent}</strong><small>Missed sessions</small></article>
        </section>

        {(isTeacher || isAdmin) && <section className="attendance-students">
          <div className="attendance-section-heading"><span className="eyebrow">STUDENT-WISE SUMMARY</span><h2>How each student is doing.</h2></div>
          <div className="attendance-student-grid">
            {students.map(([student, studentRows]) => <article key={student}>
              <div><strong>{studentRows[0].student_name}</strong><span>{attendancePercent(studentRows)}%</span></div>
              <small>{studentRows[0].student_roll_number || "Roll number not synced"} · {studentRows[0].class_name}</small>
              <div className="attendance-track"><span style={{ width: attendancePercent(studentRows) + "%" }} /></div>
              <small>{studentRows.filter((row) => row.status === "present").length} present · {studentRows.filter((row) => row.status === "late").length} late · {studentRows.filter((row) => row.status === "absent").length} absent</small>
            </article>)}
          </div>
        </section>}

        <section className="attendance-subjects">
          <div className="attendance-section-heading"><span className="eyebrow">SUBJECT BREAKDOWN</span><h2>Consistency, by subject.</h2></div>
          <div className="attendance-subject-grid">
            {subjects.map(([subject, subjectRows]) => <article key={subject}>
              <div><strong>{subject}</strong><span>{attendancePercent(subjectRows)}%</span></div>
              <div className="attendance-track"><span style={{ width: attendancePercent(subjectRows) + "%" }} /></div>
              <small>{subjectRows.filter((row) => row.status === "present" || row.status === "late").length} attended of {subjectRows.filter((row) => row.status !== "excused").length} counted lectures</small>
            </article>)}
          </div>
        </section>

        <section className="attendance-months">
          <div className="attendance-section-heading"><span className="eyebrow">MONTHLY TREND</span><h2>How your attendance is moving.</h2></div>
          <div className="attendance-month-grid">
            {months.slice(0, 12).map(([month, monthRows]) => <article key={month}>
              <div><strong>{new Date(month + "-01T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}</strong><span>{attendancePercent(monthRows)}%</span></div>
              <div className="attendance-track"><span style={{ width: attendancePercent(monthRows) + "%" }} /></div>
              <small>{monthRows.length} lecture records · {monthRows.filter((row) => row.status === "absent").length} absent</small>
            </article>)}
          </div>
        </section>

        <section className="attendance-history">
          <div className="attendance-section-heading"><span className="eyebrow">LECTURE REGISTER / LATEST 500 RECORDS</span><h2>{isTeacher || isAdmin ? "Your class register." : "When you attended."}</h2></div>
          <div className="attendance-table-wrap">
            <table>
              <thead><tr>{isTeacher || isAdmin ? <><th>Student</th><th>Roll no.</th></> : null}<th>Lecture / class</th><th>Subject</th>{isTeacher || isAdmin ? <th>Teacher</th> : null}<th>Date & time</th><th>Check-in</th><th>Status</th></tr></thead>
              <tbody>{records.map((row) => <tr key={row.external_record_id}>
                {isTeacher || isAdmin ? <><td>{row.student_name}</td><td>{row.student_roll_number || "—"}</td></> : null}
                <td><strong>{row.class_name}{row.section ? " · " + row.section : ""}</strong></td>
                <td>{row.subject}</td>
                {isTeacher || isAdmin ? <td>{row.teacher_name || "—"}</td> : null}
                <td>{new Date(row.session_started_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</td>
                <td>{row.checked_in_at ? new Date(row.checked_in_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—"}</td>
                <td><span className={"attendance-status attendance-status-" + row.status}>{statusLabel(row.status)}</span></td>
              </tr>)}</tbody>
            </table>
          </div>
        </section>
      </> : <section className="attendance-empty">
        <span className="eyebrow">NO SYNCHRONIZED RECORDS YET</span>
        <h2>Your attendance will appear here.</h2>
        <p>Once your CampusPulse account uses the same verified email as this R-Alpha Education account and the secure integration is configured, your lecture history and attendance analysis will show here. CampusPulse remains the source of truth for check-ins and corrections.</p>
        <Link className="button button-dark" href="https://campuspulse-3l7y9h60g-rayyan-c818.vercel.app/" target="_blank" rel="noreferrer">Open CampusPulse <span>↗</span></Link>
      </section>}
      <p className="attendance-footnote">Attendance is synchronized from CampusPulse. This page is a reporting view; check-ins, corrections and official monthly registers remain managed in CampusPulse.</p>
    </main>
    <SiteFooter />
  </>;
}
