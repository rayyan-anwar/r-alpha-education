import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ScrollProgress } from "./components/site-effects";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "R-Alpha Education | Learn. Prepare. Apply. Grow.", template: "%s | R-Alpha Education" },
  description: "A student-first workspace for learning discovery, exam preparation, scholarships and career opportunities. Find original sources, plan next steps and track progress.",
  applicationName: "R-Alpha Education",
  robots: { index: true, follow: true },
};

const themeInit = `(function(){try{var t=localStorage.getItem("r-alpha-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body className={`${dmSans.variable} ${playfair.variable}`}><ScrollProgress />{children}</body></html>;
}
