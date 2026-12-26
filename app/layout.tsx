import type { Metadata } from "next";
import "./globals.css";
import { ScrollProgress } from "./components/site-effects";

export const metadata: Metadata = {
  title: { default: "R-Alpha Education | Learn. Prepare. Apply. Grow.", template: "%s | R-Alpha Education" },
  description: "A student-first workspace for learning discovery, exam preparation, scholarships and career opportunities. Find original sources, plan next steps and track progress.",
  applicationName: "R-Alpha Education",
  robots: { index: true, follow: true },
};

const themeInit = `(function(){try{var t=localStorage.getItem("r-alpha-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN" suppressHydrationWarning><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet" /><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body><ScrollProgress />{children}</body></html>;
}
