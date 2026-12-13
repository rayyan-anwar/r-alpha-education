import Link from "next/link";
import { sendMagicLink, signInWithGoogle } from "./actions";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

type Props = { searchParams: Promise<{ sent?: string; error?: string; setup?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="page-wrap auth-page">
        <section className="auth-card">
          <span className="eyebrow">R-ALPHA EDUCATION · STUDENT ACCOUNT</span>
          <h1>Welcome <em>back.</em></h1>
          <p className="auth-lead">Sign in with a secure email link. No password to remember.</p>
          {params.error === "google" && <p className="auth-error" role="alert">Google sign-in is unavailable until the Google provider is configured in Supabase.</p>}
          {params.sent === "1" ? (
            <div className="auth-message" role="status">
              <strong>Check your inbox.</strong>
              <p>If the address is registered, a secure sign-in link is on its way. Check spam too.</p>
            </div>
          ) : (
            <form action={sendMagicLink} className="auth-form">
              <label htmlFor="email">Email address</label>
              <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
              {params.error === "email" && <p className="auth-error">Enter a valid email address.</p>}
              {params.error === "send" && <p className="auth-error">The sign-in link could not be sent. Please try again.</p>}
              {params.setup === "1" && <p className="auth-error">Account services are being configured. Please try again shortly.</p>}
              <button className="button button-dark" type="submit">Send secure sign-in link <span>↗</span></button>
            </form>
          )}
          <form action={signInWithGoogle} className="auth-form"><button className="button button-light" type="submit">Continue with Google</button></form>
          <p className="auth-footnote">New here? Enter your email and we will create a student account after verification. By continuing, you agree to use the platform responsibly.</p>
          <Link className="underlined-link" href="/">Back to home</Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
