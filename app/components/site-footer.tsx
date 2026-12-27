import Link from "next/link";
import { InfinityMark } from "./infinity-mark";

export function SiteFooter() {
  return (
    <>
    <footer className="site-footer">
      <Link className="wordmark footer-wordmark" href="/">
        <InfinityMark />
        <span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span>
      </Link>
      <p>Learn. Prepare. Apply. Grow.</p>
      <nav className="footer-links" aria-label="Help and legal"><Link href="/contact">Contact</Link><Link href="/feedback">Feedback</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/account">Data requests</Link></nav>
      <small>© {new Date().getFullYear()} R-Alpha Education</small>
    </footer>
    <Link className="floating-feedback-link" href="/feedback" aria-label="Send feedback to R-Alpha Education">Feedback <span aria-hidden="true">↗</span></Link>
    </>
  );
}
