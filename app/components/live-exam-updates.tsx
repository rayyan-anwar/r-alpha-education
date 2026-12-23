type Update = {
  title: string;
  url: string;
  summary: string;
  publishedAt: string;
  category: string;
  source: string;
};

type Feed = { name: string; url: string };

function googleNewsFeed(name: string, query: string): Feed {
  const params = new URLSearchParams({
    q: query,
    hl: "en-IN",
    gl: "IN",
    ceid: "IN:en",
  });
  return { name: "Google News discovery · " + name, url: "https://news.google.com/rss/search?" + params.toString() };
}

const feeds: Feed[] = [
  { name: "FreeJobAlert", url: "https://www.freejobalert.com/feed/" },
  { name: "UPSC official RSS", url: "https://www.upsc.gov.in/rss-feed/" },
  googleNewsFeed("SSC", "site:ssc.gov.in OR site:ssc.nic.in"),
  googleNewsFeed("NTA", "site:nta.ac.in OR site:examination.nta.gov.in"),
  googleNewsFeed("Railway Recruitment Boards", "site:rrbcdg.gov.in OR site:rrb.indianrailways.gov.in OR site:rrbapply.gov.in"),
  googleNewsFeed("Scholarships", "site:scholarships.gov.in OR site:scholarship.up.gov.in"),
  googleNewsFeed("Sarkari Result", "site:sarkariresult.com"),
];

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

function linkFor(entry: string) {
  const atom = entry.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);
  return atom?.[1] ? decodeXml(atom[1]) : field(entry, "link") || field(entry, "guid");
}

function categoryFor(title: string) {
  if (/admit card|hall ticket|call letter|city intimation|exam city/i.test(title)) return "Admit card";
  if (/result|scorecard|merit list|selection list/i.test(title)) return "Result";
  if (/answer key|response sheet|objection/i.test(title)) return "Answer key";
  if (/syllabus|exam pattern|previous paper/i.test(title)) return "Study resource";
  if (/admission|counselling|entrance|cuet|neet|jee/i.test(title)) return "Admission";
  if (/scholarship|fellowship|stipend/i.test(title)) return "Scholarship";
  if (/calendar|schedule|exam date|time table|timetable/i.test(title)) return "Exam schedule";
  return "Recruitment";
}

function parseFeed(xml: string, source: string): Update[] {
  const entries = [
    ...[...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map((match) => match[1]),
    ...[...xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)].map((match) => match[1]),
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

async function getFeed(feed: Feed): Promise<Update[]> {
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
    .slice(0, 30);
}

export async function LiveExamUpdates() {
  const updates = await getLatestUpdates();
  const sources = [...new Set(updates.map((item) => item.source))];
  return (
    <section className="content-section live-exam-feed" aria-labelledby="live-exam-feed-title">
      <div className="section-intro compact">
        <div><span className="eyebrow">AUTOMATIC DISCOVERY · REFRESHES EVERY 15 MINUTES</span><h2 id="live-exam-feed-title">Latest updates.<br /><em>One place to scan.</em></h2></div>
        <p>Updates are collected from an independent recruitment feed, the UPSC official RSS feed and search-index feeds targeting official SSC, NTA, Railway and scholarship domains.</p>
      </div>
      {updates.length ? (
        <>
          <p className="roadmap-footnote">Sources represented in the latest results: {sources.join(", ")}. Sources that do not publish a feed or are not indexed may not appear in this collection.</p>
          <div className="live-listings">
            {updates.map((item) => (
              <article className="live-listing" key={item.url}>
                <div className="live-listing-top"><span>{item.source} · {item.category}</span><strong>Collected update</strong></div>
                <h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
                {item.summary && <p>{item.summary}</p>}
                <div className="live-listing-meta"><span>{item.publishedAt && Number.isFinite(Date.parse(item.publishedAt)) ? new Date(item.publishedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Publication time not supplied"}</span><span>Source: {item.source}</span></div>
                <a className="underlined-link" href={item.url} target="_blank" rel="noopener noreferrer">Open collected update ↗</a>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="calendar-empty"><span className="eyebrow">SOURCES TEMPORARILY UNAVAILABLE</span><h2>Live collection<br /><em>will retry automatically.</em></h2><p>Open an issuing authority directly while the next refresh is attempted.</p>{[
          ["UPSC", "https://www.upsc.gov.in/"],
          ["SSC", "https://ssc.gov.in/home/notice-board"],
          ["NTA", "https://examination.nta.gov.in/notices/"],
          ["Railway Recruitment Boards", "https://www.rrbcdg.gov.in/"],
          ["National Scholarship Portal", "https://scholarships.gov.in/"],
          ["Sarkari Result", "https://www.sarkariresult.com/"],
        ].map(([name, url]) => <p key={name}><a className="underlined-link" href={url} target="_blank" rel="noopener noreferrer">Open {name} ↗</a></p>)}</div>
      )}
      <p className="roadmap-footnote">This is an automated discovery feed, not a government verification service. Google News results are discovery pointers and may lead through Google to the publisher. Confirm dates, eligibility, fees and application actions against the issuing authority. Only headlines and short summaries are displayed; full articles are not reproduced.</p>
    </section>
  );
}
