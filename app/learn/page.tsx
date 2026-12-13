import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

export const metadata = { title: "Learning | R-Alpha Education", description: "A student-first approach to structured learning and teaching." };

export default function LearnPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">01 / LEARNING</span><h1>Learn with<br /><em>understanding.</em></h1><p className="page-lead">Build strong foundations, find a subject direction and learn at a pace that works for you.</p></section>
    <section className="content-section page-wrap"><div className="section-intro compact"><div><span className="eyebrow">WHAT BELONGS HERE</span><h2>Learning that has<br /><em>a clear purpose.</em></h2></div><p>We are shaping the learning catalogue around useful structure and teacher-led instruction, rather than an endless list of courses.</p></div>
      <div className="detail-grid"><article><span>01</span><h3>Subject learning</h3><p>Organised lessons and study material across school, college and professional subjects.</p></article><article><span>02</span><h3>Teacher directory</h3><p>Profiles for educators, with a review process before a teacher is listed publicly.</p></article><article><span>03</span><h3>Recorded and live classes</h3><p>Flexible learning formats, introduced after reliable course and access controls are in place.</p></article></div>
      <div className="status-note"><strong>Current release</strong><p>The public learning catalogue and teacher enrolment are not live yet. Course listings will appear only when the content and instructor details are ready for review.</p></div>
    </section>
  </main><SiteFooter /></>;
}
