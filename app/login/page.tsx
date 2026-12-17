import Link from "next/link";
import {
  sendMagicLink,
  signInWithFacebook,
  signInWithGoogle,
  signInWithPassword,
  signUpWithEmail,
} from "./actions";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

type Props = {
  searchParams: Promise<{
    sent?: string;
    verify?: string;
    error?: string;
    setup?: string;
    mode?: string;
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const isSignup = params.mode === "signup";
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="page-wrap auth-page">
        <section className="auth-card">
          <span className="eyebrow">R-ALPHA EDUCATION · OPEN LEARNING</span>
          <h1>{isSignup ? <>Create your <em>account.</em></> : <>Welcome <em>back.</em></>}</h1>
          <p className="auth-lead">
            {isSignup
              ? "Join as a learner. You can explore the platform before creating an account."
              : "Sign in to continue learning, teaching or managing your account."}
          </p>

          {params.error && (
            <p className="auth-error" role="alert">
              {params.error === "google" || params.error === "facebook"
                ? `${params.error === "google" ? "Google" : "Facebook"} sign-in is not configured yet. Use email sign-in for now.`
                : params.error === "credentials"
                  ? "Email or password is incorrect. Check your details and try again."
                  : params.error === "signup"
                    ? "We could not create the account. Use a valid email, a name and a password of at least 8 characters. The email may already be registered."
                    : params.error === "email"
                      ? "Enter a valid email address."
                      : "The request could not be completed. Please try again."}
            </p>
          )}
          {params.setup === "1" && <p className="auth-error" role="alert">Account services are being configured. Please try again shortly.</p>}
          {params.verify === "1" && (
            <div className="auth-message" role="status">
              <strong>Verify your email address.</strong>
              <p>We sent a confirmation link if email confirmation is enabled. Open it to activate your account, then sign in.</p>
            </div>
          )}
          {params.sent === "1" && (
            <div className="auth-message" role="status">
              <strong>Check your inbox.</strong>
              <p>If the address is registered, a secure sign-in link is on its way. Check spam too.</p>
            </div>
          )}

          <div className="auth-form">
            <form action={signInWithGoogle}>
              <button className="button button-dark auth-provider" type="submit">Continue with Google <span>↗</span></button>
            </form>
            <form action={signInWithFacebook}>
              <button className="button auth-provider auth-provider-light" type="submit">Continue with Facebook <span>↗</span></button>
            </form>
          </div>

          <div className="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>

          {isSignup ? (
            <form action={signUpWithEmail} className="auth-form">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} placeholder="Your name" />
              <label htmlFor="signup-email">Email address</label>
              <input id="signup-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
              <label htmlFor="signup-password">Password</label>
              <input id="signup-password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" />
              <button className="button button-dark" type="submit">Create learner account <span>↗</span></button>
              <p className="auth-footnote">Teacher access is available through a separate application and approval process. Account creation never grants teacher or administrator privileges.</p>
            </form>
          ) : (
            <>
              <form action={signInWithPassword} className="auth-form">
                <input type="hidden" name="next" value={params.next ?? "/dashboard"} />
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password" required placeholder="Your password" />
                <button className="button button-dark" type="submit">Sign in <span>↗</span></button>
              </form>
              <form action={sendMagicLink} className="auth-form auth-magic-form">
                <label htmlFor="magic-email">Prefer a password-free sign-in?</label>
                <input id="magic-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="Enter your email address" />
                <button className="underlined-link auth-magic-button" type="submit">Email me a secure sign-in link</button>
              </form>
            </>
          )}

          <p className="auth-footnote">
            {isSignup ? "Already have an account?" : "New to R-Alpha Education?"}{" "}
            <Link className="underlined-link" href={isSignup ? "/login" : "/login?mode=signup"}>
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
          <p className="auth-footnote">You can browse public courses, learning resources, exam notices and opportunities without signing in. Personal progress, enrolment and saved items require an account.</p>
          <Link className="underlined-link" href="/">Continue as a guest</Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
