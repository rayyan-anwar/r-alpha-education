"use client";

import { useEffect, useState } from "react";

type SourceStatus = {
  id: string;
  name: string;
  authorityType: string;
  url: string;
  state: "online" | "restricted" | "unavailable" | "blocked";
  statusCode: number | null;
  checkedAt: string;
};

export function OfficialSourceStatus() {
  const [sources, setSources] = useState<SourceStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/official-source-status", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("The source status check is temporarily unavailable.");
        return response.json() as Promise<{ sources?: SourceStatus[] }>;
      })
      .then((data) => setSources(data.sources ?? []))
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name === "AbortError") return;
        setError("Source status could not be refreshed. Open the issuing authority directly.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <section className="official-source-status" aria-labelledby="official-source-status-title">
      <div className="official-source-status-heading">
        <div><span className="eyebrow">SOURCE HEALTH CHECK</span><h2 id="official-source-status-title">Check the source before you act.</h2></div>
        <p>{loading ? "Checking trusted source websites…" : error || "Website reachability only. A reachable website does not confirm that a notice is current."}</p>
      </div>
      {sources.length > 0 ? (
        <ul className="official-source-status-list">
          {sources.map((source) => (
            <li key={source.id}>
              <span className="official-source-status-name">{source.name}<small>{source.authorityType === "official" ? "Issuing authority" : "Discovery portal"}</small></span>
              <span className={"source-health source-health-" + source.state}>
                <i aria-hidden="true" />{source.state === "online" ? "Reachable" : source.state === "restricted" ? "Access restricted" : source.state === "blocked" ? "Not checked" : "Unavailable"}
              </span>
              <a href={source.url} target="_blank" rel="noreferrer" aria-label={"Open " + source.name}>Open ↗</a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="official-source-status-empty">{error || (loading ? "Loading source directory…" : "No sources are available yet.")}</p>
      )}
      <p className="official-source-status-footnote">Checks run when this panel loads. Some government websites restrict automated requests; use the official link if a status is restricted or unavailable. This check never invents exam dates or application status.</p>
    </section>
  );
}
