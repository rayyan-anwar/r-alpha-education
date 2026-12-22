import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const allowedHosts = new Set([
  "upsc.gov.in", "ssc.gov.in", "nta.ac.in", "rrbcdg.gov.in", "ibps.in",
  "cbse.gov.in", "cisce.org", "ctet.nic.in", "uppsc.up.nic.in",
  "upsssc.gov.in", "scholarships.gov.in", "scholarship.up.gov.in",
  "ugc.gov.in", "aicte-india.org", "ncs.gov.in", "employmentnews.gov.in",
  "sarkariresult.com", "freejobalert.com",
]);

type Source = { id: string; name: string; authority_type: string; url: string };

async function checkSource(source: Source) {
  const checkedAt = new Date().toISOString();
  try {
    const url = new URL(source.url);
    if (url.protocol !== "https:" || !allowedHosts.has(url.hostname.replace(/^www\./, ""))) {
      return { id: source.id, name: source.name, authorityType: source.authority_type, url: source.url, state: "blocked", statusCode: null, checkedAt };
    }
    const response = await fetch(url, {
      method: "GET",
      headers: { "user-agent": "R-Alpha-Education-Source-Health/1.0 (+https://r-alpha-education.vercel.app)", accept: "text/html,application/xhtml+xml" },
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    await response.body?.cancel();
    const state = response.status >= 200 && response.status < 400
      ? "online"
      : response.status === 403 || response.status === 429
        ? "restricted"
        : "unavailable";
    return { id: source.id, name: source.name, authorityType: source.authority_type, url: source.url, state, statusCode: response.status, checkedAt };
  } catch {
    return { id: source.id, name: source.name, authorityType: source.authority_type, url: source.url, state: "unavailable", statusCode: null, checkedAt };
  }
}

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sources")
    .select("id,name,authority_type,url")
    .in("authority_type", ["official", "discovery"])
    .order("authority_type", { ascending: true })
    .order("name", { ascending: true })
    .limit(30);
  if (error) return NextResponse.json({ error: "Source directory is temporarily unavailable." }, { status: 503 });

  const sources = (data ?? []) as Source[];
  const results: Awaited<ReturnType<typeof checkSource>>[] = [];
  for (let index = 0; index < sources.length; index += 4) {
    const batch = await Promise.all(sources.slice(index, index + 4).map(checkSource));
    results.push(...batch);
  }
  return NextResponse.json({ sources: results, checkedAt: new Date().toISOString() }, {
    headers: { "Cache-Control": "private, max-age=300, stale-while-revalidate=600" },
  });
}
