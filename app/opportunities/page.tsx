import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Jobs and opportunities | R-Alpha Education", description: "Find official sources for jobs, internships and apprenticeships." };
const directories = [
  { name: "Union Public Service Commission", type: "Central government recruitment", url: "https://www.upsc.gov.in/" },
  { name: "Staff Selection Commission", type: "Central government recruitment", url: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", type: "Railway recruitment", url: "https://www.rrbcdg.gov.in/" },
  { name: "Institute of Banking Personnel Selection", type: "Banking recruitment", url: "https://www.ibps.in/" },
  { name: "National Career Service", type: "Employment and career services", url: "https://www.ncs.gov.in/" },
  { name: "Employment News", type: "Official employment publication", url: "https://employmentnews.gov.in/" },
  { name: "Apprenticeship India", type: "Apprenticeship opportunities", url: "https://www.apprenticeshipindia.gov.in/" },
];

type Props = { searchParams: Promise<{ q?: string; place?: string; status?: string }> };

export default async function OpportunitiesPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60);
  const place = (params.place ?? "").trim().slice(0, 60);
  const status = params.status === "tentative" ? "tentative" : params.status === "published" ? "published" : null;
  const supabase = await createClient();
  let listingQuery = supabase.from("opportunities")
    .select("id,title,summary,eligibility,location,deadline,publication_date,status,verified_at,official_notice_url,sources(name)")
    .in("status", ["published", "tentative"]);
  if (query) listingQuery = listingQuery.ilike("title", `%${query.replace(/[%_]/g, "")}%`);
  if (place) listingQuery = listingQuery.ilike("location", `%${place.replace(/[%_]/g, "")}%`);
  if (status) listingQuery = listingQuery.eq("status", status);
  const { data: listings } = await listingQuery.order("deadline", { ascending: true }).limit(100);

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">03 / JOBS & CAREERS</span><h1>Find the opening.<br /><em>Check the facts.</em></h1><p className="page-lead">Explore reviewed opportunities and official recruitment sources. Always read the original notification before applying.</p></section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">REVIEWED OPPORTUNITIES</span><h2>Current <em>listings.</em></h2></div><p>Only records manually reviewed by an editor appear here. A listing is not a substitute for the issuing authority’s original notice.</p></div>
      <form className="opportunity-filters" method="get">
        <label>Search title<input name="q" maxLength={60} defaultValue={query} placeholder="Search roles or openings" /></label>
        <label>Location<input name="place" maxLength={60} defaultValue={place} placeholder="State or All India" /></label>
        <label>Status<select name="status" defaultValue={status ?? "all"}><option value="all">All reviewed</option><option value="published">Published</option><option value="tentative">Tentative</option></select></label>
        <button type="submit">Apply filters</button>
        {(query || place || status) && <a href="/opportunities">Clear</a>}
      </form>
      {(listings ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">NO REVIEWED LISTINGS YET</span><h2>We will not fill the page<br /><em>with guesses.</em></h2><p>There are no reviewed opportunities in the catalogue right now. Use the official source directory below to check the latest notices.</p></div> :
        <div className="live-listings">{(listings ?? []).map((item) => {
          const source = Array.isArray(item.sources) ? item.sources[0] : item.sources;
          return <article className="live-listing" key={item.id}>
            <div className="live-listing-top"><span>{source?.name ?? "Official authority"}</span><strong className={item.status === "tentative" ? "status-tentative" : ""}>{item.status === "tentative" ? "Tentative" : "Reviewed listing"}</strong></div>
            <h3>{item.title}</h3><p>{item.summary}</p><p><b>Eligibility:</b> {item.eligibility}</p>
            <div className="live-listing-meta"><span>Location: {item.location ?? "Not specified"}</span><span>Published: {item.publication_date ?? "Not stated"}</span><span>Deadline: {item.deadline ?? "Not stated"}</span><span>Verified: {item.verified_at ? new Date(item.verified_at).toLocaleDateString("en-IN") : "Review pending"}</span></div>
            <a className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Read original notice ↗</a>
          </article>;
        })}</div>
      }
      <div className="section-intro compact source-section-heading"><div><span className="eyebrow">OFFICIAL SOURCE DIRECTORY</span><h2>Start where the<br /><em>information begins.</em></h2></div><p>This directory helps you reach the responsible authority. It is not a live vacancy feed and does not imply that applications are currently open.</p></div>
      <div className="opportunity-directory">{directories.map((item, i) => <a href={item.url} target="_blank" rel="noreferrer" key={item.name}><span className="directory-number">0{i+1}</span><span><strong>{item.name}</strong><small>{item.type}</small></span><b>↗</b></a>)}</div>
      <div className="verification-panel"><span className="eyebrow">OUR PUBLISHING STANDARD</span><h3>No source. No listing.</h3><p>Before an opportunity can be published as active, it must have an official notice, eligibility details, application dates, current status and a recorded verification date. Missing details stay marked as unavailable, never guessed.</p></div>
    </section>
  </main><SiteFooter /></>;
}
