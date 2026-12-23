import Link from "next/link";

type Update = { title: string; url: string; summary: string; publishedAt: string; category: string };

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function field(xml: string, name: string) {
  const match = xml.match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i"));
  return match ? decodeXml(match[1]) : "";
}

function categoryFor(title: string) {
  if (/admit card|hall ticket|call letter|city intimation/i.test(title)) return "Admit card";
  if (/result|scorecard|merit list|selection list/i.test(title)) return "Result";
  if (/answer key|response sheet/i.test(title)) return "Answer key";
  if (/syllabus|exam pattern|previous paper/i.test(title)) return "Study resource";
  if (/admission|counselling|entrance/i.test(title)) return "Admission";
  return "Recruitment";
}

async function getLatestUpdates(): Promise<Update[]> {
  try {
    const response = await fetch("https://www.freejobalert.com/feed/", {
      headers: { "user-agent": "R-Alpha-Education/1.0 (+https://r-alpha-education.vercel.app)", accept: "application/rss+xml, application/xml, text/xml" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return [];
    const xml = await response.text();
    return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)]
      .map((match) => {
        const item = match[1];
        const title = field(item, "title");
        const rawUrl = field(item, "link") || field(item, "guid");
        const summary = field(item, "description").slice(0, 280);
        const publishedAt = field(item, "pubDate");
        try {
          const url = new URL(rawUrl);
          if (!title || !["freejobalert.com", "www.freejobalert.com"].includes(url.hostname)) return null;
          return { title, url: url.toString(), summary, publishedAt, category: categoryFor(title) };
        } catch {
          return null;
        }
      })
      .filter((item): item is Update => Boolean(item))
      .slice(0, 12);
  } catch {
    return [];
  }
}

export async function LiveExamUpdates() {
  const updates = await getLatestUpdates();
  return (
    <section className="content-section live-exam-feed" aria-labelledby="live-exam-feed-title">
      <div className="section-intro compact">
        <div><span className="eyebrow">EXTERNAL DISCOVERY FEED · REFRESHES EVERY 15 MINUTES</span><h2 id="live-exam-feed-title">Latest updates.<br /><em>One place to scan.</em></h2></div>
        <p>Short headlines and summaries from FreeJobAlert, a private information portal. Confirm every date, eligibility rule and action on the issuing authority's website.</p>
      </div>
      {updates.length ? (
        <div className="live-listings">
          {updates.map((item) => (
            <article className="live-listing" key={item.url}>
              <div className="live-listing-top"><span>FreeJobAlert · {item.category}</span><strong>External update</strong></div>
              <h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
              {item.summary && <p>{item.summary}</p>}
              <div className="live-listing-meta"><span>{item.publishedAt ? new Date(item.publishedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Publication time not supplied"}</span><span>Source: FreeJobAlert</span></div>
              <a className="underlined-link" href={item.url} target="_blank" rel="noopener noreferrer">Read source update ↗</a>
            </article>
          ))}
        </div>
      ) : (
        <div className="calendar-empty"><span className="eyebrow">LIVE FEED TEMPORARILY UNAVAILABLE</span><h2>Source connection<br /><em>is taking a pause.</em></h2><p>Open the source directly while we retry the feed on the next page refresh.</p><a className="underlined-link" href="https://www.freejobalert.com/" target="_blank" rel="noopener noreferrer">Open FreeJobAlert ↗</a></div>
      )}
      <p className="roadmap-footnote">Content is limited to headlines and short summaries with attribution. FreeJobAlert is independent and is not a government authority. R-Alpha Education does not reproduce full articles or represent external updates as official notices.</p>
    </section>
  );
}
