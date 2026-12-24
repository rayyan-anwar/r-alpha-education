import type { Metadata } from "next";
import "./globals.css";
import { ScrollProgress } from "./components/site-effects";

export const metadata: Metadata = {
  title: { default: "R-Alpha Education | Learn. Prepare. Apply. Grow.", template: "%s | R-Alpha Education" },
  description: "A student-first workspace for learning discovery, exam preparation, scholarships and career opportunities. Find original sources, plan next steps and track progress.",
  applicationName: "R-Alpha Education",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body><ScrollProgress />{children}</body></html>;
}
