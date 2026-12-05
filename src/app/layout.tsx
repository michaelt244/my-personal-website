import type { Metadata } from "next";
import { Barlow, Barlow_Semi_Condensed } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const barlowSemi = Barlow_Semi_Condensed({
  variable: "--font-barlow-sc",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

const description =
  "Michael Tiburcio — CSE student at Santa Clara University and software engineer at Zoox. Experience, projects, and contact.";

export const metadata: Metadata = {
  title: "Michael Tiburcio — Software Engineer",
  description,
  openGraph: {
    title: "Michael Tiburcio — Software Engineer",
    description,
    type: "website",
  },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${barlow.variable} ${barlowSemi.variable}`}
    >
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
