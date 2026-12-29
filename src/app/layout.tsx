import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Plex Sans for reading, Plex Mono for the terminals, labels and code.
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const description =
  "Michael Tiburcio, computer science and engineering student at Santa Clara University and software engineer at Zoox. Backend and infra projects, experience and contact.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Michael Tiburcio · Software Engineer",
  description,
  openGraph: {
    title: "Michael Tiburcio · Software Engineer",
    description,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexMono.variable}`}
    >
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
        <SiteAnalytics />
      </body>
    </html>
  );
}
