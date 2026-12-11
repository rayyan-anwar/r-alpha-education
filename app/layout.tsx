import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "R-Alpha Education | Learn. Prepare. Apply. Grow.",
  description: "Free-first learning, exam preparation and verified career opportunities for every student.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
