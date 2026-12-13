import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Scholarships and admissions | R-Alpha Education", description: "Reach official scholarship information and reviewed scholarship schemes." };

type Props = { searchParams: Promise<{ q?: string; place?: string }> };

export default async function ScholarshipsPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const place = (params.place ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const supabase = await createClient();
  let scholarshipQuery = supabase.from("scholarships")
    .select("id,title,summary,eligibility,location,deadline,publication_date,status,verified_at,official_notice_url,sources(name)")
    .in("status", ["published", "tentative"]);
  if (query) scholarshipQuery = scholarshipQuery.ilike("title", `%${query}%`);
  if (place) scholarshipQuery = scholarshipQuery.ilike("location", `%${place}%`);
  const { data: scholarships } = await scholarshipQuery.order("deadline", { ascending: true }).limit(100);

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">04 / STUDENT SUPPORT</span><h1>Find support<br /><em>for what’s next.</em></h1><p className="page-lead">Scholarships, fellowships, entrance examinations and admissions information, with the official application source kept in view.</p></section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">REVIEWED SCHOLARSHIP SCHEMES</span><h2>Support worth<br /><em>knowing about.</em></h2></div><p>Eligibility and application windows can change. Confirm the current rules on the relevant government or institution portal before applying.</p></div>
      <form className="opportunity-filters" method="get">
        <label>Search scheme<input name="q" maxLength={60} defaultValue={query} placeholder="Scholarship or scheme name" /></label>
        <label>State or coverage<input name="place" maxLength={60} defaultValue={place} placeholder="State or All India" /></label>
        <button type="submit">Apply filters</button>
        {(query || place) && <a href="/scholarships">Clear</a>}
      </form>
      {(scholarships ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">NO REVIEWED SCHEMES YET</span><h2>No scheme details<br /><em>without a source.</em></h2><p>There are no manually verified scholarship records in the catalogue right now. Check the official portals below for current scheme details and deadlines.</p></div> :
        <div className="live-listings">{(scholarships ?? []).map((item) => {
          const source = Array.isArray(item.sources) ? item.sources[0] : item.sources;
          return <article className="live-listing" key={item.id}>
            <div className="live-listing-top"><span>{source?.name ?? "Official authority"}</span><strong className={item.status === "tentative" ? "status-tentative" : ""}>{item.status === "tentative" ? "Tentative" : "Reviewed scheme"}</strong></div>
            <h3>{item.title}</h3><p>{item.summary}</p><p><b>Eligibility:</b> {item.eligibility}</p>
            <div className="live-listing-meta"><span>Coverage: {item.location ?? "Not specified"}</span><span>Published: {item.publication_date ?? "Not stated"}</span><span>Deadline: {item.deadline ?? "Not stated"}</span><span>Verified: {item.verified_at ? new Date(item.verified_at).toLocaleDateString("en-IN") : "Review pending"}</span></div>
            <a className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Read official scheme notice ↗</a>
          </article>;
        })}</div>
      }
      <div className="section-intro compact source-section-heading"><div><span className="eyebrow">OFFICIAL PORTALS</span><h2>Start with the<br /><em>issuing authority.</em></h2></div><p>These links lead to official information sources. They do not imply that a particular scholarship is currently open.</p></div>
      <div className="opportunity-directory">
        <a href="https://scholarships.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">01</span><span><strong>National Scholarship Portal</strong><small>Central and participating scholarship schemes</small></span><b>↗</b></a>
        <a href="https://www.education.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">02</span><span><strong>Ministry of Education</strong><small>Education policy, institutions and official announcements</small></span><b>↗</b></a>
      </div>
      <div className="status-note"><strong>Our publishing standard</strong><p>Each published scheme must include an official notice, eligibility details, application deadline or explicit statement that no deadline is stated, current status and a verification timestamp. This page does not provide a personalised eligibility assessment.</p></div>
    </section>
  </main><SiteFooter /></>;
}
