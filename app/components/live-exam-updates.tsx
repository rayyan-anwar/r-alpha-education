import type { ReactNode } from "react";

type Update = {
  title: string;
  url: string;
  summary: string;
  publishedAt: string;
  category: string;
  source: string;
};

const feeds = [
  { name: "FreeJobAlert", url: "https://www.freejobalert.com/feed/", host: "www.freejobalert.com" },
  { name: "Abhyaasi", url: "https://abhyaasi.com/notices/feed.xml", host: "abhyaasi.com" },
] as const;

function decodeXml(value: string) {
  return value
    .replace(/<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\\s+/g, " ")
    .trim();
}

function field(xml: string, name: string) {
  const match = xml.match(new RegExp("<" + name + "(?:\\\\s[^>]*)?>([\\\\s\\\\S]*?)</" + name + ">", "i"));
  return match ? decodeXml(match[1]) : "";
}

function linkFor(entry: string) {
  const atom = entry.match(/<link\\b[^>]*href=["']([^"']+)["'][^>]*\\/?\\s*>/i);
  return atom?.[1] ? decodeXml(atom[1]) : field(entry, "link") || field(entry, "guid");
}

function categoryFor(title: string) {
  if (/admit card|hall ticket|call letter|city intimation/i.test(title)) return "Admit card";
  if (/result|scorecard|merit list|selection list/i.test(title)) return "Result";
  if (/answer key|response sheet/i.test(title)) return "Answer key";
  if (/syllabus|exam pattern|previous paper/i.test(title)) return "Study resource";
  if (/admission|counselling|entrance/i.test(title)) return "Admission";
  if (/scholarship|fellowship|stipend/i.test(title)) return "Scholarship";
  return "Recruitment";
}

function parseFeed(xml: string, source: string): Update[] {
  const entries = [
    ...[...xml.matchAll(/<item(?:\\s[^>]*)?>([\\s\\S]*?)<\\/item>/gi)].map((match) => match[1]),
    ...[...xml.matchAll(/<entry(?:\\s[^>]*)?>([\\s\\S]*?)<\\/entry>/gi)].map((match) => match[1]),
  ];
  return entries.map((entry) => {
    const title = field(entry, "title");
    const rawUrl = linkFor(entry);
    const summary = (field(entry, "description") || field(entry, "summary") || field(entry, "content")).slice(0, 280);
    const publishedAt = field(entry, "pubDate") || field(entry, "published") || field(entry, "updated");
    try {
      const url = new URL(rawUrl);
      if (!title || url.protocol !== "https:" || url.username || url.password) return null;
      return { title, url: url.toString(), summary, publishedAt, category: categoryFor(title), source };
    } catch {
      return null;
    }
  }).filter((item): item is Update => Boolean(item));
}

async function getFeed(feed: (typeof feeds)[number]): Promise<Update[]> {
  try {
    const response = await fetch(feed.url, {
      headers: {
        "user-agent": "R-Alpha-Education/1.0 (+https://r-alpha-education.vercel.app)",
        accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
      },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return [];
    const xml = await response.text();
    if (!xml || xml.length > 2_000_000) return [];
    return parseFeed(xml, feed.name);
  } catch {
    return [];
  }
}

async function getLatestUpdates(): Promise<Update[]> {
  const batches = await Promise.all(feeds.map(getFeed));
  const unique = new Map<string, Update>();
  for (const item of batches.flat()) {
    if (!unique.has(item.url)) unique.set(item.url, item);
  }
  return [...unique.values()]
    .sort((a, b) => {
      const aTime = Date.parse(a.publishedAt);
      const bTime = Date.parse(b.publishedAt);
      return (Number.isFinite(bTime) ? bTime : 0) - (Number.isFinite(aTime) ? aTime : 0);
    })
    .slice(0, 20);
}

export async function LiveExamUpdates() {
  const updates = await getLatestUpdates();
  const sources = [...new Set(updates.map((item) => item.source))];
  return (
    <section className="content-section live-exam-feed" aria-labelledby="live-exam-feed-title">
      <div className="section-intro compact">
        <div><span className="eyebrow">MULTI-SOURCE DISCOVERY · REFRESHES EVERY 15 MINUTES</span><h2 id="live-exam-feed-title">Latest updates.<br /><em>One place to scan.</em></h2></div>
        <p>Collected from independent education-information feeds. Confirm every date, eligibility rule and action against the issuing authority's original notice.</p>
      </div>
      {updates.length ? (
        <>
          <p className="roadmap-footnote">Feeds responding on this refresh: {sources.join(", ")}. A source may be temporarily unavailable; the page keeps working with the feeds that respond.</p>
          <div className="live-listings">
            {updates.map((item) => (
              <article className="live-listing" key={item.url}>
                <div className="live-listing-top"><span>{item.source} · {item.category}</span><strong>External update</strong></div>
                <h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
                {item.summary && <p>{item.summary}</p>}
                <div className="live-listing-meta"><span>{item.publishedAt && Number.isFinite(Date.parse(item.publishedAt)) ? new Date(item.publishedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Publication time not supplied"}</span><span>Source: {item.source}</span></div>
                <a className="underlined-link" href={item.url} target="_blank" rel="noopener noreferrer">Read source update ↗</a>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="calendar-empty"><span className="eyebrow">LIVE FEEDS TEMPORARILY UNAVAILABLE</span><h2>Source connections<br /><em>are taking a pause.</em></h2><p>Open a discovery source directly while the next refresh is attempted.</p>{feeds.map((feed) => <p key={feed.name}><a className="underlined-link" href={feed.url} target="_blank" rel="noopener noreferrer">Open {feed.name} feed ↗</a></p>)}</div>
      )}
      <p className="roadmap-footnote">R-Alpha Education displays only headlines and short summaries with source attribution. Independent aggregators are discovery sources, not government authorities. Official dates, eligibility, fees and application actions must be checked against the issuing body. Full articles are not reproduced.</p>
    </section>
  );
}
