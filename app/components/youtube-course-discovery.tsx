"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { FormEvent } from "react";

type Video = { id: string; title: string; description: string; thumbnail: string; channel: string; publishedAt: string };
type SearchResponse = { configured: boolean; videos: Video[]; error?: string };

export function YouTubeCourseDiscovery({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(initialQuery);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(Boolean(initialQuery));
  const [message, setMessage] = useState("");
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  useEffect(() => {
    if (!submitted.trim()) return;
    const controller = new AbortController();
    fetch("/api/youtube-search?q=" + encodeURIComponent(submitted), { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as SearchResponse;
        if (!response.ok) throw new Error(data.error || "Video search is temporarily unavailable.");
        if (!data.configured) {
          setVideos([]);
          setMessage("YouTube previews need an API key to be enabled by the site administrator. You can still open the matching YouTube search.");
          return;
        }
        setVideos(data.videos ?? []);
        if (!data.videos?.length) setMessage("No embeddable videos found for this topic. Try a broader search.");
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setMessage(error instanceof Error ? error.message : "Video search is temporarily unavailable.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [submitted]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActiveVideo(null);
    setMessage("");
    setLoading(true);
    setSubmitted(query.trim().slice(0, 100));
  }

  const searchTerm = submitted || query;\n  const youtubeSearch = "https://www.youtube.com/results?search_query=" + encodeURIComponent(searchTerm);\n  const slideShareSearch = "https://www.slideshare.net/search/slideshow?searchfrom=header&q=" + encodeURIComponent(searchTerm);

  return <section className="youtube-discovery" aria-labelledby="youtube-discovery-title">
    <div className="youtube-discovery-heading">
      <div><span className="eyebrow">VIDEO DISCOVERY</span><h2 id="youtube-discovery-title">Learn it on <em>YouTube.</em></h2>
        <p>Find related lectures and revision videos, preview YouTube results, or open matching slide decks on SlideShare.</p></div>
      <span className="youtube-mark">▶ YouTube</span>
    </div>
    <form className="youtube-search-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="youtube-topic-search">Search YouTube by topic</label>
      <input id="youtube-topic-search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} placeholder="Search a topic, chapter or concept" />
      <button type="submit" disabled={!query.trim() || loading}>{loading ? "Searching…" : "Find videos"}</button>\n      <a className="underlined-link" href={slideShareSearch} target="_blank" rel="noreferrer">Find slide decks ↗</a>
    </form>
    {loading && <p className="youtube-status" role="status">Finding related videos…</p>}
    {!loading && message && <div className="youtube-status"><p>{message}</p><a className="underlined-link" href={youtubeSearch} target="_blank" rel="noreferrer">Open YouTube search ↗</a> <a className="underlined-link" href={slideShareSearch} target="_blank" rel="noreferrer">Search SlideShare ↗</a></div>}
    {videos.length > 0 && <><div className="youtube-results-meta"><span>{videos.length} related videos</span><span><a href={youtubeSearch} target="_blank" rel="noreferrer">See more on YouTube ↗</a> · <a href={slideShareSearch} target="_blank" rel="noreferrer">Find slide decks on SlideShare ↗</a></span></div>
      <div className="youtube-video-grid">{videos.map((video) => <article className="youtube-video-card" key={video.id}>
        {activeVideo === video.id ? <div className="youtube-preview"><iframe src={"https://www.youtube-nocookie.com/embed/" + video.id + "?autoplay=1"} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> :
          <button className="youtube-thumbnail" type="button" onClick={() => setActiveVideo(video.id)} aria-label={"Preview video: " + video.title}>
            <Image src={video.thumbnail} alt="" width={480} height={270} unoptimized /><span aria-hidden="true">▶</span>
          </button>}
        <div className="youtube-video-copy"><h3>{video.title}</h3><p>{video.channel}</p><a href={"https://www.youtube.com/watch?v=" + video.id} target="_blank" rel="noreferrer">Open on YouTube ↗</a></div>
      </article>)}</div></>}
    <p className="youtube-disclaimer">Videos and slide decks are hosted by their respective providers and creators. R-Alpha does not claim ownership or endorse every result. Check the creator, licence and lesson quality before relying on a resource.</p>
  </section>;
}
