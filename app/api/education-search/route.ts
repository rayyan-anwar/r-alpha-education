import { NextRequest, NextResponse } from "next/server";
import { createSign } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { redisGet, redisSet } from "@/lib/redis-cache";

export const dynamic = "force-dynamic";

type Account = { client_email: string; private_key: string; token_uri?: string };
type SearchResult = { title: string; link: string; snippet: string; source: string };

const trustedHosts = new Set([
  "upsc.gov.in", "ssc.gov.in", "nta.ac.in", "rrbcdg.gov.in", "ibps.in",
  "cbse.gov.in", "cisce.org", "ctet.nic.in", "uppsc.up.nic.in",
  "upsssc.gov.in", "scholarships.gov.in", "scholarship.up.gov.in",
  "ugc.gov.in", "aicte-india.org", "ncs.gov.in", "employmentnews.gov.in",
  "sarkariresult.com", "freejobalert.com", "rbi.org.in", "ipa.org.in",
  "nhpcindia.com",
]);

function base64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

async function createGoogleAccessToken(account: Account) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64Url(JSON.stringify({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: account.token_uri || "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = header + "." + claims;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const assertion = unsigned + "." + signer.sign(account.private_key, "base64url");
  const response = await fetch(account.token_uri || "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Google Cloud authentication failed.");
  const payload = await response.json() as { access_token?: string };
  if (!payload.access_token) throw new Error("Missing Google access token.");
  return payload.access_token;
}

async function googleCseSearch(query: string, key: string, cx: string, trustedOnly: boolean): Promise<SearchResult[]> {
  const scopedQuery = trustedOnly
    ? query + " (site:gov.in OR site:ac.in OR site:upsc.gov.in OR site:ssc.gov.in OR site:nta.ac.in OR site:scholarships.gov.in OR site:rbi.org.in OR site:nhpcindia.com OR site:ipa.org.in)"
    : query;
  const params = new URLSearchParams({ key, cx, q: scopedQuery, num: "10" });
  const response = await fetch("https://www.googleapis.com/customsearch/v1?" + params.toString(), {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Google Programmable Search is temporarily unavailable.");
  const payload = await response.json() as {
    items?: Array<{ title?: string; link?: string; snippet?: string; displayLink?: string }>;
  };
  return (payload.items ?? []).flatMap((item) => {
    if (!item.title || !item.link) return [];
    try {
      const url = new URL(item.link);
      if (url.protocol !== "https:") return [];
      const host = url.hostname.replace(/^www\./, "");
      if (trustedOnly && !host.endsWith(".gov.in") && !host.endsWith(".ac.in")
        && !host.endsWith(".edu.in") && !trustedHosts.has(host)) return [];
      return [{ title: item.title, link: url.toString(), snippet: item.snippet || "", source: item.displayLink || host }];
    } catch {
      return [];
    }
  });
}

async function vertexTrustedSearch(query: string): Promise<SearchResult[] | null> {
  const project = process.env.GOOGLE_CLOUD_PROJECT_ID;
  const store = process.env.VERTEX_SEARCH_DATA_STORE_ID;
  const location = process.env.VERTEX_SEARCH_LOCATION || "global";
  const rawAccount = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!project || !store || !rawAccount) return null;

  const account = JSON.parse(rawAccount) as Account;
  if (!account.client_email || !account.private_key) throw new Error("Invalid Google service account configuration.");
  const bearer = await createGoogleAccessToken(account);
  const endpoint = "https://discoveryengine.googleapis.com/v1/projects/" + encodeURIComponent(project)
    + "/locations/" + encodeURIComponent(location)
    + "/collections/default_collection/dataStores/" + encodeURIComponent(store)
    + "/servingConfigs/default_search:search";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: "Bearer " + bearer, "Content-Type": "application/json" },
    body: JSON.stringify({ query, pageSize: 10, contentSearchSpec: { snippetSpec: { returnSnippet: true } } }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Trusted-source search is temporarily unavailable.");
  const payload = await response.json() as {
    results?: Array<{ document?: { derivedStructData?: { title?: string; link?: string; snippets?: Array<{ snippet?: string }> } } }>;
  };
  return (payload.results ?? []).flatMap(({ document }) => {
    const data = document?.derivedStructData;
    if (!data?.title || !data.link) return [];
    try {
      const url = new URL(data.link);
      if (url.protocol !== "https:") return [];
      const host = url.hostname.replace(/^www\./, "");
      if (!host.endsWith(".gov.in") && !host.endsWith(".ac.in") && !host.endsWith(".edu.in")
        && !trustedHosts.has(host)) return [];
      return [{
        title: data.title,
        link: url.toString(),
        snippet: data.snippets?.[0]?.snippet || "",
        source: url.hostname.replace(/^www\./, ""),
      }];
    } catch {
      return [];
    }
  });
}

async function databaseSearch(query: string, trustedOnly: boolean, origin: string): Promise<SearchResult[]> {
  const supabase = await createClient();
  const safeTerm = query.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim();
  if (safeTerm.length < 2) return [];
  const pattern = `%${safeTerm}%`;

  const [noticesAll, noticesOfficial, exams, opportunities, scholarships, courses, catalogue] = await Promise.all([
    supabase.from("collected_notices")
      .select("title,summary,category,source_name,authority_type,original_url,canonical_url,published_at")
      .eq("status", "active")
      .or(`title.ilike.${pattern},summary.ilike.${pattern},category.ilike.${pattern}`)
      .order("published_at", { ascending: false }).limit(8),
    supabase.from("collected_notices")
      .select("title,summary,category,source_name,authority_type,original_url,canonical_url,published_at")
      .eq("status", "active")
      .eq("authority_type", "official")
      .or(`title.ilike.${pattern},summary.ilike.${pattern},category.ilike.${pattern}`)
      .order("published_at", { ascending: false }).limit(8),
    supabase.from("exam_events")
      .select("title,exam_name,event_type,event_date,date_status,official_notice_url,verified_at")
      .eq("status", "published")
      .not("official_notice_url", "is", null)
      .or(`title.ilike.${pattern},exam_name.ilike.${pattern},event_type.ilike.${pattern}`)
      .order("event_date", { ascending: true }).limit(5),
    supabase.from("opportunities")
      .select("title,summary,eligibility,location,deadline,official_notice_url,verified_at")
      .eq("status", "published")
      .not("official_notice_url", "is", null)
      .or(`title.ilike.${pattern},summary.ilike.${pattern},eligibility.ilike.${pattern}`)
      .order("deadline", { ascending: true }).limit(4),
    supabase.from("scholarships")
      .select("title,summary,eligibility,location,deadline,official_notice_url,verified_at")
      .eq("status", "published")
      .not("official_notice_url", "is", null)
      .or(`title.ilike.${pattern},summary.ilike.${pattern},eligibility.ilike.${pattern}`)
      .order("deadline", { ascending: true }).limit(4),
    supabase.from("courses").select("id,title,description,subject,level")
      .eq("status", "published")
      .or(`title.ilike.${pattern},description.ilike.${pattern},subject.ilike.${pattern},level.ilike.${pattern}`)
      .limit(4),
    supabase.from("education_catalog_nodes").select("title,description,slug,node_type")
      .eq("is_active", true)
      .or(`title.ilike.${pattern},description.ilike.${pattern},slug.ilike.${pattern}`)
      .limit(4),
  ]);

  for (const result of [noticesAll, noticesOfficial, exams, opportunities, scholarships, courses, catalogue]) {
    if (result.error) console.error("Education search table query failed", result.error.message);
  }

  const results: SearchResult[] = [];
  const safeLink = (value: string | null) => {
    if (!value) return null;
    try {
      const url = new URL(value, origin);
      if (url.protocol !== "https:") return null;
      const host = url.hostname.replace(/^www\./, "");
      if (trustedOnly && !host.endsWith(".gov.in") && !host.endsWith(".ac.in")
        && !host.endsWith(".edu.in") && !trustedHosts.has(host)) return null;
      return url.toString();
    } catch {
      return null;
    }
  };

  const noticeRows = trustedOnly ? noticesOfficial.data ?? [] : noticesAll.data ?? [];
  for (const item of noticeRows) {
    const link = safeLink(item.canonical_url || item.original_url);
    if (!link || (trustedOnly && item.authority_type !== "official")) continue;
    results.push({
      title: item.title,
      link,
      snippet: item.summary || [item.category, item.published_at].filter(Boolean).join(" · "),
      source: item.source_name || "Exam notice",
    });
  }
  for (const item of exams.data ?? []) {
    if (trustedOnly && !item.verified_at) continue;
    const link = safeLink(item.official_notice_url);
    if (!link) continue;
    results.push({
      title: item.title || item.exam_name,
      link,
      snippet: [item.event_type, item.event_date, item.date_status].filter(Boolean).join(" · "),
      source: "Verified exam calendar",
    });
  }
  for (const item of opportunities.data ?? []) {
    if (trustedOnly && !item.verified_at) continue;
    const link = safeLink(item.official_notice_url);
    if (!link) continue;
    results.push({
      title: item.title,
      link,
      snippet: [item.summary, item.eligibility, item.location, item.deadline].filter(Boolean).join(" · "),
      source: "Verified opportunity",
    });
  }
  for (const item of scholarships.data ?? []) {
    if (trustedOnly && !item.verified_at) continue;
    const link = safeLink(item.official_notice_url);
    if (!link) continue;
    results.push({
      title: item.title,
      link,
      snippet: [item.summary, item.eligibility, item.location, item.deadline].filter(Boolean).join(" · "),
      source: "Verified scholarship",
    });
  }
  if (!trustedOnly) {
    for (const item of courses.data ?? []) {
      results.push({
        title: item.title,
        link: new URL(`/courses/${item.id}`, origin).toString(),
        snippet: [item.subject, item.level, item.description].filter(Boolean).join(" · "),
        source: "R-Alpha course",
      });
    }
    for (const item of catalogue.data ?? []) {
      results.push({
        title: item.title,
        link: new URL("/learn", origin).toString(),
        snippet: [item.node_type, item.description].filter(Boolean).join(" · "),
        source: "Learning catalogue",
      });
    }
  }

  const unique = new Map<string, SearchResult>();
  for (const result of results) {
    if (!unique.has(result.link)) unique.set(result.link, result);
  }
  return [...unique.values()].slice(0, 10);
}

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 160);
  const mode = request.nextUrl.searchParams.get("mode") === "trusted" ? "trusted" : "all";
  const trustedOnly = mode === "trusted";
  if (query.length < 2) return NextResponse.json({ configured: true, results: [] });
  const cacheKey = "education-search:v2:" + mode + ":" + encodeURIComponent(query.toLowerCase());
  const cached = await redisGet<{ configured: boolean; results: SearchResult[] }>(cacheKey);
  if (cached) return NextResponse.json(cached, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600", "X-Cache": "REDIS-HIT" } });

  const key = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_ID;
  if (key && cx) {
    try {
      const results = await googleCseSearch(query, key, cx, trustedOnly);
      if (results.length) { const payload = { configured: true, results }; await redisSet(cacheKey, payload, 180); return NextResponse.json(payload, { headers: { "Cache-Control": "public, s-maxage=180, stale-while-revalidate=900", "X-Cache": "MISS" } }); }
    } catch (error) {
      console.error("Programmable search fallback", error instanceof Error ? error.message : "unknown");
    }
  }

  if (trustedOnly) {
    try {
      const results = await vertexTrustedSearch(query);
      if (results?.length) { const payload = { configured: true, results }; await redisSet(cacheKey, payload, 180); return NextResponse.json(payload, { headers: { "Cache-Control": "public, s-maxage=180, stale-while-revalidate=900", "X-Cache": "MISS" } }); }
    } catch (error) {
      console.error("Trusted-source search fallback", error instanceof Error ? error.message : "unknown");
    }
  }

  try {
    const results = await databaseSearch(query, trustedOnly, request.nextUrl.origin);
    const payload = { configured: true, results };
    await redisSet(cacheKey, payload, 180);
    return NextResponse.json(payload, { headers: { "Cache-Control": "public, s-maxage=180, stale-while-revalidate=900", "X-Cache": "MISS" } });
  } catch (error) {
    console.error("Education database search error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ configured: false, results: [], error: "Search is temporarily unavailable." }, { status: 503 });
  }
}
