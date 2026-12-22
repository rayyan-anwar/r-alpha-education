import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { indiaStatesAndTerritories } from "@/lib/india-states";

export const metadata = { title: "Jobs and opportunities | R-Alpha Education", description: "Find official sources for jobs, internships and apprenticeships." };

const dateFilter = (value?: string) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : "";
};
const directories = [
  { name: "Union Public Service Commission", type: "Central government recruitment", url: "https://www.upsc.gov.in/" },
  { name: "Staff Selection Commission", type: "Central government recruitment", url: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", type: "Railway recruitment", url: "https://www.rrbcdg.gov.in/" },
  { name: "Institute of Banking Personnel Selection", type: "Banking recruitment", url: "https://www.ibps.in/" },
  { name: "National Career Service", type: "Employment and career services", url: "https://www.ncs.gov.in/" },
  { name: "Employment News", type: "Official employment publication", url: "https://employmentnews.gov.in/" },
  { name: "Apprenticeship India", type: "Apprenticeship opportunities", url: "https://www.apprenticeshipindia.gov.in/" },
  { name: "UP Public Service Commission", type: "Uttar Pradesh state recruitment", url: "https://uppsc.up.nic.in/" },
  { name: "UPSSSC", type: "Uttar Pradesh subordinate services", url: "https://upsssc.gov.in/" },
  { name: "National Testing Agency", type: "Entrance and eligibility examinations", url: "https://nta.ac.in/" },
  { name: "Sarkari Result", type: "Private discovery portal · verify every notice with the issuing authority", url: "https://www.sarkariresult.com/" },
  { name: "FreeJobAlert", type: "Private discovery portal · secondary cross-check only", url: "https://www.freejobalert.com/" },
];

type Props = { searchParams: Promise<{ q?: string; place?: string; status?: string; qualification?: string; category?: string; age?: string; deadlineFrom?: string; deadlineTo?: string }> };

export default async function OpportunitiesPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60);
  const place = (params.place ?? "").trim().slice(0, 60);
  const status = params.status === "tentative" ? "tentative" : params.status === "published" ? "published" : null;
  const qualification = (params.qualification ?? "").trim().slice(0, 80);
  const category = (params.category ?? "").trim().slice(0, 40);
  const age = Number(params.age);
  const validAge = Boolean(params.age?.trim()) && Number.isInteger(age) && age >= 0 && age <= 100;
  const deadlineFrom = dateFilter(params.deadlineFrom);
  const deadlineTo = dateFilter(params.deadlineTo);
  const supabase = await createClient();
  let listingQuery = supabase.from("opportunities")
    .select("id,title,summary,eligibility,location,deadline,publication_date,status,verified_at,official_notice_url,minimum_qualification,age_minimum,age_maximum,eligible_categories,sources(name)")
    .in("status", ["published", "tentative"]);
  if (query) listingQuery = listingQuery.ilike("title", `%${query.replace(/[%_]/g, "")}%`);
  if (place) listingQuery = listingQuery.ilike("location", `%${place.replace(/[%_]/g, "")}%`);
  if (status) listingQuery = listingQuery.eq("status", status);
  if (qualification) listingQuery = listingQuery.ilike("minimum_qualification", `%${qualification.replace(/[%_]/g, "")}%`);
  if (category) listingQuery = listingQuery.contains("eligible_categories", [category]);
  if (validAge) listingQuery = listingQuery.or(`age_minimum.is.null,age_minimum.lte.${age}`).or(`age_maximum.is.null,age_maximum.gte.${age}`);
  if (deadlineFrom && (!deadlineTo || deadlineFrom <= deadlineTo)) listingQuery = listingQuery.gte("deadline", deadlineFrom);
  if (deadlineTo && (!deadlineFrom || deadlineFrom <= deadlineTo)) listingQuery = listingQuery.lte("deadline", deadlineTo);
  const { data: listings } = await listingQuery.order("deadline", { ascending: true }).limit(100);

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">03 / JOBS & CAREERS</span><h1>Find the opening.<br /><em>Check the facts.</em></h1><p className="page-lead">Explore reviewed opportunities and official recruitment sources. Always read the original notification before applying.</p></section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">REVIEWED OPPORTUNITIES</span><h2>Current <em>listings.</em></h2></div><p>Only records manually reviewed by an editor appear here. A listing is not a substitute for the issuing authority’s original notice.</p></div>
      <form className="opportunity-filters" method="get">
        <label>Search title<input name="q" maxLength={60} defaultValue={query} placeholder="Search roles or openings" /></label>
        <label>Location<input name="place" list="india-states" maxLength={60} defaultValue={place} placeholder="State or All India" /></label><datalist id="india-states">{indiaStatesAndTerritories.map((state) => <option key={state} value={state} />)}</datalist>
        <label>Status<select name="status" defaultValue={status ?? "all"}><option value="all">All reviewed</option><option value="published">Published</option><option value="tentative">Tentative</option></select></label>
        <label>Qualification<input name="qualification" maxLength={80} defaultValue={qualification} placeholder="Graduate / 10+2" /></label>
        <label>Category<input name="category" maxLength={40} defaultValue={category} placeholder="OBC / SC / ST / EWS" /></label>
        <label>Your age<input name="age" type="number" min="0" max="100" defaultValue={validAge ? age : ""} /></label>
        <label>Deadline from<input name="deadlineFrom" type="date" defaultValue={deadlineFrom} /></label>
        <label>Deadline to<input name="deadlineTo" type="date" defaultValue={deadlineTo} /></label>
        <button type="submit">Apply filters</button>
        {(query || place || status || qualification || category || validAge || deadlineFrom || deadlineTo) && <a href="/opportunities">Clear</a>}
      </form>
      {(listings ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">NO REVIEWED LISTINGS YET</span><h2>We will not fill the page<br /><em>with guesses.</em></h2><p>There are no reviewed opportunities in the catalogue right now. Use the official source directory below to check the latest notices.</p></div> :
        <div className="live-listings">{(listings ?? []).map((item) => {
          const source = Array.isArray(item.sources) ? item.sources[0] : item.sources;
          return <article className="live-listing" key={item.id}>
            <div className="live-listing-top"><span>{source?.name ?? "Official authority"}</span><strong className={item.status === "tentative" ? "status-tentative" : ""}>{item.status === "tentative" ? "Tentative" : "Reviewed listing"}</strong></div>
            <h3>{item.title}</h3><p>{item.summary}</p><p><b>Eligibility:</b> {item.eligibility}</p>
            <div className="live-listing-meta"><span>Location: {item.location ?? "Not specified"}</span><span>Published: {item.publication_date ?? "Not stated"}</span><span>Deadline: {item.deadline ?? "Not stated"}</span><span>Qualification: {item.minimum_qualification ?? item.eligibility}</span><span>Age: {item.age_minimum ?? "Not stated"}–{item.age_maximum ?? "Not stated"}</span><span>Categories: {item.eligible_categories?.length ? item.eligible_categories.join(", ") : "Not stated"}</span><span>Verified: {item.verified_at ? new Date(item.verified_at).toLocaleDateString("en-IN") : "Review pending"}</span></div>
            <a className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Read original notice ↗</a>
          </article>;
        })}</div>
      }
      <div className="section-intro compact source-section-heading"><div><span className="eyebrow">OFFICIAL SOURCE DIRECTORY</span><h2>Start where the<br /><em>information begins.</em></h2></div><p>This directory helps you reach the responsible authority. It is not a live vacancy feed and does not imply that applications are currently open.</p></div>
      <div className="opportunity-directory">{directories.map((item, i) => <a href={item.url} target="_blank" rel="noreferrer" key={item.name}><span className="directory-number">0{i+1}</span><span><strong>{item.name}</strong><small>{item.type}</small></span><b>↗</b></a>)}</div>
      <div className="verification-panel"><span className="eyebrow">MORE GOVERNMENT EXAM UPDATES</span><h3>Admit cards, results and answer keys.</h3><p>Browse the dedicated <a href="/exam-updates">exam updates directory</a> for admit cards, application status, exam city slips, answer keys, cut-offs and results. Private portals help discover notices; the issuing authority remains the final source.</p></div>
      <div className="verification-panel"><span className="eyebrow">OUR PUBLISHING STANDARD</span><h3>No source. No listing.</h3><p>Before an opportunity can be published as active, it must have an official notice, eligibility details, application dates, current status and a recorded verification date. Missing details stay marked as unavailable, never guessed.</p></div>
    </section>
  </main><SiteFooter /></>;
}
