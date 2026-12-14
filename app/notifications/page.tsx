import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { markNotificationRead } from "./actions";

type Props = { searchParams: Promise<{ updated?: string; error?: string }> };

export const metadata = {
  title: "Notifications | R-Alpha Education",
  description: "Your application deadline reminders and learning updates.",
};

export default async function NotificationsPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: notifications, error: queryError } = await supabase
    .from("notifications")
    .select("id,title,body,href,read_at,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  const unreadCount = (notifications ?? []).filter((item) => !item.read_at).length;

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="page-wrap account-page">
        <span className="eyebrow">YOUR ACCOUNT / INBOX</span>
        <h1>Important dates,<br /><em>in one place.</em></h1>
        <p className="auth-lead">Deadline reminders are generated for opportunities saved in your Passport, 7, 3 and 1 day before the closing date.</p>
        <div className="account-profile">
          <div><strong>{unreadCount} unread</strong><small>Notifications stay private to your account.</small></div>
          <Link className="underlined-link" href="/settings/notifications">Notification preferences</Link>
        </div>
        {params.updated === "1" && <p className="auth-message" role="status">Notification marked as read.</p>}
        {(params.error || queryError) && <p className="auth-error" role="alert">Notifications could not be updated. Please refresh and try again.</p>}
        <section className="account-grid" aria-label="Notifications">
          {(notifications ?? []).length === 0 && <article><span>ALL CLEAR</span><strong>No notifications yet</strong><small>When a saved opportunity is approaching its deadline, a reminder will appear here.</small></article>}
          {(notifications ?? []).map((item) => (
            <article key={item.id} className={item.read_at ? "notification-item is-read" : "notification-item"}>
              <span>{item.read_at ? "READ" : "NEW"} · {new Date(item.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
              <strong>{item.title}</strong>
              <small>{item.body}</small>
              <div className="notification-actions">
                <Link className="underlined-link" href={item.href}>Open Passport</Link>
                {!item.read_at && <form action={markNotificationRead}><input type="hidden" name="notificationId" value={item.id}/><button className="button button-dark" type="submit">Mark as read</button></form>}
              </div>
            </article>
          ))}
        </section>
        <Link className="underlined-link" href="/dashboard">Return to dashboard</Link>
      </main>
      <SiteFooter />
    </>
  );
}
