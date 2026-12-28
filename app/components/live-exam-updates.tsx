import { createClient } from "@/lib/supabase/server";
import { NoticeArchiveFilters } from "./notice-archive-filters";
import { NoticeAlerts, type NoticeAlertItem } from "./notice-alerts";

type Update = {
  id: string;
  title: string;
  original_url: string;
  summary: string;
  published_at: string | null;
  last_seen_at: string;
  category: string;
  source_name: string;
  authority_type: "official" | "discovery";
  revision_count: number;
};

export async function LiveExamUpdates() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("collected_notices")
    .select("id,title,original_url,summary,published_at,last_seen_at,category,source_name,authority_type,revision_count")
    .eq("status", "active")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("last_seen_at", { ascending: false })
    .limit(40);

  const updates = (data ?? []) as Update[];
  const sourceCount = new Set(updates.map((item) => item.source_name)).size;
  const { data: { user } } = await supabase.auth.getUser();
  let alerts: NoticeAlertItem[] = [];
  if (user) {
    const { data: alertRows } = await supabase
      .from("notice_alerts")
      .select("id,created_at,notice:collected_notices(title,category,source_name,original_url)")
      .eq("user_id", user.id)
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(5);
    alerts = (alertRows ?? []) as unknown as NoticeAlertItem[];
  }

  return (
    <section className="content-section live-exam-feed" aria-labelledby="live-exam-feed-title">
      <NoticeAlerts alerts={alerts} />
      <div className="section-intro compact">
        <div>
          <span className="eyebrow">AUTOMATIC SOURCE COLLECTION · EVERY 15 MINUTES</span>
          <h2 id="live-exam-feed-title">Latest updates.<br /><em>One place to scan.</em></h2>
        </div>
        <p>New notices are collected into a persistent archive. Official feeds and independent discovery sources are labelled separately. Always verify dates and actions with the issuing authority.</p>
      </div>

      {error ? (
        <div className="calendar-empty" role="status">
          <span className="eyebrow">NOTICE ARCHIVE TEMPORARILY UNAVAILABLE</span>
          <h2>We could not load<br /><em>the saved updates.</em></h2>
          <p>The source collector and reviewed notice archive are separate. Open an issuing authority directly while the archive is unavailable.</p>
        </div>
      ) : updates.length ? (
        <>
          <p className="roadmap-footnote">
            {updates.length} latest saved updates across {sourceCount} feeds. Search and filter the archive below.
          </p>
          <NoticeArchiveFilters updates={updates} />
        </>
      ) : (
        <div className="calendar-empty">
          <span className="eyebrow">NO REVIEWED NOTICES PUBLISHED</span>
          <h2>The next update<br /><em>will appear after review.</em></h2>
          <p>No reviewed notices are available in the public archive yet. Source collection runs every 15 minutes; the archive refreshes when source feeds return new items.</p>
          {[
            ["UPSC", "https://www.upsc.gov.in/"],
            ["SSC", "https://ssc.gov.in/"],
            ["NTA admit cards", "https://nta.ac.in/AdmitCard"],
            ["NTA results", "https://nta.ac.in/examresult"],
            ["Railway Recruitment Boards", "https://www.rrbcdg.gov.in/"],
            ["National Scholarship Portal", "https://scholarships.gov.in/"],
          ].map(([name, url]) => (
            <p key={name}><a className="underlined-link" href={url} target="_blank" rel="noopener noreferrer">Open {name} ↗</a></p>
          ))}
        </div>
      )}
      <p className="roadmap-footnote">
        Official feeds are labelled separately from discovery feeds. Google News is used only to discover indexed notices, not as an issuing authority. The archive stores headlines and short summaries with source attribution, not full articles. Confirm eligibility, dates, fees and application actions on the original authority website.
      </p>
    </section>
  );
}
