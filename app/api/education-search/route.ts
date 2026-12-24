import { NextRequest, NextResponse } from "next/server";
import { createSign } from "node:crypto";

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

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 160);
  const mode = request.nextUrl.searchParams.get("mode") === "trusted" ? "trusted" : "all";
  const trustedOnly = mode === "trusted";
  if (query.length < 2) return NextResponse.json({ configured: true, results: [] });

  const key = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_ID;
  if (key && cx) {
    try {
      const results = await googleCseSearch(query, key, cx, trustedOnly);
      return NextResponse.json({ configured: true, results });
    } catch (error) {
      console.error("Google Programmable Search error", error instanceof Error ? error.message : "unknown");
      return NextResponse.json({ configured: true, results: [], error: "Google search is temporarily unavailable." }, { status: 502 });
    }
  }

  if (!trustedOnly) return NextResponse.json({ configured: false, results: [] });

  try {
    const results = await vertexTrustedSearch(query);
    if (results === null) return NextResponse.json({ configured: false, results: [] });
    return NextResponse.json({ configured: true, results });
  } catch (error) {
    console.error("Vertex AI Search error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ configured: true, results: [], error: "Trusted-source search could not complete. Check Google Cloud configuration." }, { status: 502 });
  }
}
