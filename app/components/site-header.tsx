import Link from "next/link";

const links = [
  ["Learning", "/learn"],
  ["Courses", "/courses"],
  ["Teachers", "/teachers"],
  ["Exam prep", "/exams"],
  ["Practice", "/practice"],
  ["Calendar", "/calendar"],
  ["Opportunities", "/opportunities"],
  ["Scholarships", "/scholarships"],
  ["Passport", "/passport"],
  ["Roadmap", "/roadmap"],
];

export function SiteHeader() {
  return (
    <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="R-Alpha Education home">
        <span className="wordmark-symbol">R</span>
        <span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
      </nav>
      <Link className="header-action" href="/login">Sign in <span>↗</span></Link>
    </header>
    </>
  );
}
