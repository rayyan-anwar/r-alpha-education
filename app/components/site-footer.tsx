import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="wordmark footer-wordmark" href="/">
        <span className="wordmark-symbol">R</span>
        <span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span>
      </Link>
      <p>Learn. Prepare. Apply. Grow.</p>
      <small>© {new Date().getFullYear()} R-Alpha Education</small>
    </footer>
  );
}
