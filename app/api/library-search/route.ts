import { NextRequest, NextResponse } from "next/server";
import { redisGet, redisSet } from "@/lib/redis-cache";

export const dynamic = "force-dynamic";

type OpenAlexWork = {
  id?: string;
  title?: string;
  publication_year?: number;
  authorships?: Array<{ author?: { display_name?: string } }>;
  primary_location?: { landing_page_url?: string };
  best_oa_location?: { landing_page_url?: string; pdf_url?: string };
  open_access?: { is_oa?: boolean; oa_status?: string };
};
type CrossrefWork = {
  DOI?: string;
  title?: string[];
  author?: Array<{ given?: string; family?: string }>;
  published?: { "date-parts"?: number[][] };
  URL?: string;
};
type OpenLibraryBook = {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  edition_key?: string[];
  cover_i?: number;
};

function safeHttpUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch { return undefined; }
}

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 120);
  const page = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1));
  if (q.length < 2) return NextResponse.json({ papers: [], books: [], page, hasMore: false });
  const cacheKey = "library-search:v2:" + encodeURIComponent(q.toLowerCase()) + ":" + page;
  const cached = await redisGet<{ papers: unknown[]; books: unknown[]; availability: { papers: boolean; books: boolean }; note: string; page: number; hasMore: boolean }>(cacheKey);
  if (cached) return NextResponse.json(cached, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600", "X-Cache": "REDIS-HIT" } });

  const [paperResult, bookResult] = await Promise.allSettled([
    fetch("https://api.openalex.org/works?" + new URLSearchParams({
      search: q, per_page: "10", page: String(page),
    }), { headers: { "User-Agent": "R-Alpha-Education/1.0 (student resource discovery)" }, next: { revalidate: 1800 }, signal: AbortSignal.timeout(12000) }),
    fetch("https://openlibrary.org/search.json?" + new URLSearchParams({
      q, limit: "10", page: String(page), fields: "key,title,author_name,first_publish_year,edition_key,cover_i",
    }), { next: { revalidate: 1800 }, signal: AbortSignal.timeout(9000) }),
  ]);

  let papers: Array<{ id: string; title: string; authors: string; year?: number; url: string; pdf?: string; openAccess: boolean }> = [];
  let books: Array<{ key: string; title: string; authors: string; year?: number; url: string; cover?: string }> = [];

  if (paperResult.status === "fulfilled" && paperResult.value.ok) {
    const data = await paperResult.value.json() as { results?: OpenAlexWork[] };
    papers = (data.results ?? []).flatMap((work) => {
      const title = work.title?.trim();
      const url = safeHttpUrl(work.best_oa_location?.landing_page_url ?? work.primary_location?.landing_page_url ?? work.id);
      if (!title || !url) return [];
      const pdf = work.open_access?.is_oa ? safeHttpUrl(work.best_oa_location?.pdf_url) : undefined;
      return [{
        id: work.id ?? url, title,
        authors: (work.authorships ?? []).slice(0, 3).map((a) => a.author?.display_name).filter(Boolean).join(", ") || "Author details not supplied",
        year: work.publication_year, url, pdf, openAccess: Boolean(work.open_access?.is_oa),
      }];
    });
  }

  if (paperResult.status !== "fulfilled" || !paperResult.value.ok || papers.length === 0) {
    try {
      const crossrefResponse = await fetch("https://api.crossref.org/works?" + new URLSearchParams({ query: q, rows: "10", offset: String((page - 1) * 10), select: "DOI,title,author,published,URL" }), {
        headers: { "User-Agent": "R-Alpha-Education/1.0 (mailto:hello@r-alpha.education)" },
        next: { revalidate: 1800 }, signal: AbortSignal.timeout(10000),
      });
      if (crossrefResponse.ok) {
        const crossref = await crossrefResponse.json() as { message?: { items?: CrossrefWork[] } };
        papers = (crossref.message?.items ?? []).flatMap((work) => {
          const title = work.title?.[0]?.trim();
          const doi = work.DOI?.trim();
          if (!title || !doi) return [];
          const dateParts = work.published?.["date-parts"]?.[0];
          return [{
            id: doi, title,
            authors: (work.author ?? []).slice(0, 3).map((a) => [a.given, a.family].filter(Boolean).join(" ")).filter(Boolean).join(", ") || "Author details not supplied",
            year: dateParts?.[0], url: "https://doi.org/" + encodeURIComponent(doi), openAccess: false,
          }];
        });
      }
    } catch { /* OpenAlex remains the primary source; Crossref is a metadata fallback. */ }
  }

  if (bookResult.status === "fulfilled" && bookResult.value.ok) {
    const data = await bookResult.value.json() as { docs?: OpenLibraryBook[] };
    books = (data.docs ?? []).flatMap((book) => {
      if (!book.key || !book.title) return [];
      return [{
        key: book.key, title: book.title,
        authors: (book.author_name ?? []).slice(0, 3).join(", ") || "Author details not supplied",
        year: book.first_publish_year,
        url: "https://openlibrary.org" + book.key,
        cover: book.cover_i ? "https://covers.openlibrary.org/b/id/" + book.cover_i + "-M.jpg" : undefined,
      }];
    });
  }

  const payload = {
    papers, books, page,
    hasMore: papers.length === 10 || books.length === 10,
    availability: {
      papers: papers.length > 0,
      books: bookResult.status === "fulfilled" && bookResult.value.ok,
    },
    note: "Research metadata is supplied by OpenAlex or Crossref; book metadata is supplied by Open Library. Access and reuse rights remain with each publisher or rights holder.",
  };
  await redisSet(cacheKey, payload, 900);
  return NextResponse.json(payload, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600", "X-Cache": "MISS" } });
}
