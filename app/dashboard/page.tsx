import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");

  const userId = String(data.claims.sub);
  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("display_name,state,education_level").eq("id", userId).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", userId),
  ]);
  const roleNames = (roles ?? []).map((item) => item.role);
  const isEditor = roleNames.includes("editor") || roleNames.includes("admin");
  const isTeacher = roleNames.includes("teacher");

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="page-wrap account-page">
        <span className="eyebrow">YOUR LEARNING SPACE</span>
        <h1>Good to have you <em>here.</em></h1>
        <p className="auth-lead">{profile?.display_name ? `Welcome, ${profile.display_name}.` : "Your student account is ready."} Your personal tools are gathered below.</p>
        <div className="account-grid">
          <Link href="/passport"><span>01 · APPLICATION TRACKER</span><strong>Opportunity Passport</strong><small>Keep your applications and next steps in one place.</small></Link>
          <Link href="/attendance"><span>02 · CAMPUSPULSE</span><strong>Attendance & lecture history</strong><small>Review attendance percentage, subject records and every lecture you attended.</small></Link>
          <Link href="/roadmap"><span>02 · STUDY PLANNER</span><strong>Study Roadmap</strong><small>Build a steady weekly preparation habit.</small></Link>
          <Link href="/practice"><span>03 · PRACTICE</span><strong>Practice workspace</strong><small>Try questions and review explanations.</small></Link>
          <Link href="/analytics"><span>04 · PERFORMANCE</span><strong>Learning analytics</strong><small>Review attempts, accuracy and topic performance.</small></Link>
          <Link href="/calendar"><span>05 · EXAM NOTICES</span><strong>Official calendar</strong><small>Find issuing authorities and published notices.</small></Link>
          <Link href="/saved-courses"><span>06 · LEARNING LIST</span><strong>Saved courses</strong><small>Return to courses you want to explore.</small></Link>
          <Link href="/notifications"><span>07 · INBOX</span><strong>Notifications</strong><small>Review saved-opportunity deadline reminders.</small></Link>
          <Link href="/settings/notifications"><span>08 · PREFERENCES</span><strong>Notification settings</strong><small>Choose the updates you want to receive.</small></Link>
          {isTeacher && <Link href="/teach"><span>07 · TEACHER WORKSPACE</span><strong>Teaching workspace</strong><small>Submit and track your reviewed course listings.</small></Link> }
          <Link href="/account"><span>08 · YOUR PROFILE</span><strong>Student profile</strong><small>Update your name, state and education level.</small></Link>
          <Link href="/teach/apply"><span>09 · TEACHER ONBOARDING</span><strong>Teach with R-Alpha</strong><small>Apply for a reviewed teacher profile.</small></Link>
          {isEditor && <Link href="/admin"><span>10 · CONTENT MANAGEMENT</span><strong>Editorial dashboard</strong><small>Review and publish sourced records.</small></Link>}
        </div>
        <section className="account-profile">
          <div><span className="eyebrow">ACCOUNT DETAILS</span><p>{String(data.claims.email ?? "")}</p><small>Role: {roleNames.join(", ") || "student"}</small></div>
          <form action="/auth/signout" method="post"><button className="button button-dark" type="submit">Sign out</button></form>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
