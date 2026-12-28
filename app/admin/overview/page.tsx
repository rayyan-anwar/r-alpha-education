import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Command Centre | R-Alpha Education",
  description: "Administrative overview of website activity, learning content, exam notices and platform operations.",
};

function Metric({ label, value, note }: { label: string; value: number | string; note: string }) {
  return <article className="admin-metric-card"><span>{label}</span><strong>{value}</strong><small>{note}</small></article>;
}

export default async function AdminOverviewPage() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((row) => row.role === "admin")) redirect("/dashboard");

  const countRows = async (query: PromiseLike<{ count: number | null }>) => (await query).count ?? 0;

  const [
    activityMetricsResult, publishedCourses, draftCourses, publishedExams, draftExams,
    publishedOpportunities, publishedScholarships, activeNotices, catalogNodes,
    questionBanks, sources, latestRuns, recentAudit, recentNotices,
  ] = await Promise.all([
    supabase.rpc("admin_overview_metrics").maybeSingle(),
    countRows(supabase.from("courses").select("*", { count: "exact", head: true }).eq("status", "published")),
    countRows(supabase.from("courses").select("*", { count: "exact", head: true }).eq("status", "draft")),
    countRows(supabase.from("exam_events").select("*", { count: "exact", head: true }).eq("status", "published")),
    countRows(supabase.from("exam_events").select("*", { count: "exact", head: true }).eq("status", "draft")),
    countRows(supabase.from("opportunities").select("*", { count: "exact", head: true }).eq("status", "published")),
    countRows(supabase.from("scholarships").select("*", { count: "exact", head: true }).eq("status", "published")),
    countRows(supabase.from("collected_notices").select("*", { count: "exact", head: true }).eq("status", "active")),
    countRows(supabase.from("education_catalog_nodes").select("*", { count: "exact", head: true })),
    countRows(supabase.from("question_banks").select("*", { count: "exact", head: true }).eq("status", "published")),
    supabase.from("exam_source_registry").select("id", { count: "exact", head: true }),
    supabase.from("collector_runs").select("id,source_name,authority_type,status,items_seen,error_message,started_at,finished_at").order("started_at", { ascending: false }).limit(60),
    supabase.from("editorial_audit_log").select("id,table_name,record_id,action,changed_at,actor_id").order("changed_at", { ascending: false }).limit(12),
    supabase.from("collected_notices").select("id,title,category,source_name,canonical_url,last_seen_at").eq("status", "active").order("last_seen_at", { ascending: false }).limit(8),
  ]);

  const activityMetrics = activityMetricsResult.data as {
    registered_accounts: number;
    role_assignments: number;
    lesson_views: number;
    quiz_attempts: number;
    course_enrollments: number;
  } | null;
  const runs = latestRuns.data ?? [];
  const successRuns = runs.filter((run) => run.status === "success").length;
  const failedRuns = runs.filter((run) => run.status === "failed").length;
  const emptyRuns = runs.filter((run) => run.status === "empty").length;
  const successRate = runs.length ? Math.round((successRuns / runs.length) * 100) : 0;
  const lastRun = runs[0];
  const lastSuccess = runs.find((run) => run.status === "success");
  const auditRows = recentAudit.data ?? [];

  return <>
    <SiteHeader />
    <main id="main-content" className="page-wrap content-section admin-overview-page">
      <div className="teacher-control-actions">
        <Link className="button button-dark" href="/admin">Content & editorial control ↗</Link>
        <Link className="button button-quiet" href="/admin/payroll">Teacher payroll ↗</Link>
      </div>
      <section className="page-hero admin-overview-hero">
        <span className="eyebrow">R-ALPHA AEGIS · ADMINISTRATOR ONLY</span>
        <h1>Website command<br /><em>centre.</em></h1>
        <p className="page-lead">A live operational snapshot of learning content, exam intelligence, student activity and publishing operations. Data shown here comes from the connected production database.</p>
        <p className="admin-overview-stamp">Refreshed on page load · {new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST</p>
      </section>

      <section className="admin-overview-section">
        <div className="section-intro compact"><div><span className="eyebrow">AUDIENCE & LEARNING ACTIVITY</span><h2>Platform <em>pulse.</em></h2></div><p>Registered accounts and learning events recorded by the platform. These are not estimates of anonymous website visitors.</p></div>
        <div className="admin-metric-grid">
          <Metric label="REGISTERED ACCOUNTS" value={activityMetrics?.registered_accounts ?? "Unavailable"} note="Signed-up accounts; personal identities are not shown" />
          <Metric label="LESSON VIEWS" value={activityMetrics?.lesson_views ?? "Unavailable"} note="Aggregate authenticated lesson views" />
          <Metric label="QUIZ ATTEMPTS" value={activityMetrics?.quiz_attempts ?? "Unavailable"} note="Aggregate saved practice attempts" />
          <Metric label="COURSE ENROLMENTS" value={activityMetrics?.course_enrollments ?? "Unavailable"} note="Aggregate course enrolments" />
        </div>
        <article className="admin-traffic-panel">
          <div><span className="eyebrow">WEBSITE TRAFFIC · VERCEL WEB ANALYTICS</span><h3>Visitor and page-view reporting</h3><p>Vercel Web Analytics has been enabled for this project. Its visitor, page-view, top-page, referrer and device reports are available in the project analytics console. Collection starts after activation; historical visitor counts are not backfilled.</p></div>
          <a className="button button-dark" href="https://vercel.com/rayyan-c818/r-alpha-education/analytics" target="_blank" rel="noreferrer">Open traffic analytics ↗</a>
        </article>
      </section>

      <section className="admin-overview-section">
        <div className="section-intro compact"><div><span className="eyebrow">CONTENT INVENTORY</span><h2>Everything <em>published.</em></h2></div><p>Counts reflect production records visible to the administrator.</p></div>
        <div className="admin-metric-grid">
          <Metric label="PUBLISHED COURSES" value={publishedCourses} note={draftCourses + " drafts awaiting review"} />
          <Metric label="EXAM EVENTS" value={publishedExams} note={draftExams + " drafts awaiting review"} />
          <Metric label="OPPORTUNITIES" value={publishedOpportunities} note="Published opportunities" />
          <Metric label="SCHOLARSHIPS" value={publishedScholarships} note="Published scholarships" />
          <Metric label="ACTIVE EXAM NOTICES" value={activeNotices} note="Collected active notices" />
          <Metric label="LEARNING CATALOGUE" value={catalogNodes} note="Education catalogue records" />
          <Metric label="PUBLISHED QUESTION BANKS" value={questionBanks} note="Available question banks" />
          <Metric label="OFFICIAL SOURCES" value={sources.count ?? 0} note="Registered exam-source entries" />
        </div>
        <div className="admin-overview-actions">
          <Link href="/library">Digital Library ↗</Link>
          <Link href="/exam-updates">Exam Updates ↗</Link>
          <Link href="/practice">Practice & tests ↗</Link>
          <Link href="/courses">Courses ↗</Link>
          <Link href="/opportunities">Opportunities ↗</Link>
          <Link href="/scholarships">Scholarships ↗</Link>
        </div>
      </section>

      <section className="admin-overview-section">
        <div className="section-intro compact"><div><span className="eyebrow">AUTOMATED SOURCE MONITORING</span><h2>Collector <em>health.</em></h2></div><p>Latest 60 source runs, including empty responses and failures. Empty means the source returned no new items, not necessarily a system failure.</p></div>
        <div className="admin-metric-grid admin-metric-grid-three">
          <Metric label="SUCCESSFUL RUNS" value={successRuns} note={successRate + "% of latest 60 runs"} />
          <Metric label="FAILED RUNS" value={failedRuns} note="Source or network failures" />
          <Metric label="EMPTY RUNS" value={emptyRuns} note="No new items returned" />
        </div>
        <div className="admin-status-line">
          <span>Latest run: <strong>{lastRun ? lastRun.status.toUpperCase() : "NO RUNS"}</strong>{lastRun ? " · " + lastRun.source_name + " · " + new Date(lastRun.started_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : ""}</span>
          <span>Last successful run: <strong>{lastSuccess ? new Date(lastSuccess.finished_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "Not recorded"}</strong></span>
        </div>
        <div className="admin-overview-list">
          {runs.slice(0, 15).map((run) => <article className="admin-overview-row" key={run.id}>
            <div><strong>{run.source_name}</strong><small>{run.authority_type} · {new Date(run.started_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</small>{run.error_message && <small className="admin-error-note">{run.error_message.slice(0, 220)}</small>}</div>
            <div className="admin-run-meta"><span className={"admin-run-status " + run.status}>{run.status}</span><small>{run.items_seen} items</small></div>
          </article>)}
          {runs.length === 0 && <p className="admin-empty">No collector runs are available.</p>}
        </div>
      </section>

      <section className="admin-overview-section">
        <div className="section-intro compact"><div><span className="eyebrow">LATEST CONTENT UPDATES</span><h2>Fresh from the <em>feed.</em></h2></div><p>Recently refreshed notices from the official and discovery source collectors.</p></div>
        <div className="admin-overview-list">
          {(recentNotices.data ?? []).map((notice) => <article className="admin-overview-row" key={notice.id}>
            <div><strong>{notice.title}</strong><small>{notice.category} · {notice.source_name} · Updated {new Date(notice.last_seen_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</small></div>
            <a href={notice.canonical_url} target="_blank" rel="noreferrer">Original source ↗</a>
          </article>)}
          {(recentNotices.data ?? []).length === 0 && <p className="admin-empty">No active notices found.</p>}
        </div>
      </section>

      <section className="admin-overview-section">
        <div className="section-intro compact"><div><span className="eyebrow">ADMINISTRATIVE OVERSIGHT</span><h2>Recent changes <em>& decisions.</em></h2></div><p>Audit history for editorial changes, including who changed a record and when.</p></div>
        <div className="admin-overview-list">
          {auditRows.map((row) => <article className="admin-overview-row" key={row.id}>
            <div><strong>{row.action} · {row.table_name}</strong><small>{new Date(row.changed_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · {row.actor_id ? "Actor " + row.actor_id : "System"}</small></div>
            <small>{row.record_id}</small>
          </article>)}
          {auditRows.length === 0 && <p className="admin-empty">No editorial audit entries are available.</p>}
        </div>
      </section>
      <p className="roadmap-footnote">Privacy by design: this overview does not expose student emails, phone numbers, passwords or private learning answers. Traffic reporting is provided by Vercel Web Analytics; operational counts above are database-backed.</p>
    </main>
    <SiteFooter />
  </>;
}
