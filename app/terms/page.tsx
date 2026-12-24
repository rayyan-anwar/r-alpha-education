import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

export const metadata = { title: "Terms of Use", description: "Terms for using R-Alpha Education learning and career information." };

export default function TermsPage() {
  return <><SiteHeader /><main id="main-content" className="page-wrap content-section policy-page">
    <span className="eyebrow">R-ALPHA EDUCATION / TERMS</span>
    <h1 className="page-hero-title">Use it to move<br /><em>forward.</em></h1>
    <p className="page-lead">These provisional terms explain the current service boundaries. They require legal review and operator details before commercial launch.</p>
    <p className="policy-review-note"><strong>Draft terms:</strong> These are not a final legal contract. The operating entity, registered address, grievance contact and dispute-resolution details must be inserted and reviewed before launch.</p>
    <section className="policy-section"><h2>1. What the service provides</h2><p>R-Alpha Education provides educational discovery, study-planning tools, practice questions, and links to external exam, scholarship, course and recruitment sources. The platform is an information and planning service, not a government authority, recruiting agency, examination body or accredited institution.</p></section>
    <section className="policy-section"><h2>2. Accuracy and official notices</h2><p>We aim to publish records only after editorial review and link to the original authority notice. Dates, eligibility, vacancies, fees and application windows can change. Always verify current information with the issuing authority before acting. A listing is not a guarantee of eligibility, selection, employment, admission or funding.</p></section>
    <section className="policy-section"><h2>3. Accounts and acceptable use</h2><p>Provide accurate account details, protect access to your email account and do not attempt to access another person&apos;s records, bypass role controls, disrupt the service, upload unlawful material or misuse the platform. We may restrict access where necessary to protect users and service integrity.</p></section>
    <section className="policy-section"><h2>4. Teachers and courses</h2><p>Teacher approval means the profile passed the platform&apos;s review process; it is not a government licence, formal accreditation or guarantee of teaching outcomes. Course descriptions, fees and delivery may be handled by external providers. Review their terms, refund rules and privacy practices before enrolling or paying.</p></section>
    <section className="policy-section"><h2>5. External websites</h2><p>Links to official authorities and third-party providers are supplied for convenience. We do not control their availability, content, decisions or privacy practices. Their own terms apply when you leave this service.</p></section>
    <section className="policy-section"><h2>6. Intellectual property</h2><p>Platform design, original explanatory material and software are protected by applicable intellectual-property laws. Do not copy, redistribute or commercially exploit platform materials without permission. Third-party names, notices and linked materials remain subject to their respective owners&apos; rights.</p></section>
    <section className="policy-section"><h2>7. Availability and limitations</h2><p>The service is provided on an evolving basis. Features may change, be unavailable or contain errors. To the extent permitted by law, we do not guarantee uninterrupted access or outcomes from using educational or career information.</p></section>
    <section className="policy-section"><h2>8. Changes and governing details</h2><p>Final terms must identify the responsible operating entity, governing law, grievance mechanism and dispute process. Until those details are completed and legally reviewed, this page remains a pre-launch draft and should not be treated as the final terms for paid services.</p></section>
    <p className="policy-footnote">Last updated: 24 December 2026 · Pre-launch draft</p>
  </main><SiteFooter /></>;
}
