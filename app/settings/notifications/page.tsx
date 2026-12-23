import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { saveNotificationPreferences } from "./actions";

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

export const metadata = { title: "Notification settings | R-Alpha Education", description: "Control your learning and deadline notification preferences." };

export default async function NotificationSettingsPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const { data: preferences } = await supabase.from("notification_preferences")
    .select("email_enabled,in_app_enabled,deadline_reminders,course_updates,weekly_learning_summary,exam_updates")
    .eq("user_id", String(claims.claims.sub)).maybeSingle();
  const settings = {
    email_enabled: preferences?.email_enabled ?? true,
    in_app_enabled: preferences?.in_app_enabled ?? true,
    deadline_reminders: preferences?.deadline_reminders ?? true,
    course_updates: preferences?.course_updates ?? true,
    weekly_learning_summary: preferences?.weekly_learning_summary ?? false,
    exam_updates: preferences?.exam_updates ?? true,
  };

  return <><SiteHeader /><main id="main-content" className="page-wrap account-page">
    <span className="eyebrow">YOUR ACCOUNT / PREFERENCES</span>
    <h1>Choose what<br /><em>reaches you.</em></h1>
    <p className="auth-lead">Set your preferences for in-app deadline reminders and future delivery channels.</p>
    {params.saved === "1" && <p className="auth-message" role="status">Preferences saved.</p>}
    {params.error && <p className="auth-error" role="alert">Preferences could not be saved. Please try again.</p>}
    <form action={saveNotificationPreferences} className="admin-form">
      <h2>Channels</h2>
      <label><input type="checkbox" name="emailEnabled" defaultChecked={settings.email_enabled}/> Email notifications</label>
      <label><input type="checkbox" name="inAppEnabled" defaultChecked={settings.in_app_enabled}/> In-app notifications</label>
      <h2>What matters to you</h2>
      <label><input type="checkbox" name="deadlineReminders" defaultChecked={settings.deadline_reminders}/> Application and exam deadline reminders</label>
      <label><input type="checkbox" name="courseUpdates" defaultChecked={settings.course_updates}/> Course and lesson updates</label>
      <label><input type="checkbox" name="weeklySummary" defaultChecked={settings.weekly_learning_summary}/> Weekly learning summary</label>
      <label><input type="checkbox" name="examUpdates" defaultChecked={settings.exam_updates}/> New admit cards, results, answer keys and recruitment notices</label>
      <button className="button button-dark" type="submit">Save preferences</button>
    </form>
    <p className="roadmap-footnote">Exam notice alerts appear in your R-Alpha inbox when a new collected notice is added. In-app deadline reminders are generated for saved opportunities 7, 3 and 1 day before their deadlines. Email, push and WhatsApp delivery are not active.</p>
    <Link className="underlined-link" href="/notifications">Open notification inbox</Link><p><Link className="underlined-link" href="/dashboard">Return to dashboard</Link></p>
  </main><SiteFooter /></>;
}
