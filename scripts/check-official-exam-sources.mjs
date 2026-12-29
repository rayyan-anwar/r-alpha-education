import { createHash } from "node:crypto";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

const sources = [
  { id: "upsc-calendar", name: "UPSC examination calendar", url: "https://www.upsc.gov.in/examination-calendar/", fallbackUrls: ["https://cms.upsc.gov.in/examination-calendar/"] },
  { id: "upsc-notifications", name: "UPSC examination notifications", url: "https://www.upsc.gov.in/exam-notification/", fallbackUrls: ["https://cms.upsc.gov.in/exam-notification/"] },
  { id: "upsc-active-exams", name: "UPSC active examinations", url: "https://www.upsc.gov.in/active-examinations/", fallbackUrls: ["https://cms.upsc.gov.in/active-examinations/"] },
  { id: "nta-exams", name: "NTA examination pages", url: "https://examination.nta.gov.in/exams/" },
  { id: "nta-notices", name: "NTA notices", url: "https://examination.nta.gov.in/notices/" },
  { id: "nta-documents", name: "NTA official documents", url: "https://examination.nta.gov.in/documents/" },
  { id: "ssc-calendar", name: "SSC examination calendar", url: "https://ssc.gov.in/for-candidates/examination-calendar", fallbackUrls: ["https://ssc.gov.in/for-candidates/examination-calendar/", "https://ssc.gov.in/"] },
];

const newline = String.fromCharCode(10);

async function fetchOfficialSource(source) {
  let lastError;
  const candidateUrls = [source.url, ...(source.fallbackUrls ?? [])];
  for (const candidateUrl of candidateUrls) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(candidateUrl, {
          headers: {
            "user-agent": "Mozilla/5.0 (compatible; R-Alpha-Education-Official-Calendar-Watcher/1.0; +https://r-alpha-education.vercel.app)",
            accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8",
            "accept-language": "en-IN,en;q=0.9",
          },
          signal: AbortSignal.timeout(25000),
          redirect: "follow",
        });
        if (response.ok) return response;
        lastError = new Error("HTTP " + response.status + " from " + candidateUrl);
        if (response.status >= 400 && response.status < 500 && response.status !== 429) break;
      } catch (error) {
        lastError = error;
      }
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("request failed");
}

const file = "docs/official-source-snapshots.json";
let previous = {};
try { previous = JSON.parse(readFileSync(file, "utf8")); } catch { previous = {}; }
const next = { schemaVersion: 1, sources: { ...(previous.sources ?? {}) } };
const changed = [];
const failures = [];
let successful = 0;

for (const source of sources) {
  try {
    const response = await fetchOfficialSource(source);
    if (!response.ok) {
      failures.push(source.name + ": HTTP " + response.status);
      continue;
    }
    const html = await response.text();
    if (html.length < 500) {
      failures.push(source.name + ": response unexpectedly short");
      continue;
    }
    const normalized = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--([\s\S]*?)-->/g, " ")
      .replace(/Visitor No:.*?(?=<|$)/gi, " ")
      .replace(/Last Updated:.*?(?=<|$)/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    const hash = createHash("sha256").update(normalized).digest("hex");
    const old = previous.sources?.[source.id];
    if (old?.hash && old.hash !== hash) changed.push(source.name);
    next.sources[source.id] = {
      name: source.name,
      url: source.url,
      checkedUrl: response.url,
      hash,
      checkedAt: new Date().toISOString(),
      httpStatus: response.status,
      lastModified: response.headers.get("last-modified"),
      etag: response.headers.get("etag"),
    };
    successful++;
  } catch (error) {
    failures.push(source.name + ": " + (error instanceof Error ? error.message : "request failed"));
  }
}

if (successful > 0) {
  writeFileSync(file, JSON.stringify(next, null, 2) + newline);
}

const needsReview = successful === 0 || changed.length > 0 || failures.length > 0;
const summary = [
  successful === 0 ? "No official source could be checked successfully. Existing source fingerprints were preserved." : changed.length ? "Changed sources requiring editorial review: " + changed.join(", ") : "No official source content changes detected.",
  failures.length ? "Fetch failures requiring a retry: " + failures.join("; ") : "All source requests succeeded.",
].join(newline);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, "needs_review=" + String(needsReview) + newline);
  appendFileSync(process.env.GITHUB_OUTPUT, "summary<<EOF" + newline + summary + newline + "EOF" + newline);
}
console.log(summary);
