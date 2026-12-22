import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { PartnerRevenueWorkspace } from "@/app/components/partner-revenue-workspace";

export const metadata = {
  title: "Partners and advertising | R-Alpha Education",
  description: "Submit licensed question packs, reach learners through labelled sponsorships and support affordable education.",
};

export default function PartnersPage() {
  return <>
    <SiteHeader />
    <main id="main-content" className="page-wrap content-section">
      <section className="page-hero">
        <span className="eyebrow">PARTNER WITH R-ALPHA</span>
        <h1>Help learning<br/><em>reach further.</em></h1>
        <p className="page-lead">Education publishers can contribute licensed questions. Organisations can enquire about clearly labelled sponsored placements that support affordable learning.</p>
      </section>
      <PartnerRevenueWorkspace />
    </main>
    <SiteFooter />
  </>;
}
