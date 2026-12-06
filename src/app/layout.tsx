import type { Metadata } from "next";
import { Recursive } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

// One variable family for everything: a touch of Casual for text and headings,
// the Mono axis for the terminals, labels and code.
const recursive = Recursive({
  variable: "--font-recursive",
  subsets: ["latin"],
  axes: ["CASL", "MONO"],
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
      className={recursive.variable}
    >
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
