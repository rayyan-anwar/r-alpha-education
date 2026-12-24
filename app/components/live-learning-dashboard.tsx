"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

type Course = { id: string; title: string; subject: string; status?: string; enrolled_at?: string; enrollment_status?: string };
type Student = { id: string; user_id: string; display_name: string | null; state: string | null; education_level: string | null; course_title: string };
type Assignment = { id: string; title: string; course_title: string; due_at: string | null; status: string };
type Submission = { id: string; assignment_id: string; assignment_title: string; student_name: string; status: string; score: number | null; submitted_at: string };
type Attempt = { id: string; score: number; max_score: number; correct_answers: number; wrong_answers: number; completed_at: string };
type ContentView = { id: string; lesson_title: string; course_title: string; student_name: string; view_count: number; first_viewed_at: string; last_viewed_at: string };
type Props = {
  role: "student" | "teacher";
  userId: string;
  courses: Course[];
  students: Student[];
  assignments: Assignment[];
  submissions: Submission[];
  attempts: Attempt[];
  contentViews: ContentView[];
  lessonsCompleted: number;
  totalSubmissions: number;
};

const dateLabel = (value?: string | null) => value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Not set";
const scoreLabel = (score: number | null) => score === null ? "Awaiting review" : String(score);

export function LiveLearningDashboard(props: Props) {
  const router = useRouter();
  const hasSupabaseConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const [connection, setConnection] = useState<"connecting" | "live" | "offline">(hasSupabaseConfig ? "connecting" : "offline");
  const [lastSync, setLastSync] = useState(hasSupabaseConfig ? "Loading live connection…" : "Live connection is not configured");
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const updateClock = () => setClock(new Date().toLocaleTimeString("en-IN", { hour12: false }));
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;

    const supabase = createBrowserClient(url, key);
    const channel = supabase.channel("learning-dashboard-" + props.userId);
    let refreshTimer: number | undefined;
    const onChange = () => {
      setLastSync("Updated " + new Date().toLocaleTimeString("en-IN"));
      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => router.refresh(), 300);
    };

    const tables = props.role === "teacher"
      ? [
          ["courses", "instructor_id"],
          ["course_enrollments", null],
          ["course_assignments", "teacher_id"],
          ["assignment_submissions", null],
          ["profiles", null],
          ["lesson_views", null],
        ] as const
      : [
          ["course_enrollments", "user_id"],
          ["course_assignments", null],
          ["assignment_submissions", "student_id"],
          ["quiz_attempts", "user_id"],
          ["lesson_progress", "user_id"],
        ] as const;

    for (const [table, filterColumn] of tables) {
      const config: { event: "*"; schema: "public"; table: string; filter?: string } = {
        event: "*",
        schema: "public",
        table,
      };
      if (filterColumn) config.filter = filterColumn + "=eq." + props.userId;
      channel.on("postgres_changes", config, onChange);
    }

    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        setConnection("live");
        setLastSync("Connected · " + new Date().toLocaleTimeString("en-IN"));
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
        setConnection("offline");
        setLastSync("Live feed disconnected. Refresh to retry.");
      }
    });

    return () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      void supabase.removeChannel(channel);
    };
  }, [props.role, props.userId, router]);

  const activeStudents = new Set(props.students.map((student) => student.user_id)).size;
  const pending = props.submissions.filter((item) => item.status === "submitted").length;
  const graded = props.submissions.filter((item) => item.status === "graded" || item.status === "returned").length;
  const activityItems = (props.role === "teacher"
    ? [
        ...props.submissions.map((item) => ({ id: "submission-" + item.id, title: item.student_name + " submitted " + item.assignment_title, time: item.submitted_at, kind: "SUBMISSION" })),
        ...props.assignments.map((item) => ({ id: "assignment-" + item.id, title: "Assignment: " + item.title, time: item.due_at, kind: "COURSEWORK" })),
        ...props.courses.map((item) => ({ id: "course-" + item.id, title: "Course active: " + item.title, time: null, kind: "COURSE" })),
      ]
    : [
        ...props.attempts.map((item) => ({ id: "attempt-" + item.id, title: "Practice test completed · " + item.score + "/" + item.max_score, time: item.completed_at, kind: "ASSESSMENT" })),
        ...props.submissions.map((item) => ({ id: "submission-" + item.id, title: "Assignment status: " + item.assignment_title, time: item.submitted_at, kind: "COURSEWORK" })),
        ...props.courses.map((item) => ({ id: "course-" + item.id, title: "Enrolled in " + item.title, time: item.enrolled_at, kind: "ENROLMENT" })),
      ]).sort((a, b) => (b.time ? new Date(b.time).getTime() : 0) - (a.time ? new Date(a.time).getTime() : 0)).slice(0, 6);
  const accuracy = props.attempts.length
    ? Math.round(props.attempts.reduce((sum, item) => sum + (item.max_score ? item.score / item.max_score : 0), 0) / props.attempts.length * 100)
    : 0;

  return (
    <section className="live-command-centre" aria-label="Live learning dashboard">
      <div className="command-grid-overlay" aria-hidden="true" />
      <header className="command-centre-header">
        <div>
          <span className="command-kicker">R-ALPHA · LEARNING INTELLIGENCE</span>
          <h2>{props.role === "teacher" ? "Educator command" : "Student command"} <em>centre.</em></h2>
          <p>Real records. Secure access. Live database updates.</p>
        </div>
        <div className="live-connection">
          <span className={"live-indicator " + (connection === "live" ? "is-live" : connection === "offline" ? "is-offline" : "")} />
          <div><strong>{connection === "live" ? "LIVE SYNC" : connection === "offline" ? "SYNC PAUSED" : "CONNECTING"}</strong><small>{lastSync}</small></div>
        </div>
      </header>

      <div className="ra-telemetry-strip">
        <div className="ra-orbit-panel" aria-hidden="true"><div className="ra-orbit-core"><span>Rα</span></div><i className="ra-orbit ra-orbit-one" /><i className="ra-orbit ra-orbit-two" /><i className="ra-orbit-dot" /><i className="ra-orbit-satellite" /></div>
        <div className="ra-telemetry-main"><span className="ra-telemetry-label">SYSTEM TIME / IST</span><strong className="ra-clock">{clock}</strong><span className="ra-telemetry-caption">LEARNING NETWORK · {props.role === "teacher" ? "EDUCATOR NODE" : "STUDENT NODE"}</span><div className="ra-signal-bars" aria-label={connection === "live" ? "Realtime database connection active" : "Realtime database connection status"}><i /><i /><i /><i /><i /><i /><i /><span>{connection === "live" ? "SIGNAL STABLE" : connection === "offline" ? "SIGNAL LOST" : "ESTABLISHING LINK"}</span></div></div>
        <div className="ra-telemetry-side"><span>DATA STREAM</span><strong>{connection === "live" ? "CONNECTED" : connection === "offline" ? "OFFLINE" : "SYNCING"}</strong><small>{lastSync}</small><div className="ra-stream-line"><i /></div><small>Database events only. No fabricated online status.</small></div>
      </div>
      <div className="ra-activity-console"><div className="ra-console-heading"><div><span>LIVE EVENT MONITOR</span><h3>Activity stream</h3></div><span className="ra-console-tag">LATEST RECORDS</span></div><div className="ra-activity-list">{activityItems.length ? activityItems.map((item) => <div className="ra-activity-item" key={item.id}><i /><div><span>{item.kind}</span><strong>{item.title}</strong></div><small>{item.time ? dateLabel(item.time) : "Record available"}</small></div>) : <div className="ra-activity-empty"><span>NO EVENTS DETECTED</span><p>New course, assessment and submission events will appear here when records are created.</p></div>}</div></div>

      {props.role === "teacher" ? (
        <>
          <div className="command-shortcuts"><a href="/assignments">Manage assignments and grading ↗</a><a href="/teach">Manage courses and lessons ↗</a><a href="/messages">Student messages ↗</a><a href="/classroom">Live classroom ↗</a><a href="/practice#question-banks">Question banks ↗</a></div>
          <div className="command-metrics">
            <article><span>ENROLLED STUDENTS</span><strong>{activeStudents.toLocaleString("en-IN")}</strong><small>Across your courses</small></article>
            <article><span>YOUR COURSES</span><strong>{props.courses.length.toLocaleString("en-IN")}</strong><small>Course records in your account</small></article>
            <article><span>ASSIGNMENTS</span><strong>{props.assignments.length.toLocaleString("en-IN")}</strong><small>Published and draft work</small></article>
            <article><span>TO REVIEW</span><strong>{pending.toLocaleString("en-IN")}</strong><small>{graded} already reviewed</small></article>
          </div>

          <div className="command-section-heading"><div><span>01 / LEARNER NETWORK</span><h3>Student records</h3></div><small>{activeStudents} visible enrolment records</small></div>
          <div className="command-table-wrap"><table className="command-table"><thead><tr><th>STUDENT</th><th>COURSE</th><th>EDUCATION</th><th>STATE</th><th>RECORD</th></tr></thead><tbody>
            {props.students.map((student) => <tr key={student.id}><td><strong>{student.display_name || "Student account"}</strong><small className="record-id">{student.id.slice(0, 8).toUpperCase()}</small></td><td>{student.course_title}</td><td>{student.education_level || "Not provided"}</td><td>{student.state || "Not provided"}</td><td><span className="record-status status-active">ENROLLED</span></td></tr>)}
            {!props.students.length && <tr><td colSpan={5} className="command-empty">No students are enrolled in your courses yet. New enrolments will appear here automatically.</td></tr>}
          </tbody></table></div>

          <div className="command-section-heading"><div><span>02 / CONTENT REACH</span><h3>Who viewed your lessons</h3></div><small>{props.contentViews.length} student-lesson records</small></div>
          <div className="command-table-wrap"><table className="command-table"><thead><tr><th>STUDENT</th><th>COURSE</th><th>CONTENT</th><th>VIEWS</th><th>LAST VIEWED</th></tr></thead><tbody>
            {props.contentViews.map((view) => <tr key={view.id}><td><strong>{view.student_name}</strong></td><td>{view.course_title}</td><td>{view.lesson_title}</td><td>{view.view_count}</td><td>{dateLabel(view.last_viewed_at)}</td></tr>)}
            {!props.contentViews.length && <tr><td colSpan={5} className="command-empty">Student lesson views will appear here when enrolled learners open published course content.</td></tr>}
          </tbody></table></div>
          <p className="command-footnote">A lesson view is recorded when an enrolled student scrolls its content into view. Students are informed that their lesson views are visible to the course teacher.</p>

          <div className="command-two-columns">
            <section><div className="command-section-heading"><div><span>03 / TASK CONTROL</span><h3>Assignments</h3></div></div>
              <div className="command-table-wrap"><table className="command-table"><thead><tr><th>ASSIGNMENT</th><th>COURSE</th><th>DUE</th><th>STATUS</th></tr></thead><tbody>
                {props.assignments.map((item) => <tr key={item.id}><td>{item.title}</td><td>{item.course_title}</td><td>{dateLabel(item.due_at)}</td><td><span className="record-status">{item.status.toUpperCase()}</span></td></tr>)}
                {!props.assignments.length && <tr><td colSpan={4} className="command-empty">No assignments have been created yet.</td></tr>}
              </tbody></table></div>
            </section>
            <section><div className="command-section-heading"><div><span>03 / REVIEW QUEUE</span><h3>Recent submissions</h3></div></div>
              <div className="command-table-wrap"><table className="command-table"><thead><tr><th>STUDENT</th><th>ASSIGNMENT</th><th>SCORE</th><th>STATUS</th></tr></thead><tbody>
                {props.submissions.slice(0, 12).map((item) => <tr key={item.id}><td>{item.student_name}</td><td>{item.assignment_title}</td><td>{scoreLabel(item.score)}</td><td><span className={"record-status " + (item.status === "submitted" ? "status-pending" : "status-active")}>{item.status.toUpperCase()}</span></td></tr>)}
                {!props.submissions.length && <tr><td colSpan={4} className="command-empty">Student submissions will appear here as soon as they are received.</td></tr>}
              </tbody></table></div>
            </section>
          </div>
          <p className="command-footnote">Student details are visible only for learners enrolled in courses you teach. Live sync reports database changes, not fabricated online-presence or attendance data.</p>
        </>
      ) : (
        <>
          <div className="command-metrics">
            <article><span>MY COURSES</span><strong>{props.courses.length.toLocaleString("en-IN")}</strong><small>Current enrolments</small></article>
            <article><span>TEST ATTEMPTS</span><strong>{props.attempts.length.toLocaleString("en-IN")}</strong><small>Saved practice records</small></article>
            <article><span>AVERAGE SCORE</span><strong>{accuracy}%</strong><small>Across saved attempts</small></article>
            <article><span>LESSONS COMPLETED</span><strong>{props.lessonsCompleted.toLocaleString("en-IN")}</strong><small>Recorded lesson progress</small></article>
          </div>
          <div className="command-section-heading"><div><span>01 / MY LEARNING</span><h3>Enrolled courses</h3></div><small>Live course records</small></div>
          <div className="command-table-wrap"><table className="command-table"><thead><tr><th>COURSE</th><th>SUBJECT</th><th>ENROLLED</th><th>STATUS</th></tr></thead><tbody>
            {props.courses.map((course) => <tr key={course.id}><td><strong>{course.title}</strong></td><td>{course.subject}</td><td>{dateLabel(course.enrolled_at)}</td><td><span className="record-status status-active">{(course.enrollment_status || "active").toUpperCase()}</span></td></tr>)}
            {!props.courses.length && <tr><td colSpan={4} className="command-empty">Your course enrolments will appear here when you join a course.</td></tr>}
          </tbody></table></div>
          <div className="command-section-heading"><div><span>02 / COURSEWORK TRACKER</span><h3>My assignments</h3></div><small>Deadlines and submission status</small></div>
          <div className="command-table-wrap"><table className="command-table"><thead><tr><th>ASSIGNMENT</th><th>COURSE</th><th>DUE</th><th>MY SUBMISSION</th></tr></thead><tbody>
            {props.assignments.map((item) => { const submission = props.submissions.find((entry) => entry.assignment_id === item.id); return <tr key={item.id}><td><strong>{item.title}</strong></td><td>{item.course_title}</td><td>{dateLabel(item.due_at)}</td><td>{submission ? <span className={"record-status " + (submission.status === "submitted" ? "status-pending" : "status-active")}>{submission.status.toUpperCase()}{submission.score !== null ? " · " + submission.score : ""}</span> : <span className="record-status">NOT SUBMITTED</span>}</td></tr>; })}
            {!props.assignments.length && <tr><td colSpan={4} className="command-empty">No published assignments are linked to your current course enrolments.</td></tr>}
          </tbody></table></div>
          <div className="command-section-heading"><div><span>03 / PERFORMANCE LOG</span><h3>Recent practice attempts</h3></div><small>Private to your account</small></div>
          <div className="command-table-wrap"><table className="command-table"><thead><tr><th>COMPLETED</th><th>SCORE</th><th>CORRECT</th><th>INCORRECT</th></tr></thead><tbody>
            {props.attempts.map((item) => <tr key={item.id}><td>{dateLabel(item.completed_at)}</td><td><strong>{item.score} / {item.max_score}</strong></td><td>{item.correct_answers}</td><td>{item.wrong_answers}</td></tr>)}
            {!props.attempts.length && <tr><td colSpan={4} className="command-empty">Your saved test attempts will appear here after your first signed-in test.</td></tr>}
          </tbody></table></div>
          <p className="command-footnote">Your academic records are private. Live sync refreshes this dashboard when your enrolments, lesson progress or practice results change.</p>
        </>
      )}
    </section>
  );
}
