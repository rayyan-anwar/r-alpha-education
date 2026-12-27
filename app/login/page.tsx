import Link from "next/link";
import { sendMagicLink, signInWithPassword, signUpWithEmail } from "./actions";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

type Props = { searchParams: Promise<{ sent?: string; verify?: string; error?: string; setup?: string; mode?: string; role?: string; next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const isSignup = params.mode === "signup";
  const role = ["student", "teacher", "coaching_owner", "coaching_staff", "admin"].includes(params.role ?? "") ? params.role as "student" | "teacher" | "coaching_owner" | "coaching_staff" | "admin" : null;
  if (!role) return <>
    <SiteHeader />
    <main id="main-content" className="page-wrap auth-page"><section className="auth-card auth-role-choice">
      <span className="eyebrow">R-ALPHA EDUCATION · OPEN LEARNING</span>
      <h1>Choose your<br /><em>workspace.</em></h1>
      <p className="auth-lead">{isSignup ? "Choose the account you want to create." : "Select how you want to use R-Alpha Education."} Browse public learning resources without signing in.</p>
      <div className="auth-role-grid">
        <Link className="auth-role-card" href={"/login?role=student" + (isSignup ? "&mode=signup" : "")}><span className="auth-role-icon">01</span><strong>R-Scholar <span>(Student)</span></strong><span>Learn, practise, track progress and explore opportunities.</span><b>{isSignup ? "Join as student ↗" : "Student login ↗"}</b></Link>
        <Link className="auth-role-card" href={"/login?role=teacher" + (isSignup ? "&mode=signup" : "")}><span className="auth-role-icon">02</span><strong>R-Mentor <span>(Teacher)</span></strong><span>Teach, publish reviewed courses and build your educator profile.</span><b>{isSignup ? "Join as teacher ↗" : "Teacher login ↗"}</b></Link>
        <Link className="auth-role-card" href={"/login?role=coaching_owner" + (isSignup ? "&mode=signup" : "")}><span className="auth-role-icon">03</span><strong>Coaching partner <span>(Centre owner)</span></strong><span>Register your institute, manage batches, students and learning resources.</span><b>{isSignup ? "Register a centre ↗" : "Centre login ↗"}</b></Link>
        <Link className="auth-role-card" href={"/login?role=coaching_staff" + (isSignup ? "&mode=signup" : "")}><span className="auth-role-icon">04</span><strong>Coaching staff <span>(Faculty / team)</span></strong><span>Access your centre workspace using the email registered by its owner.</span><b>{isSignup ? "Activate staff account ↗" : "Staff login ↗"}</b></Link>
        <Link className="auth-role-card" href="/login?role=admin"><span className="auth-role-icon">05</span><strong>R-Alpha Admin <span>(Restricted)</span></strong><span>Secure administration and coaching verification access.</span><b>Admin login ↗</b></Link>
      </div>
      <p className="auth-footnote">{isSignup ? "Already registered?" : "New to R-Alpha Education?"} <Link className="underlined-link" href={isSignup ? "/login" : "/login?mode=signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
      <Link className="underlined-link" href="/">Continue as a guest</Link>
    </section></main><SiteFooter />
  </>;

  const isTeacher = role === "teacher";
  const isOwner = role === "coaching_owner";
  const isStaff = role === "coaching_staff";
  const isAdmin = role === "admin";
  const roleTitle = isTeacher ? "R-Mentor" : isOwner ? "Coaching Partner" : isStaff ? "Coaching Staff" : isAdmin ? "R-Alpha Admin" : "R-Scholar";
  const destination = isTeacher ? "/teach/apply" : isOwner ? "/coaching/register" : isStaff ? "/coaching/staff" : isAdmin ? "/admin" : "/dashboard";
  return <>
    <SiteHeader />
    <main id="main-content" className="page-wrap auth-page"><section className="auth-card">
      <span className="eyebrow">R-ALPHA EDUCATION · {role.toUpperCase()} ACCESS</span>
      <h1>{isSignup ? <>Create your <em>{roleTitle} account.</em></> : <>Welcome <em>{roleTitle}.</em></>}</h1>
      <p className="auth-lead">{isTeacher ? "Sign in to your educator workspace or apply for teacher verification." : isOwner ? "Use your centre-owner account to manage your coaching institute." : isStaff ? "Sign in with the same email address your coaching centre registered for you." : isAdmin ? "Restricted access for authorised R-Alpha administrators only." : "Sign in to continue learning, practise and track your progress."}</p>
      {params.error && <p className="auth-error" role="alert">{params.error === "google" || params.error === "facebook" ? "Social sign-in is not configured yet. Use email sign-in for now." : params.error === "credentials" ? "Email or password is incorrect. Check your details and try again." : params.error === "signup" ? "We could not create the account. Check your details or use another email." : "The request could not be completed. Please try again."}</p>}
      {params.setup === "1" && <p className="auth-error" role="alert">Account services are being configured. Please try again shortly.</p>}
      {params.verify === "1" && <div className="auth-message" role="status"><strong>Verify your email address.</strong><p>Open the confirmation link to activate your {role} account, then sign in.</p></div>}
      {params.sent === "1" && <div className="auth-message" role="status"><strong>Check your inbox.</strong><p>If the address is registered, a secure sign-in link is on its way.</p></div>}
      <p className="auth-footnote">Google and Facebook sign-in remain unavailable until their Supabase providers are configured. Use email and password or a secure sign-in link.</p>
      <div className="auth-divider"><span>CONTINUE WITH EMAIL</span></div>
      {isSignup && !isAdmin ? <form action={signUpWithEmail} className="auth-form">
        <input type="hidden" name="role" value={role}/>
        <label htmlFor="name">Full name</label><input id="name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} placeholder="Your name"/>
        <label htmlFor="signup-email">Email address</label><input id="signup-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/>
        <label htmlFor="signup-password">Password</label><input id="signup-password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters"/>
        <button className="button button-dark" type="submit">{isTeacher ? "Create teacher applicant account" : isOwner ? "Create coaching owner account" : "Create student account"} <span>↗</span></button>
        {isTeacher && <p className="auth-footnote">Teacher applications are reviewed manually. Creating an account does not grant teacher permissions.</p>}{isOwner && <p className="auth-footnote">After email verification, complete your centre profile. Public listings require R-Alpha verification.</p>}{isStaff && <p className="auth-footnote">Your centre owner must add your email and activate your staff record before you can access the staff workspace.</p>}
      </form> : <>
        <form action={signInWithPassword} className="auth-form">
          <input type="hidden" name="role" value={role}/><input type="hidden" name="next" value={params.next ?? destination}/>
          <label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/>
          <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required placeholder="Your password"/>
          <button className="button button-dark" type="submit">Sign in as {roleTitle} <span>↗</span></button>
        </form>
        <form action={sendMagicLink} className="auth-form auth-magic-form">
          <input type="hidden" name="role" value={role}/><input type="hidden" name="next" value={params.next ?? destination}/>
          <label htmlFor="magic-email">Prefer a password-free sign-in?</label><input id="magic-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="Enter your email address"/>
          <button className="underlined-link auth-magic-button" type="submit">Email me a secure sign-in link</button>
        </form>
      </>}
      <p className="auth-footnote">{isSignup ? "Already have an account?" : isAdmin ? "Authorised personnel only." : "New to R-Alpha Education?"} {!isAdmin && <Link className="underlined-link" href={"/login?role=" + role + (isSignup ? "" : "&mode=signup")}>{isSignup ? "Sign in" : "Create an account"}</Link>}</p>
      <p className="auth-footnote"><Link className="underlined-link" href={"/login" + (isSignup ? "?mode=signup" : "")}>← Change account type</Link></p>
      <p className="auth-footnote">Public courses, learning resources, exam notices and opportunities remain available to guests.</p>
      <Link className="underlined-link" href="/">Continue as a guest</Link>
    </section></main><SiteFooter />
  </>;
}
