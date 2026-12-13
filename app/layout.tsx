import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "R-Alpha Education | Learn. Prepare. Apply. Grow.", template: "%s | R-Alpha Education" },
  description: "A student-first place for learning, exam preparation, scholarships and career opportunities. Essential discovery stays free.",
  applicationName: "R-Alpha Education",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
