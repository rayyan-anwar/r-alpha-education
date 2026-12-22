"use client";
import { FormEvent, useState } from "react";
type Result={title:string;link:string;snippet:string;source:string};
type Payload={configured?:boolean;results?:Result[];error?:string};
const sites=[["Government notices","gov.in"],["UPSC","upsc.gov.in"],["SSC","ssc.gov.in"],["Scholarships","scholarships.gov.in"],["Career Service","ncs.gov.in"],["SWAYAM","swayam.gov.in"]];
export function EducationSearch(){
 const [query,setQuery]=useState(""); const [submitted,setSubmitted]=useState(""); const [mode,setMode]=useState<"all"|"trusted">("all");
 const [results,setResults]=useState<Result[]>([]); const [loading,setLoading]=useState(false); const [message,setMessage]=useState("");
 const google=(q:string,domain?:string)=>"https://www.google.com/search?q="+encodeURIComponent(q+(domain?" site:"+domain:""));
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const q=query.trim().slice(0,160);if(!q)return;setSubmitted(q);setMessage("");setResults([]);
  if(mode==="all"){window.open(google(q),"_blank","noopener,noreferrer");return;}
  setLoading(true);try{const r=await fetch("/api/education-search?q="+encodeURIComponent(q),{cache:"no-store"});const d=await r.json() as Payload;if(!r.ok)throw new Error(d.error||"Search unavailable.");setResults(d.results??[]);if(!d.configured)setMessage("Trusted-site search needs Google Programmable Search or Vertex AI Search credentials from the site administrator. Use the official-site search links below meanwhile.");else if(!d.results?.length)setMessage("No results returned. Try a broader search or open Google Search.");}catch(err){setMessage(err instanceof Error?err.message:"Search unavailable.");}finally{setLoading(false);}}
 return <section className="education-search" aria-labelledby="education-search-title"><div className="education-search-heading"><span className="eyebrow">RESEARCH & DISCOVERY</span><h2 id="education-search-title">Find what you <em>need to know.</em></h2><p>Search the wider web or focus on trusted education and official information sources.</p></div>
 <div className="education-search-tabs" role="group" aria-label="Search type"><button type="button" className={mode==="all"?"is-active":""} onClick={()=>setMode("all")}>Google Search</button><button type="button" className={mode==="trusted"?"is-active":""} onClick={()=>setMode("trusted")}>Trusted education sources</button></div>
 <form className="education-search-form" onSubmit={submit}><label className="sr-only" htmlFor="education-search-query">Search education topics and resources</label><input id="education-search-query" value={query} onChange={e=>setQuery(e.target.value)} maxLength={160} placeholder="Search exams, scholarships, subjects, careers…"/><button type="submit" disabled={!query.trim()||loading}>{loading?"Searching…":"Search"}</button></form>
 {mode==="trusted"&&<div className="trusted-source-chips">{sites.map(([label,domain])=><a key={domain} href={google(query||"education",domain)} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>}
 {message&&<p className="education-search-message" role="status">{message}</p>}
 {results.length>0&&<div className="education-search-results">{results.map((r,i)=><article key={r.link||i}><span>{r.source}</span><h3><a href={r.link} target="_blank" rel="noreferrer">{r.title}</a></h3><p>{r.snippet}</p></article>)}</div>}
 {submitted&&<a className="underlined-link education-google-fallback" href={google(submitted)} target="_blank" rel="noreferrer">Open this search on Google ↗</a>}
 <p className="education-search-note">Search results are supplied by external publishers. Verify exam dates, eligibility, fees and application instructions on the issuing organisation’s official website.</p></section>;
}