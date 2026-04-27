import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";

import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cesasc-scholarships.org"),
  title: {
    default: "CESASC Scholarships",
    template: "%s · CESASC Scholarships",
  },
  description:
    "Scholarships, prizes, and contests offered annually by the Chinese-American Engineers and Scientists Association of Southern California (CESASC).",
  openGraph: {
    title: "CESASC Scholarships",
    description:
      "Scholarships, prizes, and contests from the Chinese-American Engineers and Scientists Association of Southern California.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="antialiased font-sans bg-background text-foreground">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
