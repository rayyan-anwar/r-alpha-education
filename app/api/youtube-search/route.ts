import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type YouTubeItem = {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    description?: string;
    channelTitle?: string;
    publishedAt?: string;
    thumbnails?: { high?: { url?: string }; medium?: { url?: string }; default?: { url?: string } };
  };
};

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (query.length < 2) return NextResponse.json({ configured: true, videos: [] });
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return NextResponse.json({ configured: false, videos: [] });

  try {
    const url = new URL("https://www.googleapis.com/youtube/v3/search");
    url.search = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      maxResults: "12",
      order: "relevance",
      safeSearch: "moderate",
      videoEmbeddable: "true",
      key: apiKey,
    }).toString();
    const response = await fetch(url, { next: { revalidate: 900 } });
    if (!response.ok) {
      console.error("YouTube search API returned", response.status);
      return NextResponse.json({ configured: true, videos: [], error: "YouTube search is temporarily unavailable. Please try again later." }, { status: 502 });
    }
    const payload = await response.json() as { items?: YouTubeItem[] };
    const videos = (payload.items ?? []).flatMap((item) => {
      const id = item.id?.videoId;
      const snippet = item.snippet;
      if (!id || !snippet?.title) return [];
      const thumbnail = snippet.thumbnails?.high?.url ?? snippet.thumbnails?.medium?.url ?? snippet.thumbnails?.default?.url;
      if (!thumbnail) return [];
      try {
        const host = new URL(thumbnail).hostname;
        if (!(host === "ytimg.com" || host.endsWith(".ytimg.com") || host === "youtube.com" || host.endsWith(".youtube.com"))) return [];
      } catch { return []; }
      return [{
        id,
        title: snippet.title,
        description: (snippet.description ?? "").slice(0, 240),
        channel: snippet.channelTitle ?? "YouTube creator",
        publishedAt: snippet.publishedAt ?? "",
        thumbnail,
      }];
    });
    return NextResponse.json({ configured: true, videos }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch {
    return NextResponse.json({ configured: true, videos: [], error: "Unable to reach YouTube right now." }, { status: 502 });
  }
}
