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

  const tools = [
    { href: "/library", number: "01", eyebrow: "DIGITAL LIBRARY", title: "Student digital library", description: "Discover books, lecture notes, research, videos and question papers through NDLI." },
    { href: "/passport", number: "02", eyebrow: "APPLICATION TRACKER", title: "Opportunity Passport", description: "Keep your applications and next steps in one place." },
    { href: "/attendance", number: "03", eyebrow: "CAMPUSPULSE", title: "Attendance & lecture history", description: "Review attendance percentage, subject records and every lecture you attended." },
    { href: "/roadmap", number: "04", eyebrow: "STUDY PLANNER", title: "Study Roadmap", description: "Build a steady weekly preparation habit." },
    { href: "/practice", number: "05", eyebrow: "PRACTICE", title: "Practice workspace", description: "Try questions and review explanations." },
    { href: "/analytics", number: "06", eyebrow: "PERFORMANCE", title: "Learning analytics", description: "Review attempts, accuracy and topic performance." },
    { href: "/calendar", number: "07", eyebrow: "EXAM NOTICES", title: "Official calendar", description: "Find issuing authorities and published notices." },
    { href: "/saved-courses", number: "08", eyebrow: "LEARNING LIST", title: "Saved courses", description: "Return to courses you want to explore." },
    { href: "/notifications", number: "09", eyebrow: "INBOX", title: "Notifications", description: "Review saved-opportunity and exam-notice alerts." },
    { href: "/settings/notifications", number: "10", eyebrow: "PREFERENCES", title: "Notification settings", description: "Choose the updates you want to receive." },
    { href: "/account", number: "11", eyebrow: "YOUR PROFILE", title: "Student profile", description: "Update your name, state and education level." },
    { href: "/teach/apply", number: "12", eyebrow: "TEACHER ONBOARDING", title: "Teach with R-Alpha", description: "Apply for a reviewed teacher profile." },
  ];

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="page-wrap account-page">
        <span className="eyebrow">YOUR LEARNING SPACE</span>
        <h1>Good to have you <em>here.</em></h1>
        <p className="auth-lead">{profile?.display_name ? `Welcome, ${profile.display_name}.` : "Your student account is ready."} Your learning, preparation and opportunities are gathered below.</p>
        <div className="account-grid">
          {tools.map((tool) => <Link href={tool.href} key={tool.href}><span>{tool.number} · {tool.eyebrow}</span><strong>{tool.title}</strong><small>{tool.description}</small></Link>)}
          {isTeacher && <Link href="/teach"><span>13 · TEACHER WORKSPACE</span><strong>Teaching workspace</strong><small>Submit and track your reviewed course listings.</small></Link>}
          {isEditor && <Link href="/admin"><span>14 · CONTENT MANAGEMENT</span><strong>Editorial dashboard</strong><small>Review and publish sourced records.</small></Link>}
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
