import Link from "next/link";

const links = [
  ["Learning", "/learn"],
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
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="R-Alpha Education home">
        <span className="wordmark-symbol">R</span>
        <span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
      </nav>
      <Link className="header-action" href="/passport">My passport <span>↗</span></Link>
    </header>
  );
}
