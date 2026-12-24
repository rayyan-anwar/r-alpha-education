import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { markNotificationRead, markNoticeAlertRead } from "./actions";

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
  const { data: noticeAlerts } = await supabase
    .from("notice_alerts")
    .select("id,created_at,read_at,notice:collected_notices!inner(title,category,source_name,original_url,authority_type)")
    .eq("user_id", userId)
    .eq("notice.authority_type", "official")
    .order("created_at", { ascending: false })
    .limit(100);
  const unreadCount = (notifications ?? []).filter((item) => !item.read_at).length
    + (noticeAlerts ?? []).filter((item) => !item.read_at).length;

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="page-wrap account-page">
        <span className="eyebrow">YOUR ACCOUNT / INBOX</span>
        <h1>Important dates,<br /><em>in one place.</em></h1>
        <p className="auth-lead">Your inbox includes newly collected exam notices and application deadline reminders for opportunities saved in your Passport.</p>
        <div className="account-profile">
          <div><strong>{unreadCount} unread</strong><small>Notifications stay private to your account.</small></div>
          <Link className="underlined-link" href="/settings/notifications">Notification preferences</Link>
        </div>
        {params.updated === "1" && <p className="auth-message" role="status">Notification marked as read.</p>}
        {(params.error || queryError) && <p className="auth-error" role="alert">Notifications could not be updated. Please refresh and try again.</p>}
        
        <section className="account-grid" aria-label="Exam notice alerts">
          <article className="notification-section-heading"><span>EXAM UPDATES</span><strong>New notices and changes</strong><small>New items collected by R-Alpha Education. Confirm every date and action on the issuing authority website.</small></article>
          {(noticeAlerts ?? []).length === 0 && <article><span>ALL CLEAR</span><strong>No exam notice alerts yet</strong><small>Newly collected exam notices will appear here when your exam-update preference is enabled.</small></article>}
          {(noticeAlerts ?? []).map((item) => {
            const notice = item.notice as { title?: string; category?: string; source_name?: string; original_url?: string } | null;
            return <article key={item.id} className={item.read_at ? "notification-item is-read" : "notification-item"}>
              <span>{item.read_at ? "READ" : "NEW"} · {notice?.source_name ?? "Exam update"} · {notice?.category ?? "Notice"}</span>
              <strong>{notice?.title ?? "Exam notice"}</strong>
              <div className="notification-actions">
                {notice?.original_url && <a className="underlined-link" href={notice.original_url} target="_blank" rel="noopener noreferrer">Open source notice ↗</a>}
                {!item.read_at && <form action={markNoticeAlertRead}><input type="hidden" name="noticeAlertId" value={item.id}/><button className="button button-dark" type="submit">Mark as read</button></form>}
              </div>
            </article>;
          })}
        </section>
        <section className="account-grid" aria-label="Opportunity notifications">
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
