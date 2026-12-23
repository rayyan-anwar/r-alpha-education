import { NextRequest, NextResponse } from "next/server";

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
  if (q.length < 2) return NextResponse.json({ papers: [], books: [] });

  const [paperResult, bookResult] = await Promise.allSettled([
    fetch("https://api.openalex.org/works?" + new URLSearchParams({
      search: q, per_page: "10", sort: "relevance_score:desc",
      select: "id,title,publication_year,authorships,primary_location,best_oa_location,open_access",
    }), { next: { revalidate: 1800 }, signal: AbortSignal.timeout(9000) }),
    fetch("https://openlibrary.org/search.json?" + new URLSearchParams({
      q, limit: "10", fields: "key,title,author_name,first_publish_year,edition_key,cover_i",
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

  return NextResponse.json({
    papers, books,
    availability: {
      papers: paperResult.status === "fulfilled" && paperResult.value.ok,
      books: bookResult.status === "fulfilled" && bookResult.value.ok,
    },
    note: "Metadata is supplied by OpenAlex and Open Library. Access and reuse rights remain with each publisher or rights holder.",
  }, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
