import { createHash } from "node:crypto";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

const sources = [
  { id: "upsc-calendar", name: "UPSC examination calendar", url: "https://www.upsc.gov.in/examination-calendar/" },
  { id: "upsc-notifications", name: "UPSC examination notifications", url: "https://www.upsc.gov.in/exam-notification/" },
  { id: "upsc-active-exams", name: "UPSC active examinations", url: "https://www.upsc.gov.in/active-examinations/" },
  { id: "nta-exams", name: "NTA examination pages", url: "https://examination.nta.gov.in/exams/" },
  { id: "nta-notices", name: "NTA notices", url: "https://examination.nta.gov.in/notices/" },
  { id: "nta-documents", name: "NTA official documents", url: "https://examination.nta.gov.in/documents/" },
  { id: "ssc-calendar", name: "SSC examination calendar", url: "https://ssc.gov.in/for-candidates/examination-calendar" },
];

const newline = String.fromCharCode(10);
const file = "docs/official-source-snapshots.json";
let previous = {};
try { previous = JSON.parse(readFileSync(file, "utf8")); } catch { previous = {}; }
const next = { schemaVersion: 1, sources: { ...(previous.sources ?? {}) } };
const changed = [];
const failures = [];
let successful = 0;

for (const source of sources) {
  try {
    const response = await fetch(source.url, {
      headers: { "user-agent": "R-Alpha-Education-Official-Calendar-Watcher/1.0 (+https://r-alpha-education.vercel.app)" },
      signal: AbortSignal.timeout(25000),
      redirect: "follow",
    });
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

if (successful === 0) throw new Error("No official exam source could be checked.");
writeFileSync(file, JSON.stringify(next, null, 2) + newline);

const needsReview = changed.length > 0 || failures.length > 0;
const summary = [
  changed.length ? "Changed sources requiring editorial review: " + changed.join(", ") : "No official source content changes detected.",
  failures.length ? "Fetch failures requiring a retry: " + failures.join("; ") : "All source requests succeeded.",
].join(newline);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, "needs_review=" + String(needsReview) + newline);
  appendFileSync(process.env.GITHUB_OUTPUT, "summary<<EOF" + newline + summary + newline + "EOF" + newline);
}
console.log(summary);
