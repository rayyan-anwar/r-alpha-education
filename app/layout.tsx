import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { ScrollProgress } from "./components/site-effects";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL("https://r-alpha-education.vercel.app"),
  title: { default: "R-Alpha Education | Learn. Prepare. Apply. Grow.", template: "%s | R-Alpha Education" },
  description: "A student-first workspace for learning discovery, exam preparation, scholarships and career opportunities. Find original sources, plan next steps and track progress.",
  applicationName: "R-Alpha Education",
  openGraph: {
    type: "website",
    url: "https://r-alpha-education.vercel.app/",
    siteName: "R-Alpha Education",
    title: "R-Alpha Education | Learn. Prepare. Apply. Grow.",
    description: "A student-first workspace for learning discovery, exam preparation, scholarships and career opportunities.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "R-Alpha Education | Learn. Prepare. Apply. Grow." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "R-Alpha Education | Learn. Prepare. Apply. Grow.",
    description: "Explore learning, prepare for exams and discover education and career opportunities.",
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

const themeInit = `(function(){var t="light";try{t=localStorage.getItem("r-alpha-theme")==="dark"?"dark":"light"}catch(e){}var r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN" suppressHydrationWarning><head><meta name="theme-color" content="#f8f8f3" /><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body><ScrollProgress />{children}<Analytics /><Link className="floating-feedback-link" href="/feedback" aria-label="Send feedback to R-Alpha Education">Feedback <span aria-hidden="true">↗</span></Link></body></html>;
}
