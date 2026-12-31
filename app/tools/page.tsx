import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { StudyTools } from "@/app/components/study-tools";

export const metadata = {
  title: "Free Study Tools",
  description: "Free browser-based study utilities from R-Alpha Education: focus timer, unit converter, word counter, flashcards, APA citation helper and read-aloud.",
};

export default function ToolsPage() {
  return <><SiteHeader /><main id="main-content"><section className="page-hero page-wrap"><span className="eyebrow">R-ALPHA EDUCATION / FREE UTILITIES</span><h1>Useful tools.<br /><em>Open to everyone.</em></h1><p className="page-lead">A practical collection of browser-based tools for studying, writing, revision and accessibility. No paid subscription or API key required.</p></section><section className="content-section page-wrap"><StudyTools /></section><section className="page-wrap tools-disclaimer"><p>These utilities are learning aids, not substitutes for a teacher's guidance or formal scientific, mathematical or referencing review. Flashcards stay in the current browser.</p></section></main><SiteFooter /></>;
}
