import { createClient } from "@/lib/supabase/server";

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

function formatDate(value: string | null) {
  if (!value) return "Publication time not supplied";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Publication time not supplied"
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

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

  return (
    <section className="content-section live-exam-feed" aria-labelledby="live-exam-feed-title">
      <div className="section-intro compact">
        <div>
          <span className="eyebrow">AUTOMATIC COLLECTION · EVERY 15 MINUTES</span>
          <h2 id="live-exam-feed-title">Latest updates.<br /><em>One place to scan.</em></h2>
        </div>
        <p>New notices are collected into a persistent archive. Official feeds and independent discovery sources are labelled separately. Always verify dates and actions with the issuing authority.</p>
      </div>

      {error ? (
        <div className="calendar-empty" role="status">
          <span className="eyebrow">NOTICE ARCHIVE TEMPORARILY UNAVAILABLE</span>
          <h2>We could not load<br /><em>the saved updates.</em></h2>
          <p>The collection schedule remains separate from this display. Please retry shortly or open an issuing authority directly.</p>
        </div>
      ) : updates.length ? (
        <>
          <p className="roadmap-footnote">
            Showing the {updates.length} latest saved updates across {sourceCount} feeds. New and changed notices are retained; items not seen for 90 days are archived.
          </p>
          <div className="live-listings">
            {updates.map((item) => (
              <article className="live-listing" key={item.id}>
                <div className="live-listing-top">
                  <span>{item.source_name} · {item.category}</span>
                  <strong>{item.authority_type === "official" ? "Official feed" : "Discovery feed"}</strong>
                </div>
                <h3><a href={item.original_url} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
                {item.summary && <p>{item.summary}</p>}
                <div className="live-listing-meta">
                  <span>{formatDate(item.published_at)}</span>
                  <span>Last collected: {formatDate(item.last_seen_at)}</span>
                  {item.revision_count > 1 && <span>Updated {item.revision_count} times</span>}
                </div>
                <a className="underlined-link" href={item.original_url} target="_blank" rel="noopener noreferrer">Open source link ↗</a>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="calendar-empty">
          <span className="eyebrow">COLLECTION STARTED</span>
          <h2>Updates are being<br /><em>collected for the archive.</em></h2>
          <p>No saved notices are available yet. The next scheduled collection will retry automatically.</p>
          {[
            ["UPSC", "https://www.upsc.gov.in/"],
            ["SSC", "https://ssc.gov.in/home/notice-board"],
            ["NTA", "https://examination.nta.gov.in/notices/"],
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
