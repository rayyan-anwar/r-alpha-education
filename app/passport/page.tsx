import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { PassportWorkspace } from "../components/passport-workspace";

export const metadata = { title: "Opportunity Passport", description: "Save opportunities and keep track of your application stages." };

export default function PassportPage() {
  return <><SiteHeader /><main>
    <section className="page-hero page-wrap"><span className="eyebrow">STUDENT WORKSPACE / 01</span><h1>One place for<br /><em>the next step.</em></h1><p className="page-lead">Keep a simple record of opportunities you want to pursue, the source notice and the stage you have reached.</p></section>
    <section className="content-section page-wrap"><PassportWorkspace /></section>
  </main><SiteFooter /></>;
}
