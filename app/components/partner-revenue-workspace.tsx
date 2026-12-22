"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";

type CatalogNode = { id: string; node_type: string; title: string };
type Ad = { id: string; sponsor_name: string; headline: string; body: string; image_url: string | null; click_url: string; placement: string };
type Submission = { id: string; provider_name: string; title: string; status: string; reviewer_note: string | null; created_at: string; submitted_by?: string };
function parseCsvRows(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '"' && quoted && input[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(cell.trim()); cell = "";
      if (row.some((value) => value.length)) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some((value) => value.length)) rows.push(row);
  return rows;
}

type PartnerQuestion = { prompt: string; options: string[]; correct_answer: string; explanation?: string; marks?: number; negative_marks?: number; difficulty?: string };

function questionsFromCsv(input: string): PartnerQuestion[] {
  const rows = parseCsvRows(input);
  if (rows.length < 2) throw new Error("CSV must include a header row and at least one question.");
  const headers = rows[0].map((value) => value.toLowerCase().replace(/\s+/g, "_"));
  const column = (...names: string[]) => names.map((name) => headers.indexOf(name)).find((index) => index >= 0) ?? -1;
  const promptCol = column("prompt", "question", "question_text");
  const answerCol = column("correct_answer", "answer", "correct_option");
  if (promptCol < 0 || answerCol < 0) throw new Error("CSV needs prompt/question and correct_answer/answer columns.");
  const optionsCol = column("options");
  const optionCols = ["option_a", "option_b", "option_c", "option_d", "option_e", "option_f", "option_g", "option_h"].map((name) => headers.indexOf(name)).filter((index) => index >= 0);
  const explanationCol = column("explanation");
  const marksCol = column("marks");
  const negativeCol = column("negative_marks");
  const difficultyCol = column("difficulty");
  return rows.slice(1).map((values, index) => {
    const rawOptions = optionsCol >= 0 ? values[optionsCol] : "";
    let options: string[] = [];
    if (rawOptions) {
      try { const parsed: unknown = JSON.parse(rawOptions); options = Array.isArray(parsed) ? parsed.map(String) : rawOptions.split("|").map((item) => item.trim()); }
      catch { options = rawOptions.split("|").map((item) => item.trim()); }
    } else options = optionCols.map((col) => values[col] ?? "").filter(Boolean);
    const prompt = values[promptCol] ?? "";
    let correct = values[answerCol] ?? "";
    if (!options.includes(correct) && /^[A-H]$/i.test(correct)) correct = options[correct.toUpperCase().charCodeAt(0) - 65] ?? correct;
    if (!prompt.trim() || options.length < 2 || !options.includes(correct)) throw new Error("CSV row " + (index + 2) + " needs a question, at least two options and a matching correct answer.");
    const marks = marksCol >= 0 && values[marksCol] ? Number(values[marksCol]) : 1;
    const negative = negativeCol >= 0 && values[negativeCol] ? Number(values[negativeCol]) : 0;
    if (!Number.isFinite(marks) || !Number.isFinite(negative)) throw new Error("CSV row " + (index + 2) + " has invalid marks.");
    return { prompt, options, correct_answer: correct, explanation: explanationCol >= 0 ? values[explanationCol] ?? "" : "", marks, negative_marks: negative, difficulty: difficultyCol >= 0 ? values[difficultyCol] ?? "medium" : "medium" };
  });
}

type AdEvent = { event_type: string };
type AdInquiry = { id: string; organization: string; contact_name: string; email: string; placement: string; budget_range: string; status: string };
type PartnerApiKey = { id: string; provider_name: string; provider_website: string; contact_email: string; active: boolean; created_at: string; last_used_at: string | null };
const placements = [
  { value: "practice_top", label: "Practice page · top" }
];

export function PartnerRevenueWorkspace() {
  const [catalogue, setCatalogue] = useState<CatalogNode[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isEditor, setIsEditor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [events, setEvents] = useState<AdEvent[]>([]);
  const [adInquiries, setAdInquiries] = useState<AdInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [providerName, setProviderName] = useState("");
  const [providerWebsite, setProviderWebsite] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [packTitle, setPackTitle] = useState("");
  const [catalogNodeId, setCatalogNodeId] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [licenceType, setLicenceType] = useState("owned");
  const [licenceConfirmed, setLicenceConfirmed] = useState(false);
  const [questionJson, setQuestionJson] = useState('[\n  {\n    "prompt": "What is ...?",\n    "options": ["Option A", "Option B", "Option C", "Option D"],\n    "correct_answer": "Option A",\n    "explanation": "Why this is correct.",\n    "marks": 1,\n    "negative_marks": 0\n  }\n]');
  const [organization, setOrganization] = useState("");
  const [advertiserName, setAdvertiserName] = useState("");
  const [advertiserEmail, setAdvertiserEmail] = useState("");
  const [advertiserWebsite, setAdvertiserWebsite] = useState("");
  const [adPlacement, setAdPlacement] = useState("practice_top");
  const [budget, setBudget] = useState("discuss");
  const [adMessage, setAdMessage] = useState("");
  const [campaignSponsor, setCampaignSponsor] = useState("");
  const [campaignHeadline, setCampaignHeadline] = useState("");
  const [campaignBody, setCampaignBody] = useState("");
  const [campaignImage, setCampaignImage] = useState("");
  const [campaignUrl, setCampaignUrl] = useState("");
  const [campaignPlacement, setCampaignPlacement] = useState("practice_top");
  const [partnerKeys, setPartnerKeys] = useState<PartnerApiKey[]>([]);
  const [keyProviderName, setKeyProviderName] = useState("");
  const [keyProviderWebsite, setKeyProviderWebsite] = useState("");
  const [keyContactEmail, setKeyContactEmail] = useState("");
  const [newPartnerKey, setNewPartnerKey] = useState("");

  const load = useCallback(async () => {
    const [catalogueResponse, revenueResponse] = await Promise.all([fetch("/api/question-banks"), fetch("/api/partner-revenue")]);
    const catalogueData = await catalogueResponse.json();
    const revenueData = await revenueResponse.json();
    if (!catalogueResponse.ok || !revenueResponse.ok) throw new Error(catalogueData.error ?? revenueData.error ?? "Could not load partner workspace.");
    setCatalogue(catalogueData.catalogue ?? []);
    setAds(revenueData.ads ?? []);
    setSubmissions(revenueData.submissions ?? []);
    setIsEditor(Boolean(revenueData.canReview));
    setIsAdmin(Boolean(revenueData.canManageAds));
    setEvents(revenueData.events ?? []);
    setAdInquiries(revenueData.adInquiries ?? []);
    if (revenueData.canManageAds) {
      const keyResponse = await fetch("/api/partner-api-keys");
      const keyData = await keyResponse.json();
      if (keyResponse.ok) setPartnerKeys(keyData.keys ?? []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        try { await load(); } catch (error) { if (active) setMessage(error instanceof Error ? error.message : "Could not load partner workspace."); }
        finally { if (active) setLoading(false); }
      })();
    }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [load]);

  useEffect(() => {
    if (!ads.length) return;
    const sessionKey = window.sessionStorage.getItem("ra-ad-session") ?? (window.crypto?.randomUUID?.() ?? "session-" + Math.random().toString(36).slice(2));
    window.sessionStorage.setItem("ra-ad-session", sessionKey);
    for (const ad of ads) {
      void fetch("/api/partner-revenue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "record_ad_event", campaignId: ad.id, eventType: "impression", placement: ad.placement, sessionKey }) });
    }
  }, [ads]);

  const subjectNodes = useMemo(() => catalogue.filter((node) => ["board", "grade", "stream", "degree", "exam_family", "exam", "subject", "skill"].includes(node.node_type)), [catalogue]);
  const metrics = useMemo(() => ({ impressions: events.filter((event) => event.event_type === "impression").length, clicks: events.filter((event) => event.event_type === "click").length }), [events]);

  async function post(payload: Record<string, unknown>) {
    const response = await fetch("/api/partner-revenue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Request failed.");
    return data;
  }

  async function importQuestionFile(file: File) {
    setMessage("");
    if (file.size > 2_000_000) { setMessage("Question files must be smaller than 2 MB."); return; }
    try {
      const contents = await file.text();
      let questions: unknown;
      if (file.name.toLowerCase().endsWith(".json")) {
        const parsed: unknown = JSON.parse(contents);
        questions = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" && "questions" in parsed ? (parsed as { questions: unknown }).questions : null;
      } else questions = questionsFromCsv(contents);
      if (!Array.isArray(questions) || questions.length < 1 || questions.length > 200) throw new Error("The file must contain 1–200 questions.");
      setQuestionJson(JSON.stringify(questions, null, 2));
      setMessage(file.name + " loaded. Review the questions and source details before submitting.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not read this question file.");
    }
  }

  async function submitQuestionPack() {
    setBusy(true); setMessage("");
    try {
      let questions: unknown;
      try { questions = JSON.parse(questionJson); } catch { throw new Error("Question JSON is not valid. Check commas, quotes and brackets."); }
      await post({ action: "submit_partner_questions", providerName, providerWebsite, contactEmail, title: packTitle, catalogNodeId, sourceUrl, licenceType, licenceConfirmed, questions });
      setMessage("Question pack submitted. It will enter editorial review and will appear to students only after approval.");
      setPackTitle(""); setQuestionJson("[]"); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not submit question pack."); }
    finally { setBusy(false); }
  }

  async function submitAdInquiry() {
    setBusy(true); setMessage("");
    try {
      await post({ action: "submit_ad_inquiry", organization, contactName: advertiserName, email: advertiserEmail, website: advertiserWebsite, placement: adPlacement, budgetRange: budget, message: adMessage });
      setMessage("Advertising enquiry received. The team can contact the advertiser using the details provided.");
      setOrganization(""); setAdvertiserName(""); setAdvertiserEmail(""); setAdvertiserWebsite(""); setAdMessage("");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not submit advertising enquiry."); }
    finally { setBusy(false); }
  }

  async function reviewSubmission(id: string, decision: "approved" | "rejected") {
    setBusy(true); setMessage("");
    try {
      const result = await post({ action: "review_partner_submission", submissionId: id, decision });
      setMessage(decision === "approved" ? "Approved. The verified questions are now published in a student question bank." : "Submission rejected.");
      await load();
      if (decision === "approved" && result.bankId) setMessage("Approved and published. New question bank ID: " + result.bankId);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not review submission."); }
    finally { setBusy(false); }
  }

  async function createPartnerKey() {
    setBusy(true); setMessage(""); setNewPartnerKey("");
    try {
      const response = await fetch("/api/partner-api-keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ providerName: keyProviderName, providerWebsite: keyProviderWebsite, contactEmail: keyContactEmail }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not create API key.");
      setNewPartnerKey(data.apiKey);
      setKeyProviderName(""); setKeyProviderWebsite(""); setKeyContactEmail("");
      setMessage("Partner API key created. Copy it now; it will not be shown again.");
      const refreshed = await fetch("/api/partner-api-keys");
      const refreshedData = await refreshed.json();
      if (refreshed.ok) setPartnerKeys(refreshedData.keys ?? []);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create partner API key."); }
    finally { setBusy(false); }
  }

  async function revokePartnerKey(id: string) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/partner-api-keys", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not revoke key.");
      setPartnerKeys((current) => current.map((key) => key.id === id ? { ...key, active: false } : key));
      setMessage("Partner API key revoked.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not revoke partner API key."); }
    finally { setBusy(false); }
  }

  async function createCampaign() {
    setBusy(true); setMessage("");
    try {
      await post({ action: "create_ad_campaign", sponsorName: campaignSponsor, headline: campaignHeadline, body: campaignBody, imageUrl: campaignImage, clickUrl: campaignUrl, placement: campaignPlacement });
      setMessage("Campaign created. It is live only if approved by an administrator.");
      setCampaignSponsor(""); setCampaignHeadline(""); setCampaignBody(""); setCampaignImage(""); setCampaignUrl(""); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create campaign."); }
    finally { setBusy(false); }
  }

  return <section className="partner-revenue-workspace" aria-labelledby="partner-revenue-title">
    <div className="partner-revenue-intro"><span className="eyebrow">PARTNERS / PUBLISHERS / REVENUE</span><h2 id="partner-revenue-title">A wider learning network.<br/><em>Built with trusted partners.</em></h2><p>Educational websites, publishers and coaching providers can contribute question packs. Advertisers can request clearly labelled placements that help fund affordable learning.</p></div>

    <section className="partner-live-ads" aria-label="Sponsored placements">
      <div className="partner-section-heading"><span className="eyebrow">SUPPORTED BY EDUCATION PARTNERS</span><h3>Sponsored learning partners</h3><p>Every paid placement is labelled. No advertisements appear inside an active timed test.</p></div>
      {ads.length ? <div className="partner-ad-grid">{ads.map((ad) => <article className="partner-ad-card" key={ad.id}>
        {ad.image_url && <Image src={ad.image_url} alt="" width={640} height={360} unoptimized/>}
        <div><span className="partner-ad-label">ADVERTISEMENT · {ad.sponsor_name}</span><h4>{ad.headline}</h4><p>{ad.body}</p><a href={ad.click_url} target="_blank" rel="sponsored noopener noreferrer" onClick={() => { const sessionKey = window.sessionStorage.getItem("ra-ad-session") ?? "session-" + Math.random().toString(36).slice(2); void post({ action: "record_ad_event", campaignId: ad.id, eventType: "click", placement: ad.placement, sessionKey }); }}>Visit partner ↗</a></div>
      </article>)}</div> : <p className="partner-empty">No sponsored campaigns are active in this placement yet.</p>}
    </section>

    <div className="partner-workspace-grid">
      <section className="partner-form-card"><span className="eyebrow">FOR EDUCATION WEBSITES</span><h3>Submit questions directly</h3><p>Upload a JSON or CSV question pack. Once approved, it is converted into a student question bank with source attribution and answer keys.</p>
        <label>Website / provider name<input value={providerName} onChange={(event)=>setProviderName(event.target.value)} placeholder="Your education website"/></label>
        <label>Provider website<input type="url" value={providerWebsite} onChange={(event)=>setProviderWebsite(event.target.value)} placeholder="https://example.com"/></label>
        <label>Contact email<input type="email" value={contactEmail} onChange={(event)=>setContactEmail(event.target.value)} placeholder="content@example.com"/></label>
        <label>Question pack title<input value={packTitle} onChange={(event)=>setPackTitle(event.target.value)} placeholder="Class 10 Science · Electricity"/></label>
        <label>Education category<select value={catalogNodeId} onChange={(event)=>setCatalogNodeId(event.target.value)}><option value="">Select a category</option>{subjectNodes.map((node)=><option key={node.id} value={node.id}>{node.title} · {node.node_type}</option>)}</select></label>
        <label>Original question source URL<input type="url" value={sourceUrl} onChange={(event)=>setSourceUrl(event.target.value)} placeholder="https://example.com/questions"/></label>
        <label>Content rights<select value={licenceType} onChange={(event)=>setLicenceType(event.target.value)}><option value="owned">We own this content</option><option value="written_permission">Written permission obtained</option><option value="public_domain">Public domain</option><option value="official_reuse_policy">Official reuse policy permits this use</option></select></label>
        <label className="partner-consent"><input type="checkbox" checked={licenceConfirmed} onChange={(event)=>setLicenceConfirmed(event.target.checked)}/> I confirm we have the legal right to submit and republish these questions for student practice, and that the answer keys are accurate.</label>
        <label>Upload question pack (.json or .csv)<input type="file" accept=".json,.csv,application/json,text/csv" onChange={(event)=>{const file=event.target.files?.[0];if(file)void importQuestionFile(file);}} /></label>
        <label>Question pack JSON<textarea rows={10} value={questionJson} onChange={(event)=>setQuestionJson(event.target.value)} spellCheck={false}/></label>
        <button className="button button-dark" type="button" disabled={busy || !providerName.trim() || !providerWebsite.trim() || !contactEmail.trim() || !packTitle.trim() || !catalogNodeId || !sourceUrl.trim() || !licenceConfirmed} onClick={()=>void submitQuestionPack()}>Submit question pack</button>
        <p className="partner-small-note">Accepted format: JSON or CSV, 1–200 MCQs. CSV columns: prompt, options (pipe-separated) or option_a–option_h, correct_answer, explanation, marks, negative_marks and difficulty. PDF import remains a future integration. External partners can use the API key integration in the administrator panel.</p>
      </section>

      <section className="partner-form-card"><span className="eyebrow">FOR ADVERTISERS</span><h3>Reach active learners</h3><p>Request a sponsored placement for a course, book, test series or education service. All campaigns are reviewed before they go live.</p>
        <label>Organization<input value={organization} onChange={(event)=>setOrganization(event.target.value)} placeholder="Organization name"/></label>
        <label>Contact person<input value={advertiserName} onChange={(event)=>setAdvertiserName(event.target.value)} placeholder="Full name"/></label>
        <label>Business email<input type="email" value={advertiserEmail} onChange={(event)=>setAdvertiserEmail(event.target.value)} placeholder="name@organization.com"/></label>
        <label>Website (optional)<input type="url" value={advertiserWebsite} onChange={(event)=>setAdvertiserWebsite(event.target.value)} placeholder="https://example.com"/></label>
        <label>Preferred placement<select value={adPlacement} onChange={(event)=>setAdPlacement(event.target.value)}>{placements.map((item)=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label>Indicative budget<select value={budget} onChange={(event)=>setBudget(event.target.value)}><option value="discuss">Discuss budget</option><option value="under_5000">Under ₹5,000</option><option value="5000_25000">₹5,000–₹25,000</option><option value="25000_100000">₹25,000–₹1 lakh</option><option value="above_100000">Above ₹1 lakh</option></select></label>
        <label>Campaign details<textarea rows={4} value={adMessage} onChange={(event)=>setAdMessage(event.target.value)} placeholder="What are you promoting? Include preferred dates and goals."/></label>
        <button className="button button-dark" type="button" disabled={busy || !organization.trim() || !advertiserName.trim() || !advertiserEmail.trim()} onClick={()=>void submitAdInquiry()}>Send advertising enquiry</button>
        <p className="partner-small-note">This is an enquiry, not a payment or guaranteed ad booking. Pricing, creative approval, billing and campaign dates are confirmed separately.</p>
      </section>
    </div>

    {isEditor && <section className="partner-review-panel"><div className="partner-section-heading"><span className="eyebrow">EDITORIAL CONTROL</span><h3>Partner question review queue</h3><p>Approval publishes the pack into the student question bank. Reject submissions that lack verifiable rights or reliable answer keys.</p></div>{submissions.filter((item)=>item.status==="pending" || item.status==="in_review").map((item)=><article className="partner-review-row" key={item.id}><div><strong>{item.title}</strong><span>{item.provider_name} · {item.status}</span></div><div><button type="button" className="button button-quiet" disabled={busy} onClick={()=>void reviewSubmission(item.id,"rejected")}>Reject</button><button type="button" className="button button-dark" disabled={busy} onClick={()=>void reviewSubmission(item.id,"approved")}>Approve & publish</button></div></article>)}</section>}

    {isAdmin && <section className="partner-admin-ads"><div className="partner-section-heading"><span className="eyebrow">ADMIN · AD INVENTORY</span><h3>Set up a sponsored campaign</h3><p>Campaigns created by an admin are marked approved and become visible in the selected placement.</p><div className="partner-ad-metrics"><span>Impressions <strong>{metrics.impressions}</strong></span><span>Clicks <strong>{metrics.clicks}</strong></span></div></div>
      <div className="partner-admin-fields"><label>Sponsor<input value={campaignSponsor} onChange={(event)=>setCampaignSponsor(event.target.value)} /></label><label>Headline<input value={campaignHeadline} onChange={(event)=>setCampaignHeadline(event.target.value)} /></label><label>Destination URL<input type="url" value={campaignUrl} onChange={(event)=>setCampaignUrl(event.target.value)} placeholder="https://"/></label><label>Image URL (optional)<input type="url" value={campaignImage} onChange={(event)=>setCampaignImage(event.target.value)} placeholder="https://"/></label><label>Placement<select value={campaignPlacement} onChange={(event)=>setCampaignPlacement(event.target.value)}>{placements.map((item)=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label><label>Short description<input value={campaignBody} onChange={(event)=>setCampaignBody(event.target.value)} maxLength={360}/></label></div><button type="button" className="button button-dark" disabled={busy || !campaignSponsor.trim() || !campaignHeadline.trim() || !campaignUrl.startsWith("https://")} onClick={()=>void createCampaign()}>Create campaign</button>
    </section>}

    {isAdmin && <section className="partner-admin-ads">
      <div className="partner-section-heading"><span className="eyebrow">ADMIN · PARTNER API ACCESS</span><h3>External website API keys</h3><p>Create a dedicated key for each education partner. The raw key is displayed once; store it on the partner&apos;s server, never in browser code.</p></div>
      <div className="partner-admin-fields">
        <label>Provider name<input value={keyProviderName} onChange={(event)=>setKeyProviderName(event.target.value)} placeholder="Education website name"/></label>
        <label>Provider website<input type="url" value={keyProviderWebsite} onChange={(event)=>setKeyProviderWebsite(event.target.value)} placeholder="https://example.com"/></label>
        <label>Partner contact email<input type="email" value={keyContactEmail} onChange={(event)=>setKeyContactEmail(event.target.value)} placeholder="content@example.com"/></label>
      </div>
      <button type="button" className="button button-dark" disabled={busy || !keyProviderName.trim() || !keyProviderWebsite.startsWith("https://") || !keyContactEmail.includes("@")} onClick={()=>void createPartnerKey()}>Generate partner API key</button>
      {newPartnerKey && <div className="partner-status"><strong>Copy this key now. It will not be displayed again.</strong><code>{newPartnerKey}</code><button type="button" className="button button-quiet" onClick={()=>{void navigator.clipboard.writeText(newPartnerKey);setMessage("API key copied.");}}>Copy key</button></div>}
      {partnerKeys.length ? partnerKeys.map((key)=><article className="partner-review-row" key={key.id}><div><strong>{key.provider_name} · {key.active ? "Active" : "Revoked"}</strong><span>{key.provider_website} · {key.contact_email} · Last used: {key.last_used_at ? new Date(key.last_used_at).toLocaleString() : "Never"}</span></div>{key.active && <button type="button" className="button button-quiet" disabled={busy} onClick={()=>void revokePartnerKey(key.id)}>Revoke key</button>}</article>) : <p className="partner-small-note">No partner API keys created yet.</p>}
      <p className="partner-small-note">Endpoint: POST /api/partners/questions · 1–200 MCQs per pack · maximum 20 submissions per hour per provider. Every pack enters editorial review.</p>
    </section>}

    {isAdmin && <section className="partner-review-panel"><div className="partner-section-heading"><span className="eyebrow">ADMIN · ADVERTISER LEADS</span><h3>Advertising enquiries</h3><p>New business requests for sponsored placements.</p></div>{adInquiries.length ? adInquiries.map((inquiry)=><article className="partner-review-row" key={inquiry.id}><div><strong>{inquiry.organization}</strong><span>{inquiry.contact_name} · {inquiry.email} · {inquiry.placement} · {inquiry.budget_range}</span></div><span>{inquiry.status}</span></article>) : <p className="partner-small-note">No advertiser enquiries yet.</p>}</section>}

    {!isEditor && submissions.length > 0 && <section className="partner-review-panel"><div className="partner-section-heading"><span className="eyebrow">YOUR SUBMISSIONS</span><h3>Question pack status</h3></div>{submissions.map((item)=><article className="partner-review-row" key={item.id}><div><strong>{item.title}</strong><span>{item.provider_name} · {item.status}</span></div>{item.reviewer_note && <p>{item.reviewer_note}</p>}</article>)}</section>}
    {loading && <p className="partner-small-note">Loading partner workspace…</p>}
    {message && <p className="partner-status" role="status">{message}</p>}
  </section>;
}
