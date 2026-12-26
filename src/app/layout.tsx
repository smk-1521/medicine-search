import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Medicine Search",
  description: "Search US medicine labels by brand or generic name.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        <header className="site-header">
          <Link href="/">Medicine Search</Link>
        </header>
        <main>{children}</main>
        <footer>
          Label data from <a href="https://open.fda.gov">openFDA</a>. For
          information only, not medical advice.
        </footer>
      </body>
    </html>
  );
}
