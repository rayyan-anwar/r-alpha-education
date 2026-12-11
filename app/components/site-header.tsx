const links = [
  ["Learning", "/learn"],
  ["Exam preparation", "/exams"],
  ["Opportunities", "/opportunities"],
  ["Scholarships", "/scholarships"],
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="wordmark" href="/" aria-label="R-Alpha Education home">
        <span className="wordmark-symbol">R</span>
        <span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(([label, href]) => <a href={href} key={href}>{label}</a>)}
      </nav>
      <a className="header-action" href="/opportunities">Explore opportunities <span>↗</span></a>
    </header>
  );
}
