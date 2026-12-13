import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="wordmark footer-wordmark" href="/">
        <span className="wordmark-symbol">R</span>
        <span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span>
      </Link>
      <p>Learn. Prepare. Apply. Grow.</p>\n      <nav className="footer-links" aria-label="Legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/account">Data requests</Link></nav>
      <small>© {new Date().getFullYear()} R-Alpha Education</small>
    </footer>
  );
}
